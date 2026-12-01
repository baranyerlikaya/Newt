// Opens every topic page and fails on page errors or figures that did not get a canvas.
// Needs playwright. Usage: node tools/check-viz.cjs [screenshot-dir] [page-filter]
const { chromium } = require('playwright');
const { readdirSync } = require('node:fs');
const { resolve } = require('node:path');
const dir = resolve('topics/mechanics'), shots = process.argv[2], only = process.argv[3];
(async () => {
  const b = await chromium.launch(); let bad = 0, figs = 0;
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.html') && x[0] !== '_' && (!only || x.includes(only)))) {
    const p = await b.newPage({ viewport: { width: 1100, height: 900 } });
    const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('file://' + dir + '/' + f); await p.waitForTimeout(500);
    const r = await p.$$eval('figure.viz[data-viz]', (a) => a.filter((x) => x.getAttribute('data-viz')).map((x) => ({ n: x.getAttribute('data-viz'), ok: !!x.querySelector('canvas') })));
    figs += r.length;
    const missing = r.filter((x) => !x.ok).map((x) => x.n);
    if (errs.length || missing.length) { bad++; console.log(f, errs.slice(0, 2), 'no canvas:', missing); }
    if (shots) {
      const els = await p.$$('figure.viz[data-viz]');
      for (let i = 0; i < els.length; i++) { await els[i].scrollIntoViewIfNeeded(); await p.waitForTimeout(900); await els[i].screenshot({ path: shots + '/' + f.replace('.html', '') + '-' + i + '.png' }); }
    }
    await p.close();
  }
  await b.close(); console.log(figs, 'figures,', bad, 'bad pages'); process.exit(bad ? 1 : 0);
})();
