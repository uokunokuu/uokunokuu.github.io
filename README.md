# AI使用記

## 記事を書く

1. `src/content/posts/_template.md` を複製し、`meeting-notes.md` のような英数字の名前にする（URLになります）
2. 先頭の項目と本文を書く。`mark` は `◎` `○` `△` `×` `未` のどれか
3. `draft: true` の行を消すと一覧に出る

## 見る・書き出す

- `npm install` 初回だけ
- `npm run dev` 手元で見る
- `npm run build` 公開用ファイルを `dist/` に書き出す

ブログ名は `src/site.ts`、紹介文は `src/pages/about.astro`、色は `src/styles/global.css` の先頭で変えられます。

## 公開

変更をコミットして `git push` したあと、`./publish.sh` を実行すると https://uokunokuu.github.io に反映されます。
