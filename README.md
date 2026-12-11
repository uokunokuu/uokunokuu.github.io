# AI使用記

みんなで書けるWiki：https://ai-shiyoki.ai-shiyoki-wiki.workers.dev

- Wikiの本体は `wiki/` にあります（Cloudflare Workers + D1）。
- `uokunokuu.github.io` は、Wikiへ移動するだけのページです（`redirect/`、`./publish.sh` で更新）。
- 前のブログ（Astro）のファイルはそのまま残しています。

## Wikiの更新

- `cd wiki && npm test` 手元でテスト
- `cd wiki && npx wrangler deploy` 公開

## 管理人になる

Wikiでユーザー名を登録してから `/admin` を開き、`wiki/ADMIN_KEY.txt` の管理キーを入れます。このファイルはGitHubには送りません。
