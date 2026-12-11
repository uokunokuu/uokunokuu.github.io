import { MARKS, esc, markSvg, when, renderBody, page } from './html.js';

const COOKIE_AGE = 400 * 24 * 60 * 60; // ブラウザが認める上限。開くたびに延長する
const EDITS_PER_MINUTE = 10;
const enc = new TextEncoder();

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const sha256 = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const randomHex = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const secure = url.protocol === 'https:';
    const cookieName = secure ? '__Host-session' : 'session';
    const token = (request.headers.get('Cookie') ?? '').match(new RegExp(`(?:^|;\\s*)${cookieName}=([0-9a-f]{64})`))?.[1];
    const ctx = { request, env, url, user: null, setToken: null, status: 200 };
    let res;
    try {
      if (token) {
        ctx.user = await env.DB.prepare('SELECT id, name, is_admin, blocked FROM users WHERE token_hash = ?').bind(await sha256(token)).first();
        if (ctx.user) ctx.setToken = token;
      }
      if (request.method === 'POST') {
        // 他のサイトから勝手に書き込ませない
        if (request.headers.get('Origin') !== url.origin) throw new HttpError(403, 'この操作は受け付けられません。');
        if (Number(request.headers.get('Content-Length') ?? 0) > 200_000) throw new HttpError(413, '文章が長すぎます。');
        ctx.form = await request.formData();
      } else if (request.method !== 'GET' && request.method !== 'HEAD') {
        throw new HttpError(405, 'この操作は受け付けられません。');
      }
      res = await route(ctx);
    } catch (e) {
      if (!(e instanceof HttpError)) console.error(e);
      ctx.status = e instanceof HttpError ? e.status : 500;
      const message = e instanceof HttpError ? e.message : 'うまく動きませんでした。少し待ってからもう一度試してください。';
      res = html(ctx, message, `<article><h1>${esc(message)}</h1><p class="back"><a href="/">記事一覧へ</a></p></article>`);
    }
    const h = res.headers;
    h.set('Cache-Control', 'no-store');
    h.set('Content-Security-Policy', "default-src 'none'; style-src 'self'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
    h.set('X-Content-Type-Options', 'nosniff');
    h.set('Referrer-Policy', 'same-origin');
    h.set('X-Robots-Tag', 'noindex');
    if (ctx.setToken) h.set('Set-Cookie', `${cookieName}=${ctx.setToken}; Path=/; Max-Age=${COOKIE_AGE}; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`);
    return res;
  },
};

const html = (ctx, title, body) =>
  new Response(page({ title, user: ctx.user, body }), { status: ctx.status, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
const go = (to) => new Response(null, { status: 303, headers: { Location: to } });
const safeNext = (s) => (/^\/(?:new|a\/[0-9a-f]{12}(?:\/edit)?)?(?:\?title=[^\s\\]*)?$/.test(s ?? '') ? s : '/');

async function route(ctx) {
  const { url, request } = ctx;
  const post = request.method === 'POST';
  const p = url.pathname.replace(/(.)\/$/, '$1');
  let m;
  if (p === '/' && !post) return home(ctx);
  if (p === '/about' && !post) return about(ctx);
  if (p === '/games' && !post) return games(ctx);
  if (p === '/join') return join(ctx, post);
  if (p === '/new') return edit(ctx, null, post);
  if (p === '/admin') return admin(ctx, post);
  if ((m = p.match(/^\/t\/(.+)$/)) && !post) return byTitle(ctx, m[1]);
  if ((m = p.match(/^\/a\/([0-9a-f]{12})(?:\/(edit|history|restore|report|delete|delete-revision|block))?$/))) {
    const [, id, action] = m;
    const article = await ctx.env.DB.prepare('SELECT * FROM articles WHERE article_id = ?').bind(id).first();
    if (!article) throw new HttpError(404, '記事が見つかりません。');
    if (action === 'edit') return edit(ctx, article, post);
    if (!post && !action) return show(ctx, article);
    if (!post && action === 'history') return history(ctx, article);
    if (post && action === 'restore') return restore(ctx, article);
    if (post && action === 'report') return report(ctx, article);
    if (post && action) return moderate(ctx, article, action);
  }
  throw new HttpError(404, 'ページが見つかりません。');
}

async function home(ctx) {
  const { results } = await ctx.env.DB.prepare('SELECT article_id, title, ai, mark, editor, created_at FROM articles ORDER BY id DESC LIMIT 200').all();
  const legend = Object.keys(MARKS).filter((k) => k !== '未').map((k) => `<li>${markSvg(k)}<span>${MARKS[k]}</span></li>`).join('');
  const list = results.map((a) => `<li><a href="/a/${a.article_id}">${markSvg(a.mark)}<div><h2>${esc(a.title)}</h2>
<p class="meta"><span>${when(a.created_at)}</span><span>${esc(a.editor)}が更新</span>${a.ai ? `<span>${esc(a.ai)}</span>` : ''}</p></div></a></li>`).join('');
  return html(ctx, '', `<section class="intro"><h1>AIに何を頼んで、<br>どうだったか。</h1>
<p class="lead">みんなで書くAIの使用記録です。誰の記事でも直せます。</p>
<a class="button" href="/new">記事を書く</a><ul class="legend" aria-label="評価の見方">${legend}</ul></section>
${list ? `<ol class="posts">${list}</ol>` : '<p>まだ記事はありません。</p>'}`);
}

const about = (ctx) => html(ctx, '書き方とルール', `<article><header class="post-head"><h1>書き方とルール</h1></header><div class="prose">
<p>ユーザー名を登録すると、記事を書いたり、ほかの人の記事を直したりできます。変更はすべて履歴に残り、前の内容に戻せます。</p>
<h2>ルール</h2><ul><li>本名、学校名、住所、連絡先、顔がわかる情報を書かない。自分のことも、ほかの人のことも書かない</li><li>悪口や、人が嫌がることを書かない</li><li>ほかの人の文章や歌詞を丸ごと写さない</li></ul>
<p>困った書き込みは、記事の下の「管理人に知らせる」から送ってください。</p>
<h2>記号</h2><ul><li>行の最初に <code>## </code> で見出し</li><li>行の最初に <code>- </code> で箇条書き</li><li>行の最初に <code>&gt; </code> で引用</li><li><code>[[記事のタイトル]]</code> でほかの記事へのリンク</li></ul>
<h2>アカウント</h2><p>パスワードはありません。登録したブラウザで開くと、自動で同じユーザー名になります。ブラウザのデータを消したり、別の端末で開いたりすると、同じ名前には戻れません。</p></div></article>`);

async function join(ctx, post) {
  const next = safeNext(post ? ctx.form.get('next') : ctx.url.searchParams.get('next'));
  if (ctx.user) return go(next);
  let error = '';
  let name = '';
  if (post) {
    const ip = ctx.request.headers.get('CF-Connecting-IP') ?? 'local';
    if (!(await ctx.env.JOIN_LIMIT.limit({ key: ip })).success) throw new HttpError(429, '登録が混み合っています。1分ほど待ってください。');
    name = String(ctx.form.get('name') ?? '').normalize('NFKC').trim();
    if (!/^[\p{L}\p{N}\p{M}ー_-]{2,16}$/u.test(name)) error = 'ユーザー名は2〜16文字です。文字、数字、「_」「-」が使えます。';
    else {
      const token = randomHex(32);
      const r = await ctx.env.DB.prepare('INSERT INTO users (name, name_key, token_hash, created_at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING')
        .bind(name, name.toLowerCase(), await sha256(token), Date.now()).run();
      if (r.meta.changes) { ctx.setToken = token; return go(next); }
      error = 'そのユーザー名はもう使われています。別の名前にしてください。';
    }
    ctx.status = 400;
  }
  return html(ctx, 'ユーザー名を登録', `<article><h1>ユーザー名を登録</h1>${error ? `<p class="error" role="alert">${error}</p>` : ''}
<form class="stack" method="post" action="/join"><input type="hidden" name="next" value="${esc(next)}">
<label>ユーザー名<input name="name" value="${esc(name)}" required minlength="2" maxlength="16" autocomplete="off" autocapitalize="none"><span class="hint">みんなに見えます。本名は使わないでください。</span></label>
<button>登録する</button><p class="hint">メールアドレスもパスワードもいりません。次からこのブラウザで開くと、自動でログインします。</p></form></article>`);
}

function requireWriter(ctx) {
  if (!ctx.user) throw new HttpError(401, 'ユーザー名を登録すると使えます。');
  if (ctx.user.blocked) throw new HttpError(403, 'このユーザーは書き込みを止められています。');
}

async function checkRate(ctx) {
  const { n } = await ctx.env.DB.prepare('SELECT COUNT(*) AS n FROM revisions WHERE user_id = ? AND created_at > ?').bind(ctx.user.id, Date.now() - 60_000).first();
  if (n >= EDITS_PER_MINUTE) throw new HttpError(429, '短い間にたくさん書き込まれました。1分ほど待ってください。');
}

// base が最新の版のときだけ保存する。新しい記事は base = 0
async function save(ctx, id, v, base) {
  const r = await ctx.env.DB.prepare(`INSERT INTO revisions (article_id, title, ai, mark, body, user_id, created_at)
    SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7 WHERE COALESCE((SELECT MAX(id) FROM revisions WHERE article_id = ?1), 0) = ?8`)
    .bind(id, v.title, v.ai, v.mark, v.body, ctx.user.id, Date.now(), base).run();
  return r.meta.changes > 0;
}

async function edit(ctx, article, post) {
  if (!ctx.user) return go(`/join?next=${encodeURIComponent(ctx.url.pathname + (article ? '' : ctx.url.search))}`);
  requireWriter(ctx);
  let error = '';
  let v = article ?? { title: (ctx.url.searchParams.get('title') ?? '').slice(0, 80), ai: '', mark: '未', body: '' };
  let base = article?.id ?? 0;
  let current = '';
  if (post) {
    const f = (k) => String(ctx.form.get(k) ?? '').replace(/\r\n?/g, '\n').trim();
    v = { title: f('title').replace(/\s+/g, ' '), ai: f('ai').replace(/\s+/g, ' '), mark: f('mark'), body: f('body') };
    base = article ? Number(f('base')) || -1 : 0;
    if (!Object.hasOwn(MARKS, v.mark)) v.mark = '未';
    if (!v.title || v.title.length > 80) error = 'タイトルは1〜80文字で書いてください。';
    else if (v.ai.length > 40) error = '使ったAIは40文字までです。';
    else if (!v.body || v.body.length > 20000) error = '本文は1〜20,000文字で書いてください。';
    else {
      await checkRate(ctx);
      const id = article?.article_id ?? randomHex(6);
      if (await save(ctx, id, v, base)) return go(`/a/${id}`);
      error = '書いている間に、ほかの人がこの記事を更新しました。下の「今の本文」を見て、必要なところを合わせてから保存してください。';
      const latest = await ctx.env.DB.prepare('SELECT id, body FROM articles WHERE article_id = ?').bind(id).first();
      if (!latest) throw new HttpError(404, '記事が見つかりません。');
      base = latest.id;
      current = `<details open><summary>今の本文</summary><textarea readonly aria-label="今の本文">${'\n' + esc(latest.body)}</textarea></details>`;
      ctx.status = 409;
    }
    if (ctx.status === 200) ctx.status = 400;
  }
  const heading = article ? '記事を編集' : '記事を書く';
  return html(ctx, heading, `<article><h1>${heading}</h1>${error ? `<p class="error" role="alert">${error}</p>` : ''}${current}
<form class="stack" method="post" action="${article ? `/a/${article.article_id}/edit` : '/new'}"><input type="hidden" name="base" value="${base}">
<label>タイトル<input name="title" value="${esc(v.title)}" required maxlength="80"></label>
<label>使ったAI（なくてもよい）<input name="ai" value="${esc(v.ai)}" maxlength="40"></label>
<label>評価<select name="mark">${Object.entries(MARKS).map(([k, t]) => `<option value="${k}"${k === v.mark ? ' selected' : ''}>${k} ${t}</option>`).join('')}</select></label>
<label>本文<textarea name="body" required maxlength="20000">${'\n' + esc(v.body)}</textarea><span class="hint">本名や学校名は書かないでください。<a href="/about" target="_blank">書き方とルール</a></span></label>
<button>保存して公開</button></form></article>`);
}

const details = (a) => `<dl>${a.ai ? `<div><dt>使ったAI</dt><dd>${esc(a.ai)}</dd></div>` : ''}<div><dt>評価</dt><dd class="verdict">${markSvg(a.mark)}${MARKS[a.mark]}</dd></div></dl>`;

function show(ctx, a) {
  const reported = ctx.url.searchParams.has('reported');
  return html(ctx, a.title, `<article>${reported ? '<p class="error" role="status">管理人に知らせました。</p>' : ''}
<header class="post-head"><span class="hint">${when(a.created_at)}に${esc(a.editor)}が更新</span><h1>${esc(a.title)}</h1>${details(a)}</header>
<div class="prose">${renderBody(a.body)}</div>
<div class="tools"><a class="button" href="/a/${a.article_id}/edit">編集する</a><a href="/a/${a.article_id}/history">変更の履歴</a><a href="/">記事一覧へ</a></div>
${ctx.user ? `<details><summary>管理人に知らせる</summary><form class="stack" method="post" action="/a/${a.article_id}/report"><label>困っていること<input name="reason" required maxlength="200"></label><button class="quiet">送る</button></form></details>` : ''}
${ctx.user?.is_admin ? `<details><summary>記事を削除</summary><form method="post" action="/a/${a.article_id}/delete"><p>履歴ごと消えます。元に戻せません。</p><button>削除する</button></form></details>` : ''}</article>`);
}

async function history(ctx, a) {
  const { results } = await ctx.env.DB.prepare('SELECT r.*, u.name AS editor, u.blocked FROM revisions r JOIN users u ON u.id = r.user_id WHERE article_id = ? ORDER BY r.id DESC LIMIT 100').bind(a.article_id).all();
  const form = (action, r, label) => `<form method="post" action="/a/${a.article_id}/${action}"><input type="hidden" name="rev" value="${r.id}"><button class="quiet">${label}</button></form>`;
  return html(ctx, `${a.title}の履歴`, `<article><h1>変更の履歴</h1><p><a href="/a/${a.article_id}">${esc(a.title)}</a></p><ol class="rows">${results.map((r, i) => `<li>
<strong>${esc(r.editor)}</strong> <span class="hint">${when(r.created_at)}${i === 0 ? '（今の内容）' : ''}</span>
<details><summary>${esc(r.title)}</summary>${details(r)}<div class="prose">${renderBody(r.body)}</div></details>
<div class="tools">${i > 0 && ctx.user && !ctx.user.blocked ? form('restore', r, 'この内容に戻す') : ''}${ctx.user?.is_admin ? form('delete-revision', r, 'この版を完全に消す') + form('block', r, r.blocked ? '書き込み停止を解除' : 'この人の書き込みを止める') : ''}</div></li>`).join('')}</ol></article>`);
}

const revision = async (ctx, a) => {
  const r = await ctx.env.DB.prepare('SELECT * FROM revisions WHERE id = ? AND article_id = ?').bind(Number(ctx.form.get('rev')) || 0, a.article_id).first();
  if (!r) throw new HttpError(404, 'その版は見つかりません。');
  return r;
};

async function restore(ctx, a) {
  requireWriter(ctx);
  await checkRate(ctx);
  if (!(await save(ctx, a.article_id, await revision(ctx, a), a.id))) throw new HttpError(409, 'ほかの人が先に更新しました。履歴を見直してください。');
  return go(`/a/${a.article_id}`);
}

async function report(ctx, a) {
  requireWriter(ctx);
  const reason = String(ctx.form.get('reason') ?? '').trim().slice(0, 200);
  if (!reason) throw new HttpError(400, '困っていることを書いてください。');
  const { n } = await ctx.env.DB.prepare('SELECT COUNT(*) AS n FROM reports WHERE user_id = ? AND created_at > ?').bind(ctx.user.id, Date.now() - 3_600_000).first();
  if (n >= 10) throw new HttpError(429, 'たくさん送られています。時間をおいてください。');
  await ctx.env.DB.prepare('INSERT INTO reports (article_id, user_id, reason, created_at) VALUES (?, ?, ?, ?)').bind(a.article_id, ctx.user.id, reason, Date.now()).run();
  return go(`/a/${a.article_id}?reported`);
}

async function moderate(ctx, a, action) {
  if (!ctx.user?.is_admin) throw new HttpError(403, '管理人だけが使えます。');
  const db = ctx.env.DB;
  if (action === 'delete') {
    await db.batch([
      db.prepare('DELETE FROM revisions WHERE article_id = ?').bind(a.article_id),
      db.prepare('DELETE FROM reports WHERE article_id = ?').bind(a.article_id),
    ]);
    return go('/');
  }
  const r = await revision(ctx, a);
  if (action === 'block') await db.prepare('UPDATE users SET blocked = 1 - blocked WHERE id = ? AND is_admin = 0').bind(r.user_id).run();
  if (action === 'delete-revision') {
    await db.prepare('DELETE FROM revisions WHERE id = ?').bind(r.id).run();
    if (!(await db.prepare('SELECT 1 FROM revisions WHERE article_id = ?').bind(a.article_id).first())) return go('/');
  }
  return go(`/a/${a.article_id}/history`);
}

async function admin(ctx, post) {
  if (!ctx.user) return go('/join');
  const db = ctx.env.DB;
  if (post && ctx.user.is_admin) {
    await db.prepare('DELETE FROM reports WHERE id = ?').bind(Number(ctx.form.get('report')) || 0).run();
    return go('/admin');
  }
  if (post) {
    if (!(await ctx.env.ADMIN_LIMIT.limit({ key: 'admin' })).success) throw new HttpError(429, '1分ほど待ってください。');
    const key = ctx.env.ADMIN_KEY;
    if (!key || (await sha256(String(ctx.form.get('key') ?? ''))) !== (await sha256(key))) throw new HttpError(403, '管理キーが違います。');
    await db.prepare('UPDATE users SET is_admin = 1 WHERE id = ?').bind(ctx.user.id).run();
    return go('/admin');
  }
  if (!ctx.user.is_admin)
    return html(ctx, '管理', '<article><h1>管理人になる</h1><form class="stack" method="post" action="/admin"><label>管理キー<input type="password" name="key" required autocomplete="off"></label><button>送る</button></form></article>');
  const { results } = await db.prepare('SELECT p.*, u.name, a.title FROM reports p JOIN users u ON u.id = p.user_id JOIN articles a ON a.article_id = p.article_id ORDER BY p.id DESC LIMIT 100').all();
  return html(ctx, '管理', `<article><h1>届いた連絡</h1>${results.length ? `<ol class="rows">${results.map((r) => `<li><a href="/a/${r.article_id}">${esc(r.title)}</a><p>${esc(r.reason)}</p><span class="hint">${esc(r.name)}、${when(r.created_at)}</span><form method="post" action="/admin"><input type="hidden" name="report" value="${r.id}"><button class="quiet">対応済みにする</button></form></li>`).join('')}</ol>` : '<p>連絡はありません。</p>'}</article>`);
}

async function byTitle(ctx, raw) {
  let title;
  try { title = decodeURIComponent(raw); } catch { throw new HttpError(404, 'ページが見つかりません。'); }
  const a = await ctx.env.DB.prepare('SELECT article_id FROM articles WHERE title = ? ORDER BY id DESC').bind(title).first();
  return go(a ? `/a/${a.article_id}` : `/new?title=${encodeURIComponent(title)}`);
}

const GAMES = [
  { href: '/games/arena/', title: 'ぶっとびアリーナ', kind: '対戦アクション', who: '1〜2人（CPUと最大4人）', device: 'iPad・パソコン', made: 'Claude Code', text: '攻撃でダメージをためて、相手を場外へ吹っ飛ばす対戦ゲーム。気弾、のびる腕、オーラの拳、二刀流の4人から選べます。' },
];

const games = (ctx) => html(ctx, 'ゲーム', `<section class="intro"><h1>ゲーム</h1>
<p class="lead">AIに作ってもらったゲームを遊べる場所です。</p></section>
<ol class="posts">${GAMES.map((g) => `<li><a href="${g.href}"><span class="game-mark" aria-hidden="true">▶</span><div><h2>${esc(g.title)}</h2><p>${esc(g.text)}</p>
<p class="meta"><span>${esc(g.kind)}</span><span>${esc(g.who)}</span><span>${esc(g.device)}</span><span>作ったAI：${esc(g.made)}</span></p></div></a></li>`).join('')}</ol>`);
