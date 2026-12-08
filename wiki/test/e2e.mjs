// 使い捨てのDBでサーバーを起動し、本物のHTTPで確かめる
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync, spawn } from 'node:child_process';

const dir = mkdtempSync(join(tmpdir(), 'wiki-'));
const base = 'http://localhost:8799';
execFileSync('npx', ['wrangler', 'd1', 'migrations', 'apply', 'DB', '--local', '--persist-to', dir], { stdio: 'ignore', env: { ...process.env, CI: '1' } });
const server = spawn('npx', ['wrangler', 'dev', '--port', '8799', '--persist-to', dir, '--var', 'ADMIN_KEY:test-key'], { detached: true, stdio: 'ignore' });

class Browser {
  cookie = '';
  async req(path, form, headers = {}) {
    const r = await fetch(base + path, {
      redirect: 'manual', method: form ? 'POST' : 'GET', body: form && new URLSearchParams(form),
      headers: { Cookie: this.cookie, ...(form && { Origin: base }), ...headers },
    });
    const c = r.headers.get('set-cookie');
    if (c) { this.cookie = c.split(';')[0]; this.raw = c; }
    return { status: r.status, to: r.headers.get('location'), text: await r.text() };
  }
}
const ok = (name) => console.log('ok', name);

try {
  for (let i = 0; ; i++) {
    try { await fetch(base); break; } catch { if (i > 60) throw new Error('server did not start'); await new Promise((r) => setTimeout(r, 500)); }
  }
  const a = new Browser(), b = new Browser(), guest = new Browser();
  let r = await guest.req('/');
  assert.equal(r.status, 200); assert.match(r.text, /まだ記事はありません/);
  assert.equal((await guest.req('/new')).to, '/join?next=%2Fnew');
  assert.equal((await guest.req('/new', { title: 'x', body: 'x' })).to, '/join?next=%2Fnew');
  ok('未登録でも読めるが、書くには登録が必要');

  assert.equal((await a.req('/join', { name: 'ねこ_01', next: '/new' })).to, '/new');
  assert.match(a.raw, /Max-Age=34560000; HttpOnly; SameSite=Lax/);
  const reopened = new Browser(); reopened.cookie = a.cookie;
  assert.match((await reopened.req('/')).text, /<span>ねこ_01<\/span>/);
  ok('ユーザー名だけで登録し、開き直しても自動ログイン');

  assert.equal((await b.req('/join', { name: 'ねこ_０１' })).status, 400);
  assert.equal((await b.req('/join', { name: '<b>x' })).status, 400);
  assert.equal((await b.req('/join', { name: 'inu', next: '//evil.example' })).to, '/');
  ok('重複した名前、変な名前、外部への転送を拒否');

  r = await a.req('/new', { title: '<script>x</script>', ai: 'ChatGPT', mark: '○', body: '## 見出し\n- 項目\n\n<img src=x onerror=1> [[別の記事]] https://example.com/?a="b' });
  const path = r.to; assert.match(path, /^\/a\/[0-9a-f]{12}$/);
  r = await guest.req(path);
  assert.ok(!r.text.includes('<script') && !r.text.includes('<img'));
  assert.match(r.text, /<h2>見出し<\/h2><ul><li>項目<\/li><\/ul>/); assert.match(r.text, /href="\/t\//);
  ok('記事を公開でき、HTMLは無害化される');

  const rev = (await b.req(path + '/edit')).text.match(/name="base" value="(\d+)"/)[1];
  assert.equal((await b.req(path + '/edit', { title: 'T', mark: '×', body: 'bの編集', base: rev })).to, path);
  r = await a.req(path + '/edit', { title: 'T', mark: '×', body: 'aの編集', base: rev });
  assert.equal(r.status, 409); assert.match(r.text, /aの編集/); assert.match(r.text, /bの編集/);
  ok('ほかの人の記事を編集でき、同時編集で上書きされない');

  assert.equal((await guest.req(path + '/restore', { rev })).status, 401);
  assert.equal((await a.req(path + '/restore', { rev })).to, path);
  assert.match((await guest.req(path)).text, /見出し/);
  ok('前の版に戻せる');

  assert.equal((await a.req('/new', { title: 'x', body: 'x' }, { Origin: 'https://evil.example' })).status, 403);
  for (const x of ['delete', 'delete-revision', 'block']) assert.equal((await b.req(`${path}/${x}`, { rev })).status, 403);
  assert.equal((await a.req('/admin', { key: 'wrong' })).status, 403);
  ok('他サイトからの投稿と、管理人以外の管理操作を拒否');

  assert.match((await b.req(path + '/report', { reason: '個人情報' })).to, /reported/);
  assert.equal((await a.req('/admin', { key: 'test-key' })).to, '/admin');
  assert.match((await a.req('/admin')).text, /個人情報/);
  const bRev = String(Number(rev) + 1);
  await a.req(path + '/block', { rev: bRev });
  assert.equal((await b.req('/new', { title: 'x', body: 'x' })).status, 403);
  await a.req(path + '/delete-revision', { rev: bRev });
  assert.ok(!(await guest.req(path + '/history')).text.includes('bの編集'));
  assert.equal((await a.req(path + '/delete', { x: '1' })).to, '/');
  assert.equal((await guest.req(path)).status, 404);
  ok('連絡、書き込み停止、版の消去、記事の削除');

  let last; for (let i = 0; i < 11; i++) last = (await a.req('/new', { title: `n${i}`, body: 'x' })).status;
  assert.equal(last, 429);
  ok('連続投稿を制限');
} finally {
  process.kill(-server.pid);
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}
