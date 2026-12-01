// Appends a visualization to the end of chosen Theory subsections, from a mapping file.
// Usage: node tools/add-subsection-viz.mjs tools/viz-map/<batch>.json
// Mapping: { "<page-id>": { "<theory-N>": ["viz-name", "data-params", "data-hide", "caption"] } }
// Idempotent: a subsection that already has a .viz figure is skipped.
import { readFileSync, writeFileSync } from 'node:fs';
const map = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
let n = 0;
const script = map._script; delete map._script;
for (const [page, subs] of Object.entries(map)) {
  const file = `topics/mechanics/${page}.html`;
  let s = readFileSync(file, 'utf8');
  for (const [id, [viz, params, hide, caption]] of Object.entries(subs)) {
    const start = s.indexOf(`<section class="subsection" id="${id}">`);
    if (start < 0) { console.log('missing', page, id); continue; }
    const end = s.indexOf('</section>', start);
    const attrs = `data-viz="${viz}"` + (params ? ` data-params="${params}"` : '') + (hide ? ` data-hide="${hide}"` : '');
    if (s.slice(start, end).includes('class="viz"')) { // refresh the attributes of an existing figure
      const seg = s.slice(start, end).replace(/<figure class="viz"[^>]*>/, `<figure class="viz" ${attrs}>`);
      s = s.slice(0, start) + seg + s.slice(end); continue;
    }
    const block = `\n            <figure class="viz" ${attrs}>\n              <div class="viz-stage"></div>\n              <figcaption class="viz-bar"></figcaption>\n            </figure>\n            <p class="viz-caption">${caption}</p>\n          `;
    s = s.slice(0, end).replace(/\s*$/, '') + block + s.slice(end);
    n++;
  }
  if (script && !s.includes(`assets/${script}.js`)) s = s.replace(/(\s*<script defer src="..\/..\/assets\/viz\.js\?v=\d+"><\/script>(\s*<script defer src="..\/..\/assets\/viz-[a-z]+\.js\?v=\d+"><\/script>)*)/, `$1\n  <script defer src="../../assets/${script}.js?v=36"></script>`);
  writeFileSync(file, s);
}
console.log('added', n);
