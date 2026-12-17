#!/bin/sh
# Rebuild the GitHub Pages demo in docs/. Usage: WTS_REPO=owner/where-to-stay ./build-docs.sh
set -e
cd "$(dirname "$0")"
S=skills/where-to-stay
node $S/scripts/build.mjs $S/examples/europe-2026.json docs/index.html
node $S/scripts/build.mjs $S/examples/tokyo-2027.json docs/tokyo.html
sed "s#__REPO__#${WTS_REPO:-Cupid0320/where-to-stay}#" $S/template/report.html > docs/viewer.html
# Only the public demos link to installation and starring, not personal reports.
node --input-type=module <<'JS'
import { readFileSync, writeFileSync } from 'node:fs';
const marker = '<p class="lede" id="lede"></p>';
const links = '<p class="lede"><a id="installSkill" href="#"></a> · <a id="starSkill" href="#"></a> · <a id="tripGuide" href="#"></a></p>';
const render = "  $('lede').textContent=CITY.lede||'';";
const actions = `
  const guideCity = {tyo:'tokyo', bcn:'barcelona', bud:'budapest', vie:'vienna'}[CITY.id];
  $('tripGuide').href='stay-'+guideCity+'-'+LANG+'.html';
  $('tripGuide').textContent=LANG==='zh'?'调整出行次数':'Change trip counts';
  $('installSkill').href=REPO+'#install';
  $('installSkill').textContent=LANG==='zh'?'用自己的行程比较酒店':'Compare hotels for your own trip';
  $('starSkill').href=REPO;
  $('starSkill').textContent=LANG==='zh'?'☆ 去 GitHub 收藏项目':'☆ Star on GitHub';`;
for (const file of ['docs/tokyo.html', 'docs/index.html']) {
  const page = readFileSync(file, 'utf8');
  if (!page.includes(marker) || !page.includes(render)) throw Error('Missing demo header in ' + file);
  writeFileSync(file, page.replace(marker, () => marker + '\n    ' + links)
    .replace(render, () => render + actions));
}
JS
rm -f docs/zh.html
touch docs/.nojekyll
node build-guides.mjs
