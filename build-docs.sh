#!/bin/sh
# Rebuild the GitHub Pages demo in docs/. Usage: WTS_REPO=owner/where-to-stay ./build-docs.sh
set -e
cd "$(dirname "$0")"
S=skills/where-to-stay
node $S/scripts/build.mjs $S/examples/europe-2026.json docs/index.html
node $S/scripts/build.mjs $S/examples/tokyo-2027.json docs/tokyo.html
sed "s#__REPO__#${WTS_REPO:-Cupid0320/where-to-stay}#" $S/template/report.html > docs/viewer.html
rm -f docs/zh.html
touch docs/.nojekyll
