// Render parts of figma/alert.html (made by figma_to_html.py) to transparent PNGs at 4×, for the film:
//   figma/alert.png  the MISSION ALERT pop-up (without the bell) · figma/card.png  one sub-mission card, not yet done
//   figma/card_done.png  the same card after it is done (button dimmed), without the stamp (the stamp is figma/src/stamp.svg)
// LIB=<library> node tools/figma_shot.mjs
import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { createRequire } from 'module';
const LIB = process.env.LIB || process.env.HOME + '/lemo-opuscar';
const { chromium } = createRequire(LIB + '/package.json')('playwright-core');
const HERE = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 4 });
await page.goto(pathToFileURL(path.join(HERE, 'figma/alert.html')).href); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300);
// union box of an element and everything inside it (children may overflow)
const box = sel => page.evaluate(s => { const el = document.querySelector(s); let a = [1e9, 1e9, -1e9, -1e9]; for (const e of [el, ...el.querySelectorAll('*')]) { const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; a = [Math.min(a[0], r.left), Math.min(a[1], r.top), Math.max(a[2], r.right), Math.max(a[3], r.bottom)]; } return a; }, sel);
const only = sel => page.evaluate(s => { document.querySelectorAll('#root *').forEach(e => e.style.visibility = 'hidden'); const el = document.querySelector(s); el.style.visibility = 'visible'; el.querySelectorAll('*').forEach(e => e.style.visibility = 'visible'); let p = el.parentElement; while (p && p.id !== 'root') { p.style.overflow = 'visible'; p = p.parentElement; } document.querySelector('#root > div').style.background = 'transparent'; }, sel);
async function shot(sel, out, pad = 2, clipTo = null) { await only(sel); const b = clipTo || await box(sel); const clip = { x: Math.max(0, b[0] - pad), y: Math.max(0, b[1] - pad), width: Math.min(430, b[2] + pad) - Math.max(0, b[0] - pad), height: Math.min(932, b[3] + pad) - Math.max(0, b[1] - pad) }; await page.screenshot({ path: path.join(HERE, 'figma', out), clip, omitBackground: true }); console.log(out, Math.round(clip.width * 4), '×', Math.round(clip.height * 4)); }
const ALERT = '[data-node-id="101:197842"]';
await shot(ALERT, 'alert.png');
// the first sub-mission card: mark it, then take it without its stamp
const info = await page.evaluate(() => { const p = [...document.querySelectorAll('p')].find(e => e.textContent.trim() === 'ภารกิจย่อย 1'); let c = p; while (c && !/background-color/.test(c.getAttribute('style') || '')) c = c.parentElement; c.id = 'card';
  const st = [...c.querySelectorAll('img')].filter(i => /a35f5|7a23e|ffe3b/.test(i.src)).map(i => { let e = i; while (e.parentElement !== c) e = e.parentElement; return e; }); st.forEach(e => e.style.display = 'none');
  const r = c.getBoundingClientRect(); return { texts: [...c.querySelectorAll('p')].map(e => e.textContent.trim()), w: r.width, h: r.height, stamps: st.length }; });
console.log(JSON.stringify(info));
const cb = await page.evaluate(() => { const r = document.querySelector('#card').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; });
await shot('#card', 'card_done.png', 0, cb);
await page.evaluate(() => { const c = document.querySelector('#card'); c.querySelectorAll('*').forEach(e => { if (e.style.opacity === '0.2') e.style.opacity = '1'; }); for (const p of c.querySelectorAll('p')) { if (p.textContent.trim() === 'สำเร็จ') p.textContent = 'เชคอิน'; if (p.textContent.trim() === '1/1 ครั้ง') p.textContent = '0/1 ครั้ง'; } const bar = [...c.querySelectorAll('div')].find(e => /linear-gradient/.test(e.style.backgroundImage) && parseFloat(e.style.height) < 6); if (bar) { bar.style.backgroundImage = 'none'; bar.style.backgroundColor = '#4a4a4a'; } });
await shot('#card', 'card.png', 0, cb);
await browser.close();
