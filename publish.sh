#!/bin/sh
# サイトを書き出して gh-pages ブランチに送る
set -e
cd "$(dirname "$0")"
npm run build
tree=$(GIT_INDEX_FILE="$PWD/.git/pages-index" sh -c 'rm -f "$GIT_INDEX_FILE"; git --work-tree=dist add -A -f . && git write-tree')
git fetch -q origin gh-pages 2>/dev/null && parent="-p FETCH_HEAD" || parent=""
commit=$(git commit-tree "$tree" $parent -m "サイトを更新")
git push origin "$commit:refs/heads/gh-pages"
