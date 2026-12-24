// Génère les CV PDF (français et anglais) à partir de src/cv/cv.json.
// Usage : npm run cv    (Google Chrome requis, CHROME_PATH pour un autre chemin)
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';

const b64 = p => readFileSync(p).toString('base64');
const data = JSON.parse(readFileSync('src/cv/cv.json', 'utf8'));
const out = { fr: 'assets/cv-fleury-niyokwizera.pdf', en: 'assets/cv-fleury-niyokwizera-en.pdf' };

const css = `
@font-face{font-family:B;src:url(data:font/woff2;base64,${b64('assets/fonts/bricolage-grotesque-latin-wght-normal.woff2')});font-weight:200 800}
@font-face{font-family:G;src:url(data:font/woff2;base64,${b64('assets/fonts/geist-latin-wght-normal.woff2')});font-weight:100 900}
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{width:210mm;height:297mm;font:400 10pt/1.32 G;color:#10183F;-webkit-print-color-adjust:exact;overflow:hidden}
a{color:inherit;text-decoration:none}ul{list-style:none}
header{height:51mm;background:#1D35D8;color:#fff;position:relative;overflow:hidden;padding:7.5mm 0 0 13mm}
h1{font:800 32pt/.88 B;letter-spacing:-.04em}
.role{font:600 15pt/1.1 B;color:#FFB795;margin-top:2.4mm}
.contact{display:flex;flex-wrap:wrap;gap:.6mm 4mm;width:139mm;margin-top:2.6mm;font-size:10pt}
header img{position:absolute;right:4mm;bottom:0;width:51mm;height:51mm;object-fit:cover;object-position:50% 100%}
.avail{background:#FFB795;font-weight:600;padding:1.7mm 13mm;font-size:10.5pt}
main{display:grid;grid-template-columns:125mm 1fr;gap:6mm;padding:4.5mm 13mm 0}
h2{font:700 14pt/1.1 B;color:#1D35D8;margin-bottom:1.6mm}section+section{margin-top:3.8mm}
.it+.it{margin-top:2.8mm}h3{font:700 11pt/1.2 B}.meta{color:#4C5682}
.it li,.pr li{padding-left:3.6mm;position:relative;margin-top:.6mm}.it li::before{content:'';position:absolute;left:0;top:2.1mm;width:1.7mm;height:.5mm;background:#1D35D8}
.bar{height:2.4mm;background:#DCE2FA;margin:1.4mm 0 .5mm}.bar i{display:block;width:10.185%;height:100%;background:#1D35D8}
.barl{display:flex;justify-content:space-between;color:#4C5682}.barl b{color:#1D35D8}
.pr{grid-column:1/-1;margin-top:-2.5mm}.pr section>div{display:grid;grid-template-columns:repeat(2,1fr);gap:2mm 7mm}.pr b{font:700 11pt/1.2 B}.sk b{font-weight:650}.sk p+p{margin-top:2.2mm}.sk b{display:block}
`;
const li = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const page = d => `<!doctype html><html lang="${d.lang}"><meta charset="utf-8"><title>${d.docTitle}</title><style>${css}</style>
<header><h1>Fleury<br>Niyokwizera</h1><p class="role">${d.role}</p>
<p class="contact">${d.contact.map(([t, h]) => h ? `<a href="${h}">${t}</a>` : `<span>${t}</span>`).join(' ')}</p>
<img src="data:image/png;base64,${b64('assets/img/fleury-cut-1000.png')}" alt=""></header>
<p class="avail">${d.avail}</p>
<main><div>
<section><h2>${d.h.profile}</h2><p>${d.profile}</p></section>
<section><h2>${d.h.exp}</h2>${d.exp.map(x => `<div class="it"><h3>${x.t}</h3><p class="meta">${x.m}</p>${x.bar ? `<div class="bar"><i></i></div><p class="barl"><span>${x.bar[0]}</span><span>${x.bar[1]}</span></p>` : ''}${li(x.b)}</div>`).join('')}</section>
</div><div>
<section class="sk"><h2>${d.h.skills}</h2>${d.skills.map(([t, x]) => `<p><b>${t}</b> ${x}</p>`).join('')}</section>
<section><h2>${d.h.edu}</h2>${d.edu.map(([t, x]) => `<div class="it"><h3>${t}</h3><p class="meta">${x}</p></div>`).join('')}</section>
<section><h2>${d.h.lang}</h2><p>${d.langs}</p></section>
</div>
<div class="pr"><section><h2>${d.h.proj}</h2><div>${d.proj.map(([t, x]) => `<p><b>${t}</b><br>${x}</p>`).join("")}</div></section></div></main></html>`;

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new', args: process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(' ') : []
});
for (const [lang, path] of Object.entries(out)) {
  const p = await browser.newPage();
  await p.setContent(page(data[lang]), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  const cols = await p.evaluate(() => [...document.querySelectorAll('main > div')].map(e => e.lastElementChild.getBoundingClientRect().bottom / 96 * 25.4));
  const mm = Math.max(...cols);
  if (mm > 290) throw new Error(`CV ${lang} trop long : ${cols.map(c => c.toFixed(0)).join(' et ')} mm sur 297`);
  await p.pdf({ path, format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true });
  console.log('✓', path, `(colonnes : ${cols.map(c => c.toFixed(0)).join(' et ')} mm)`);
}
await browser.close();
