// Mobile-width overflow and KaTeX error sweep over every topic page. Usage: node tools/check-layout.cjs
const { chromium } = require('playwright');
const { readdirSync } = require('node:fs');
const { resolve } = require('node:path');
const dir = resolve('topics/mechanics');
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.html') && x[0] !== '_')) {
    const p = await b.newPage({ viewport: { width: 390, height: 800 } });
    await p.goto('file://' + dir + '/' + f); await p.waitForTimeout(600);
    const r = await p.evaluate(() => ({
      over: document.documentElement.scrollWidth - window.innerWidth,
      katex: document.querySelectorAll('.katex-error').length,
      tiny: [...document.querySelectorAll('figure.viz canvas')].filter((c) => c.getBoundingClientRect().height < 120).length
    }));
    if (r.over > 2 || r.katex || r.tiny) { bad++; console.log(f, r); }
    await p.close();
  }
  await b.close(); console.log(bad, 'pages with layout or math problems'); process.exit(bad ? 1 : 0);
})();
