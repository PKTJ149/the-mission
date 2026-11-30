// Page contract for the render tools: window.render(t), DUR, EV, READY.
import { renderFilm, buildEvents, setLogo, setImages, DUR } from './film.js';
const cv = document.getElementById('c'), g = cv.getContext('2d');
const TH = 'ภารกิจลูกค้ากลับมาทุกวัน฿';
await Promise.all([...[500, 600, 700].flatMap(w => [`${w} 40px Inter`, `${w} 40px InterTight`, `${w} 40px JBMono`]).map(f => document.fonts.load(f)), ...[500, 600, 700].map(w => document.fonts.load(`${w} 40px Plex`, TH)), document.fonts.load('400 40px Impact')]);
const img = new Image(); img.src = 'missions-logo.svg'; await img.decode(); setLogo(img);
// the storyboard's own artwork, exported from Figma (figma/, see tools/figma_to_html.py and tools/figma_shot.mjs)
const load = async src => { const i = new Image(); i.src = src; await i.decode(); return i; };
const names = { calendar: 'figma/src/calendar.svg', check: 'figma/src/check.svg', stamp: 'figma/src/stamp.svg', phone: 'figma/src/phone.png', gift: 'figma/src/gift.png', card: 'figma/card.png', cardDone: 'figma/card_done.png', alert: 'figma/alert.png', bell: 'figma/bell.png', complete: 'figma/complete.png' };
Object.assign(names, { coin5: 'figma/reward/bba9c.svg', roulette: 'figma/reward/41512.svg', gift9: 'figma/reward/3eee2.svg', poker: 'figma/reward/2a95c.svg' });
const imgs = {}; for (const [k, v] of Object.entries(names)) imgs[k] = await load(v);
// the points coin is a stack of twelve layers in the design: [file, top, right, bottom, left (% insets), opacity]
{ const L = [['12f04', 5.51, 5.51, 5.49, 5.51], ['e6840', 15.83, 5.53, 5.5, 15.83], ['9d7d9', 9.79, 55.4, 78.03, 25.24, .4], ['25016', 8.61, 47.78, 87.5, 47.22, .4], ['c13a4', 17.22, 17.78, 18.33, 17.78], ['bb394', 20.56, 20.83, 21.39, 20.83], ['33f6c', 20.56, 21.05, 48.61, 20.8], ['75135', 28.96, 31.92, 33.61, 28.59], ['48111', 30.62, 30.26, 31.94, 30.26], ['a7cd6', 32.29, 32.19, 46.67, 32.46, .7], ['6a216', 34.96, 49.1, 57.74, 46.88], ['269e3', 17.22, 17.5, 59.44, 58.61]];
  const c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d');
  for (const [fn, tp, r, b, l, op = 1] of L) { const im = await load(`figma/reward/${fn}.svg`); x.globalAlpha = op; x.drawImage(im, l * 2, tp * 2, 200 - (l + r) * 2, 200 - (tp + b) * 2); }
  imgs.coin4 = c; }
setImages(imgs);
window.DUR = DUR; window.EV = buildEvents();
window.render = t => renderFilm(g, t);
window.READY = true;
