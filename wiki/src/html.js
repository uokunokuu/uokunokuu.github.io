export const MARKS = {
  '◎': 'また頼む',
  '○': '手直しして使えた',
  '△': '自分でやるのと同じ',
  '×': '使えなかった',
  '未': 'まだ判断していない',
};

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const SHAPES = {
  '◎': '<circle cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="10"/>',
  '○': '<circle cx="24" cy="24" r="18"/>',
  '△': '<path d="M24 7 43 40H5Z"/>',
  '×': '<path d="m9 9 30 30M39 9 9 39"/>',
  '未': '<circle cx="24" cy="24" r="18" stroke-dasharray="3 6.42"/>',
};
export const markSvg = (m) =>
  `<svg class="mark${m === '未' ? ' pending' : ''}" viewBox="0 0 48 48" role="img" aria-label="評価：${MARKS[m]}">${SHAPES[m]}</svg>`;

export const when = (ms) =>
  new Intl.DateTimeFormat('ja-JP', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Tokyo' }).format(ms);

// 先にリンクを切り出し、残りは必ずエスケープする
function inline(text) {
  return text
    .split(/(\[\[[^[\]\n]{1,80}\]\]|https?:\/\/[A-Za-z0-9\-._~:/?#@!$&*+,;=%]+)/)
    .map((part, i) => {
      if (i % 2 === 0) return esc(part);
      if (part.startsWith('[[')) {
        const title = part.slice(2, -2).trim();
        return `<a href="/t/${encodeURIComponent(title)}">${esc(title)}</a>`;
      }
      return `<a href="${esc(part)}" rel="nofollow noopener noreferrer ugc">${esc(part)}</a>`;
    })
    .join('');
}

export function renderBody(src) {
  return src
    .split(/\n{2,}/)
    .filter((b) => b.trim())
    .map((block) => {
      const out = [];
      let kind = '';
      let lines = [];
      const flush = () => {
        if (!lines.length) return;
        if (kind === 'ul') out.push(`<ul>${lines.map((l) => `<li>${inline(l)}</li>`).join('')}</ul>`);
        else if (kind === 'quote') out.push(`<blockquote>${lines.map(inline).join('<br>')}</blockquote>`);
        else out.push(`<p>${lines.map(inline).join('<br>')}</p>`);
        lines = [];
      };
      for (const line of block.split('\n')) {
        const h = line.match(/^##\s+(.+)/);
        if (h) { flush(); out.push(`<h2>${inline(h[1])}</h2>`); continue; }
        const li = line.match(/^[-・]\s*(.+)/);
        const q = line.match(/^>\s?(.*)/);
        const next = li ? 'ul' : q ? 'quote' : 'p';
        if (next !== kind) { flush(); kind = next; }
        lines.push(li ? li[1] : q ? q[1] : line);
      }
      flush();
      return out.join('');
    })
    .join('\n');
}

export function page({ title, user, body }) {
  const full = title ? `${title} | AI使用記` : 'AI使用記';
  return `<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="robots" content="noindex">
<title>${esc(full)}</title>
<link rel="stylesheet" href="/style.css"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
</head><body>
<header class="site"><a class="name" href="/">AI使用記</a><nav><a href="/games">ゲーム</a><a href="/about">書き方とルール</a>${
    user
      ? `${user.is_admin ? '<a href="/admin">管理</a>' : ''}<span>${esc(user.name)}</span>`
      : '<a href="/join">ユーザー名を登録</a>'
  }</nav></header>
<main>${body}</main></body></html>`;
}
