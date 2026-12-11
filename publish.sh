#!/bin/sh
# uokunokuu.github.io を開いた人をWikiへ移動させるページを gh-pages ブランチに送る
set -e
cd "$(dirname "$0")"
tree=$(GIT_INDEX_FILE="$PWD/.git/pages-index" sh -c 'rm -f "$GIT_INDEX_FILE"; git --work-tree=redirect add -A -f . && git write-tree')
git fetch -q origin gh-pages 2>/dev/null && parent="-p FETCH_HEAD" || parent=""
commit=$(git commit-tree "$tree" $parent -m "Wikiへの移動ページ")
git push origin "$commit:refs/heads/gh-pages"
