// SmartPLAY "7 days", keynote cut. 1080×1920, 24 fps, 61 s, 120 BPM (beat 0.5 s).
// The whole film is about seven tiles: one customer's week. A day the customer came back is lit in the accent.
// Every picture is a function of t (seconds). Words, claims and rules: ../briefs/SMARTPLAY-BRIEF-AND-SCRIPT.md
import * as E from './engine.js';
const { clamp, lerp, seg, ss, eo, ei, back, hash, PAL, W, H } = E;

export const DUR = 61;
export const ACCENT = '#FF7044', GOLD = '#FFD43B';   // the storyboard's orange; yellow for the second number
const TH = 'Plex', CX = W / 2;
// ── timeline (film seconds; hits on the half-second grid) ──
export const T = {
  pill1: .75, pill2: 2.75, out: 3.4, ask: 5.0, tiles: 6.75, phone: 5.1, grey: 6.4,   // the calendar rises in under the question
  s2: 8.0, card: 10.0, cur1: 11.0, press1: 12.0, day1: 12.5,
  s3: 13.5, land: [14, 15, 16, 17],
  s4: 20.5, freeze: 21.5, remind: 22.5, cap4: 24.0, press6: 26.0, day6: 26.5,
  s5: 27.5, day7: 28.0, emblem: 28.2, toots: [28.6, 29.0, 29.4], slide: 29.7, panel: 30.0, claim: 30.7, press7: 31.4, reward: 31.55, head5: 31.95, dim5: 33.3, bell: 23.0,
  s6: 34.0, wall1: 35.0, wall2: 36.5,
  s7: 39.0, pairs: [40.0, 41.5, 43.0, 44.5], foot7: 45.5,
  s8: 46.5, lab8: 48.0, n1: [49.5, 50.0], swap: 50.5, n2: [51.5, 52.0],
  s9: 54.0, logo: 55.0, line9: 56.0, btn: 57.0, small9: 57.6,
};
// when each day's tile lights
export const DAY = [T.day1, 14.5, 15.5, 16.5, 17.5, T.day6, T.day7];
export const VO = [['ms-01-problem', .5], ['ms-02-day1', 8.4], ['ms-03-days', 13.9], ['ms-04-reminder', 20.8], ['ms-05-reward', 28.0], ['ms-06-everyone', 34.5], ['ms-07-goals', 39.4], ['ms-08-results', 47.0], ['ms-09-end', 57.6]];

// ── small drawing helpers ──
const f = (px, wt = 600, fam = TH) => `${wt} ${px}px ${fam === 'ui' ? 'Inter' : fam === 'mono' ? 'JBMono' : fam === 'disp' ? 'InterTight' : fam}, Plex`;
function text(g, s, x, y, o = {}) {
  const { px = 40, wt = 600, fam = TH, col = PAL.text, align = 'left', a = 1, ls = 0 } = o;
  if (a <= 0) return 0;
  g.save(); g.globalAlpha *= a; g.font = f(px, wt, fam); g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle';
  if (g.letterSpacing !== undefined) g.letterSpacing = ls + 'px';
  g.fillText(s, x, y); const w = g.measureText(s).width; g.restore(); return w;
}
// one centred line made of parts; a part [str, colour] takes that colour (the accent word glows)
function line(g, parts, y, px, o = {}) {
  const { a = 1, wt = 700, rise = 0 } = o; if (a <= 0) return;
  g.save(); g.font = f(px, wt); const ws = parts.map(p => g.measureText(typeof p === 'string' ? p : p[0]).width); let x = CX - ws.reduce((s, w) => s + w, 0) / 2; g.restore();
  parts.forEach((p, i) => { const s = typeof p === 'string' ? p : p[0], col = typeof p === 'string' ? PAL.text : p[1];
    g.save(); if (col !== PAL.text && col !== PAL.dim) { g.shadowColor = E.rgba(col, .55); g.shadowBlur = px * .35; }
    text(g, s, x, y + rise, { px, wt, col, a }); g.restore(); x += ws[i]; });
}
// appear: a small rise and fade in 0.2 s; leave: a quick squash into a line (nothing just fades)
const inA = (t, t0, d = .2) => eo(seg(t, t0, t0 + d));
const rise = (t, t0, d = .2) => (1 - eo(seg(t, t0, t0 + d))) * 24;
const pop = (t, t0, d = .25) => t < t0 ? 0 : back(seg(t, t0, t0 + d), 1.3);
function squash(g, cy, t, t1, d, draw) {   // draws until t1, then collapses toward the horizontal line y = cy in d seconds
  if (t >= t1 + d) return; const k = 1 - ei(seg(t, t1, t1 + d));
  g.save(); g.translate(0, cy); g.scale(1 + (1 - k) * .04, Math.max(.001, k)); g.translate(0, -cy); draw(); g.restore();
}
function tickMark(g, x, y, s, col, lw) { g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - s * .42, y + s * .02); g.lineTo(x - s * .1, y + s * .32); g.lineTo(x + s * .46, y - s * .34); g.stroke(); g.restore(); }
function pill(g, s, x, y, o = {}) {   // centred on x, y
  const { px = 34, k = 1, fill = PAL.surf3, col = PAL.text, padX = 30, h = px * 1.9, accent = false } = o; if (k <= 0) return 0;
  g.save(); g.font = f(px, 600); const w = g.measureText(s).width + padX * 2; g.translate(x, y); g.scale(k, k);
  if (accent) { const p = new Path2D(); p.roundRect(-w / 2, -h / 2, w, h, h / 2); E.litShape(g, p, { accent: true, glowR: 34, bbox: [-w / 2, -h / 2, w, h] }); }
  else E.panel(g, -w / 2, -h / 2, w, h, { r: h / 2, fill, shadow: .6 });
  text(g, s, 0, 2, { px, wt: accent ? 700 : 600, col: accent ? '#1A0D05' : col, align: 'center' }); g.restore(); return w;
}
// the cursor: a small white ring that squashes on a press
function cursor(g, x, y, t, tp) {
  const d = t - tp, press = d > -.12 && d < .25 ? Math.sin(Math.PI * seg(d, -.12, .25)) : 0, r = 22 * (1 - .3 * press);
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 16; g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore();
  if (d > 0 && d < .5) { g.save(); g.strokeStyle = `rgba(255,255,255,${.6 * (1 - d / .5)})`; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 26 + d * 120, 0, 7); g.stroke(); g.restore(); }
}

// ── the week: seven calendar tiles that turn into orange ticks ──
const IMG = {}; export const setImages = m => Object.assign(IMG, m);
const TS = 108, TG = 23, ROW_W = 7 * TS + 6 * TG, ROW_X = (W - ROW_W) / 2, ROW_Y = 1480;
const tileX = i => ROW_X + i * (TS + TG);
// one tile at (x, y) top-left, size s. lit 0..1 turns the calendar page into the orange tick; ring 0..1 = waiting
function tile(g, i, x, y, s, lit, o = {}) {
  const { k = 1, ring = 0, a = 1 } = o; if (k <= 0 || a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(x + s / 2, y + s / 2); g.scale(k, k); g.translate(-s / 2, -s / 2);
  const r = s * .186;
  if (lit < 1) { g.drawImage(IMG.calendar, 0, 0, s, s * .971); text(g, 'วันที่', s / 2, s * .2, { px: s * .176, wt: 700, col: '#fff', align: 'center' }); text(g, String(i + 1), s / 2, s * .64, { px: s * .465, wt: 400, fam: 'Impact', col: '#494949', align: 'center' }); }
  if (lit > 0) { const q = Math.min(1, lit); g.save(); g.globalAlpha *= q; g.shadowColor = E.rgba(ACCENT, .55); g.shadowBlur = s * .22; g.fillStyle = ACCENT; E.rr(g, 0, 0, s, s, r); g.fill(); g.shadowColor = 'transparent'; g.drawImage(IMG.check, s * .163, s * .14, s * .698, s * .698); g.restore(); }
  if (ring > 0) { g.strokeStyle = `rgba(255,255,255,${.8 * ring})`; g.lineWidth = 4; E.rr(g, -9, -9, s + 18, s + 18, r + 9); g.stroke(); }
  g.restore();
}
const litAt = (i, t) => t < DAY[i] ? 0 : Math.min(1.15, back(seg(t, DAY[i], DAY[i] + .25), 1.6));
function weekRow(g, t, y, o = {}) {
  const { spawn = null, a = 1, ringDay = -1, ringK = 0, s = TS, sc = 1 } = o;
  for (let i = 0; i < 7; i++) {
    const lit = litAt(i, t), u0 = spawn === null ? 1 : eo(seg(t, spawn + i * .08, spawn + i * .08 + .5)), k0 = u0 > 0 ? 1 : 0, bump = lit > 0 ? 1 + .14 * Math.sin(Math.PI * seg(t, DAY[i], DAY[i] + .3)) : 1, x = CX + (tileX(i) + s / 2 - CX) * sc - s * sc / 2;
    tile(g, i, x, y + (1 - u0) * 130, s * sc, lit, { k: k0 * bump, a: a * Math.min(1, u0 * 1.6), ring: i === ringDay ? ringK : 0 });   // each page rises into place, one after another
    const d = t - DAY[i]; if (d > 0 && d < .6) { g.save(); g.strokeStyle = E.rgba(ACCENT, .7 * (1 - d / .6)); g.lineWidth = 3; E.rr(g, x - 8 - d * 60, y - 8 - d * 60, s * sc + 16 + d * 120, s * sc + 16 + d * 120, 30 + d * 60); g.stroke(); g.restore(); }
  }
}
// an image drawn centred at (cx, cy), w wide, with scale k and rotation
function pic(g, im, cx, cy, w, o = {}) { const { k = 1, rot = 0, a = 1, h = w * im.height / im.width, filter = null } = o; if (k <= 0 || a <= 0) return; g.save(); g.globalAlpha *= a; if (filter) g.filter = filter; g.translate(cx, cy); g.rotate(rot); g.scale(k, k); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); }

// ── cards ──
function customerCard(g, t) {
  const x = 100, y = 640, w = 880, h = 350, gone = seg(t, T.out, T.out + 1.2), dim = 1 - .62 * gone;
  g.save(); g.globalAlpha *= inA(t, .15) * dim; g.translate(0, rise(t, .15));
  E.panel(g, x, y, w, h, { r: 28, fill: PAL.surf });
  g.fillStyle = PAL.surf3; g.beginPath(); g.arc(x + 86, y + 92, 46, 0, 7); g.fill(); g.fillStyle = PAL.mute; g.beginPath(); g.arc(x + 86, y + 80, 17, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 86, y + 122, 28, 18, 0, Math.PI, 0); g.fill();
  text(g, 'ลูกค้า', x + 160, y + 70, { px: 44, wt: 700 }); text(g, 'CUSTOMER · 2041', x + 160, y + 118, { px: 22, wt: 500, fam: 'mono', col: PAL.mute, ls: 3 });
  // status: a white dot while online; red for a moment, then out
  const on = t < T.out, blink = !on && t < T.out + .9 ? (Math.floor((t - T.out) * 6) % 2 === 0 ? 1 : .25) : 0, hrs = Math.min(20, Math.floor(1 + (t - T.out - .6) * 22));
  g.restore(); g.save(); g.globalAlpha *= inA(t, .15); g.translate(0, rise(t, .15));
  const dx = x + w - 290, dy = y + 84;
  if (on) { E.glow(g, dx, dy, 40, '#ffffff', .25); g.fillStyle = '#F2F4F8'; g.beginPath(); g.arc(dx, dy, 11, 0, 7); g.fill(); text(g, 'ออนไลน์', dx + 28, dy + 2, { px: 32, wt: 600 }); }
  else { { const b = blink || 1; E.glow(g, dx, dy, 44, PAL.red, .4 * b); g.fillStyle = E.rgba(PAL.red, b); g.beginPath(); g.arc(dx, dy, 12, 0, 7); g.fill(); }
    text(g, t < T.out + .6 ? 'offline' : `offline ${hrs} hrs`, dx + 28, dy + 2, { px: 34, wt: 700, col: PAL.red }); }
  g.restore();
  g.save(); g.globalAlpha *= dim;
  pill(g, 'ฝาก ฿500', x + 190, y + 236, { px: 38, k: pop(t, T.pill1) }); pill(g, 'เล่น 12 เกม', x + 520, y + 236, { px: 38, k: pop(t, T.pill2) });
  g.restore();
}
// a sub-mission card from the product's own design (figma/card.png, card_done.png) with the stamp that lands on it.
// Centred at (cx, cy), w wide, rotated; stampT = when the stamp lands (null = never)
const CARD_AR = 267 / 1074;
function missionCard(g, t, cx, cy, w, o = {}) {
  const { rot = 0, k = 1, a = 1, stampT = null } = o; if (k <= 0 || a <= 0) return;
  const h = w * CARD_AR, done = stampT !== null && t >= stampT, u = w / 403;
  g.save(); g.globalAlpha *= a; g.translate(cx, cy); g.rotate(rot); g.scale(k, k);
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; g.shadowOffsetY = 16; g.drawImage(done ? IMG.cardDone : IMG.card, -w / 2, -h / 2, w, h); g.shadowColor = 'transparent';
  if (done) { const d = t - stampT, sk = 1 + 1.6 * (1 - eo(seg(d, 0, .14))) + (d > .14 && d < .34 ? -.05 * Math.sin(Math.PI * (d - .14) / .2) : 0);
    g.save(); E.rr(g, -w / 2, -h / 2, w, h, 16 * u); g.clip(); g.translate(-w / 2 + 303 * u, -h / 2 + 47.5 * u); g.rotate(-22.68 * Math.PI / 180); g.scale(sk, sk); g.globalAlpha *= Math.min(1, d * 14);
    g.drawImage(IMG.stamp, -126 * u, -30.5 * u, 252.257 * u, 61.018 * u); g.restore(); }
  g.restore();
}
// the stack of days 2-5: each card larger than the last and tilted its own way (the storyboard's composition)
const STACK = [[640, 600, -.012], [760, 770, -.11], [930, 960, .05], [1016, 1190, -.085]];

// the MISSION Complete emblem (figma/complete.png, 3× of a 376 × 479 frame). toot 0..1 swells the two pairs of trumpets
// outward from the middle, as if they were being blown: each side is redrawn larger from its inner end, feathered at the edge.
function emblem(g, cx, cy, w, k, toot) {
  const im = IMG.complete, u = w / 376, h = w * im.height / im.width; if (k <= 0) return;
  g.save(); g.translate(cx, cy); g.scale(k, k); g.drawImage(im, -w / 2, -h / 2, w, h);
  if (toot > 0) for (const sd of [-1, 1]) {
    const OY = 125.5, x0 = sd < 0 ? 22 : 246, pw = 108, y0 = 56 + OY, ph = 84, px = sd < 0 ? 130 : 246, py = 100 + OY, sc = 1 + .26 * toot;   // source box and pivot in image px ÷ 3 (the frame sits in the middle of the picture)
    const [c, cg] = E.buf('toot' + sd, Math.ceil(pw * u), Math.ceil(ph * u)); cg.clearRect(0, 0, c.width, c.height);
    cg.drawImage(im, x0 * 3, y0 * 3, pw * 3, ph * 3, 0, 0, pw * u, ph * u); cg.globalCompositeOperation = 'destination-in';
    const gr = cg.createRadialGradient(pw * u / 2, ph * u / 2, 0, pw * u / 2, ph * u / 2, pw * u / 2); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.72, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    cg.save(); cg.translate(0, ph * u / 2); cg.scale(1, ph / pw); cg.translate(0, -ph * u / 2); cg.fillStyle = gr; cg.fillRect(0, -ph * u, pw * u, ph * u * 3); cg.restore();
    g.save(); g.translate(-w / 2 + px * u, -h / 2 + py * u); g.rotate(sd * -.05 * toot); g.scale(sc, sc); g.drawImage(c, (x0 - px) * u, (y0 - py) * u); g.restore(); }
  g.restore();
}
// "รางวัลที่ได้รับ": the reward strip and its confirm button, from the storyboard (sizes × 2.51)
const REWARDS = [['coin5', '+100 ฿'], ['coin4', '+100 pt'], ['roulette', '+2 สิทธิ์'], ['gift9', '+2 สิทธิ์'], ['poker', '+2 สิทธิ์']];
function rewardPanel(g, t) {
  const a = inA(t, T.panel, .25); if (a <= 0) return;
  text(g, 'รางวัลที่ได้รับ', CX, 990 + rise(t, T.panel), { px: 48, wt: 700, col: '#fff', align: 'center', a });
  const y0 = 1046, hh = 228, wv = eo(seg(t, T.panel + .05, T.panel + .45));
  g.save(); g.globalAlpha *= a; const bgd = g.createLinearGradient(40, 0, 1040, 0); bgd.addColorStop(0, 'rgba(82,82,82,0)'); bgd.addColorStop(.5, 'rgba(82,82,82,.3)'); bgd.addColorStop(1, 'rgba(82,82,82,0)'); g.fillStyle = bgd; g.fillRect(40, y0, 1000, hh);
  for (const y of [y0, y0 + hh]) { const gl = g.createLinearGradient(CX - 420 * wv, 0, CX + 420 * wv, 0); gl.addColorStop(0, 'rgba(186,138,70,0)'); gl.addColorStop(.5, 'rgba(232,190,110,1)'); gl.addColorStop(1, 'rgba(186,138,70,0)'); g.fillStyle = gl; g.fillRect(CX - 420 * wv, y - 2, 840 * wv, 4); }
  g.restore();
  // two centred rows of icon + amount, each popping in on a 16th
  const W1 = s => { g.save(); g.font = f(28, 500); const w = 50 + 10 + g.measureText(s).width; g.restore(); return w; };
  [[0, 3, y0 + 78], [3, 5, y0 + 152]].forEach(([i0, i1, y]) => { const items = REWARDS.slice(i0, i1), ws = items.map(r => W1(r[1])), total = ws.reduce((p, c) => p + c, 0) + 23 * (items.length - 1); let x = CX - total / 2;
    items.forEach(([ic, label], n) => { const k = pop(t, T.panel + .2 + (i0 + n) * .0625, .22); if (k > 0) { g.save(); g.translate(x + ws[n] / 2, y); g.scale(k, k); g.drawImage(IMG[ic], -ws[n] / 2, -25, 50, 50); text(g, label, -ws[n] / 2 + 60, 2, { px: 28, wt: 500, col: '#fff' }); g.restore(); } x += ws[n] + 23; }); });
  const d = t - T.press7, pk = pop(t, T.claim, .25) * (d > -.1 && d < .25 ? 1 - .07 * Math.sin(Math.PI * seg(d, -.1, .25)) : 1);
  if (pk > 0) { g.save(); g.translate(CX, 1362); g.scale(pk, pk); g.shadowColor = 'rgba(0,0,0,.41)'; g.shadowBlur = 5; g.shadowOffsetY = 10; g.fillStyle = '#ea813f'; E.rr(g, -205, -40, 410, 80, 20); g.fill(); g.shadowColor = 'transparent'; text(g, 'ยืนยันรับของรางวัล', 0, 2, { px: 33, wt: 700, col: '#1e1e1e', align: 'center' }); g.restore(); }
  if (t >= T.press7 - .7 && t < T.reward + .1) { const u = eo(seg(t, T.press7 - .7, T.press7 - .12)); cursor(g, lerp(1000, CX + 90, u), lerp(1470, 1372, u), t, T.press7); }
}

// ── scenes ──
function sceneWeek(g, t) {   // shots 1-5 share one stage: headline above, the product in the middle, the week below
  // headlines
  if (t < T.ask + .2) squash(g, 330, t, T.ask - .15, .15, () => { line(g, ['ลูกค้าฝาก  เล่นเกม'], 250, 86, { a: inA(t, .2), rise: rise(t, .2) }); line(g, ['แล้วก็', ['หายไป', ACCENT]], 400, 146, { a: inA(t, .35), rise: rise(t, .35) }); });
  if (t >= T.ask && t < T.s2 + .2) squash(g, 330, t, T.s2 - .1, .15, () => line(g, ['พรุ่งนี้...เขาจะกลับมาไหม ?'], 350, 86, { a: inA(t, T.ask), rise: rise(t, T.ask) }));
  const kick = (s, t0, t1) => { if (t >= t0 && t < t1 + .2) squash(g, 250, t, t1 - .1, .15, () => line(g, [s], 250, 94, { a: inA(t, t0), rise: rise(t, t0) })); };
  if (t >= T.s2 && t < T.s3 + .1) squash(g, 300, t, T.s3 - .1, .15, () => line(g, ['วันที่ 1'], 300, 164, { a: inA(t, T.s2 + .1), rise: rise(t, T.s2 + .1) }));
  kick('วันที่ 2-5', T.s3, T.s4); if (t >= T.s3 && t < T.s4 + .1) squash(g, 395, t, T.s4 - .1, .15, () => line(g, ['ภารกิจ', ['ใหม่ทุกวัน', ACCENT]], 395, 140, { a: inA(t, T.s3 + .1), rise: rise(t, T.s3 + .1) }));
  kick('วันที่ 6', T.s4, T.s5); if (t >= T.s4 && t < T.s5 + .1) squash(g, 395, t, T.s5 - .1, .15, () => line(g, ['ลูกค้าเกือบ', ['ลืม', ACCENT]], 395, 130, { a: inA(t, T.s4 + .1), rise: rise(t, T.s4 + .1) }));
  const dim5 = 1 - .68 * seg(t, T.dim5, T.dim5 + .4);
  g.save(); g.globalAlpha *= dim5;
  kick('วันที่ 7', T.s5, T.s6); if (t >= T.s5 && t < T.s6) squash(g, 380, t, T.s6 - .2, .15, () => line(g, ['ครบทุกภารกิจ'], 380, 92, { a: inA(t, T.s5 + .1), rise: rise(t, T.s5 + .1) }));
  g.restore();

  // shot 1: the customer, then the phone that turns into a question
  if (t < T.ask + .25) squash(g, 815, t, T.ask - .1, .22, () => customerCard(g, t));
  if (t >= T.phone && t < T.s2 + .3) squash(g, 1000, t, T.s2, .22, () => {
    const d = t - T.phone, y = 1075 + (1 - back(seg(d, 0, .4), 1.2)) * 900, grey = ss(seg(t, T.grey, T.grey + .35)), w = lerp(600, 540, grey), h = w * 596.112 / 287.199;
    // the phone as in the storyboard: the screenshot clipped to the handset's rounded corners, tilted 5.27°
    g.save(); g.translate(CX, y); g.rotate(5.27 * Math.PI / 180); if (grey > 0) g.filter = `grayscale(${grey}) brightness(${1 - .35 * grey})`; E.rr(g, -w / 2, -h / 2, w, h, w * 56.522 / 287.199); g.clip(); g.drawImage(IMG.phone, -w / 2 - w * .0128, -h / 2, w * 1.0206, h); g.restore();
    const qk = pop(t, T.grey + .1, .3); if (qk > 0) { g.save(); g.translate(CX + 10, 1060); g.scale(qk, qk); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 40; text(g, '?', 0, 0, { px: 820, wt: 700, col: ACCENT, align: 'center' }); g.restore(); } });
  // shot 2: the first mission
  if (t >= T.card - .05 && t < T.s3 + .3) squash(g, 700, t, T.s3, .2, () => {
    const d = t - T.card; missionCard(g, t, CX, 700 - (1 - eo(seg(d, 0, .25))) * 200, 1012, { k: .9 + .1 * pop(t, T.card), a: Math.min(1, d * 8), stampT: T.day1 });
    if (t >= T.cur1 && t < T.day1 + .2) { const u = eo(seg(t, T.cur1, T.press1 - .15)); cursor(g, lerp(1000, 905, u), lerp(1100, 736, u), t, T.press1); } });
  // shot 3: a new mission every day (the stack stays, dimmed, through the freeze)
  if (t >= T.land[0] - .05 && t < T.remind + .3) squash(g, 900, t, T.remind - .1, .22, () => STACK.forEach(([w, cy, rot], i) => { const d = t - T.land[i]; if (d < 0) return;
    missionCard(g, t, CX, cy, w, { rot, k: 1 + .35 * (1 - back(seg(d, 0, .25), 1.3)), a: Math.min(1, d * 8) * (1 - .62 * seg(t, T.freeze, T.freeze + .25)), stampT: DAY[i + 1] }); }));
  // shot 4: the reminder (the product's MISSION ALERT pop-up), its bell, the press
  if (t >= T.remind && t < T.day6 + .5) squash(g, 900, t, T.day6 + .1, .25, () => {
    const d = t - T.remind, k = .9 + .1 * pop(t, T.remind, .3), w = 690, hFull = w * IMG.alert.height / IMG.alert.width, top = 530 - (1 - eo(seg(d, 0, .25))) * 220, show = 820;
    g.save(); g.globalAlpha *= Math.min(1, d * 6); g.translate(CX, top); g.scale(k, k);
    const [c, cg] = E.buf('alert', w, show); cg.clearRect(0, 0, w, show); cg.drawImage(IMG.alert, 0, 0, w, hFull); cg.globalCompositeOperation = 'destination-out'; const fd = cg.createLinearGradient(0, show - 90, 0, show); fd.addColorStop(0, 'rgba(0,0,0,0)'); fd.addColorStop(1, 'rgba(0,0,0,1)'); cg.fillStyle = fd; cg.fillRect(0, show - 90, w, 90);
    g.drawImage(c, -w / 2, 0);
    const bd = t - T.bell, bk = pop(t, T.bell, .3), ringA = bd > .2 && bd < 2.4 ? Math.sin((bd - .2) * 24) * .2 * Math.exp(-(bd - .2) * 1.6) : 0; if (bk > 0) pic(g, IMG.bell, w / 2 - 40, 130, 350, { k: bk, rot: ringA });
    g.restore();
    if (t >= T.press6 - 1 && t < T.day6 + .1) { const u = eo(seg(t, T.press6 - 1, T.press6 - .15)); cursor(g, lerp(1010, CX + 115, u), lerp(1250, top + 495, u), t, T.press6); } });
  if (t >= T.cap4 && t < T.s5 + .15) squash(g, 1392, t, T.s5 - .05, .15, () => line(g, ['แจ้งเตือนเอง ', ['นับถอยหลังให้', ACCENT]], 1392, 62, { a: inA(t, T.cap4), rise: rise(t, T.cap4) }));
  // shot 5: MISSION Complete (its trumpets blow), it slides up to show the rewards, the button is pressed, then the gift
  g.save(); g.globalAlpha *= dim5;
  if (t >= T.emblem && t < T.reward + .25) squash(g, 900, t, T.reward - .05, .2, () => {
    const up = eo(seg(t, T.slide, T.slide + .45)), k = pop(t, T.emblem, .3) * lerp(1, .82, up), cy = lerp(940, 700, up);
    let toot = 0; for (const tt of T.toots) { const d = t - tt; if (d > 0 && d < .36) toot = Math.sin(Math.PI * Math.min(1, d / .36)) ** .7; }
    E.glow(g, CX, cy, 560, GOLD, .1 * k * (1 + .5 * toot)); emblem(g, CX, cy, 960, k, toot);
    rewardPanel(g, t); });
  if (t >= T.reward) { const d = t - T.reward, k = pop(t, T.reward, .35);
    g.save(); g.translate(CX, 860); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2 + t * .1, r0 = 330 + 40 * (i % 2), r1 = r0 + (260 + 120 * hash(i * 3.1)) * eo(seg(d, .05 + (i % 6) * .03, .8)); g.strokeStyle = E.rgba(GOLD, .3 * (i % 2 ? .6 : 1)); g.lineWidth = 2; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); } g.restore();
    E.glow(g, CX, 860, 620, GOLD, .14 * k * (1 + .5 * Math.exp(-d * 4))); pic(g, IMG.gift, CX, 860, 980, { k: k * (1 + .012 * Math.sin(t * 3)) });
    line(g, [['รับรางวัลใหญ่', ACCENT], 'ทันที'], 1345, 116, { a: inA(t, T.head5), rise: rise(t, T.head5) }); }
  g.restore();

  // the week row; at the end of the shot it steps up and shrinks, ready for the pull-back
  const waiting = t >= T.s4 && t < T.day6, ringK = waiting ? (t < T.freeze ? .55 + .45 * Math.sin((t - T.s4) * Math.PI * 4) : .8) : 0;
  weekRow(g, t, ROW_Y, { spawn: T.tiles, ringDay: 5, ringK });
}
// shot 6: the wall of weeks. World: weeks on a lattice; the camera pulls out from the one we followed.
const BW = ROW_W + 150, BH = TS + 70;
function sceneWall(g, t) {
  const z = Math.exp(lerp(0, Math.log(.2), eo(seg(t, T.s6, T.s6 + .5))) + Math.log(.9) * seg(t, T.s6 + .5, T.s7)), cx = CX, cy = ROW_Y + TS / 2;
  const out = ei(seg(t, T.s7 - .1, T.s7 + .3));   // the wall shrinks into the grid's points at the end
  const nx = Math.ceil(W / z / BW / 2) + 1, ny = Math.ceil(H / z / BH) + 2, s = TS * z * (1 - out);
  for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) {
    const home = i === 0 && j === 0, dist = Math.hypot(i * 1.6, j), seed = hash(i * 12.9 + j * 78.2), start = T.s6 + .45 + dist * .09 + seed * .5;
    for (let d = 0; d < 7; d++) {
      const wx = ROW_X + i * BW + (j & 1 ? BW / 2 : 0) + d * (TS + TG) + TS / 2, wy = cy + j * BH, x = cx + (wx - cx) * z, y = cy + (wy - cy) * z; if (x < -s || x > W + s || y < -s || y > H + s) continue;
      const days = home ? 7 : 3 + Math.floor(seed * 5), lit = home ? 1 : d < days ? seg(t, start + d * .12, start + d * .12 + .15) : 0;
      if (z > .6 && home) { tile(g, d, x - s / 2, y - s / 2, s, 1); continue; }
      g.fillStyle = lit > 0 ? E.mix('#20242F', ACCENT, lit) : '#1B1F29'; if (lit > .5) { g.shadowColor = E.rgba(ACCENT, .5); g.shadowBlur = s * .5; } E.rr(g, x - s / 2, y - s / 2, s, s, s * .22); g.fill(); g.shadowColor = 'transparent';
    }
  }
  // the words sit on a quiet dark plate so the wall never fights them
  const a = inA(t, T.wall1 - .1) * (1 - seg(t, T.s7 - .2, T.s7));
  if (a > 0) { g.save(); g.globalAlpha = a; E.panel(g, 90, 690, 900, 300, { r: 40, fill: '#0C0E13', stroke: 'rgba(255,255,255,.1)' }); g.restore();
    line(g, ['ไม่ใช่แค่คนเดียว'], 780, 66, { a: a * inA(t, T.wall1), wt: 600, rise: rise(t, T.wall1) }); line(g, ['ทั้งเว็บ ', ['กลับมาทุกวัน', ACCENT]], 890, 84, { a: a * inA(t, T.wall2), rise: rise(t, T.wall2) }); }
}
const PAIRS = [['อยากให้ลูกค้าฝากเพิ่ม', 'ฝากสะสมครบยอด'], ['อยากดันค่ายเกมที่เลือก', 'เล่นค่ายนี้ให้ครบเทิร์น'], ['อยากได้ลูกค้าใหม่', 'ชวนเพื่อนที่ฝากจริง'], ['อยากดึงลูกค้าเก่ากลับมา', 'ต้อนรับกลับ เฉพาะกลุ่ม']];
function sceneGoals(g, t) {
  squash(g, 350, t, T.s8 - .1, .15, () => { line(g, ['ตั้งภารกิจได้'], 300, 72, { a: inA(t, T.s7 + .3), wt: 600, rise: rise(t, T.s7 + .3) }); line(g, [['ตามเป้าหมายของคุณ', ACCENT]], 400, 80, { a: inA(t, T.s7 + .45), rise: rise(t, T.s7 + .45) }); });
  PAIRS.forEach(([goal, mission], i) => { const t0 = T.pairs[i], d = t - t0, y = 540 + i * 190; if (d < 0) return;
    squash(g, y + 75, t, T.s8 + i * .04, .18, () => {
      const kl = back(seg(d, 0, .25), 1.3), kr = back(seg(d, .25, .5), 1.3);
      g.save(); g.globalAlpha *= Math.min(1, d * 8); g.translate(-(1 - kl) * 300, 0); E.panel(g, 50, y, 450, 150, { r: 24, fill: PAL.surf }); text(g, goal, 82, y + 76, { px: 33, wt: 500, col: PAL.dim }); g.restore();
      // the link: a short trail that draws from the goal to its mission
      const u = seg(d, .15, .4); if (u > 0) { g.save(); g.strokeStyle = E.rgba(ACCENT, .9); g.lineWidth = 4; g.lineCap = 'round'; g.shadowColor = E.rgba(ACCENT, .7); g.shadowBlur = 12; g.beginPath(); g.moveTo(512, y + 75); g.lineTo(512 + 46 * u, y + 75); g.stroke(); if (u >= 1) { g.beginPath(); g.moveTo(546, y + 61); g.lineTo(560, y + 75); g.lineTo(546, y + 89); g.stroke(); } g.restore(); }
      if (d > .25) { g.save(); g.globalAlpha *= Math.min(1, (d - .25) * 8); g.translate((1 - kr) * 300, 0); E.panel(g, 574, y, 456, 150, { r: 24, fill: PAL.surf3 }); text(g, mission, 606, y + 76, { px: 35, wt: 700 }); g.restore(); }
    }); });
  if (t >= T.foot7) squash(g, 1330, t, T.s8 - .05, .15, () => text(g, 'ระบบเดียว ตั้งได้ทุกแบบ', CX, 1330, { px: 46, wt: 600, align: 'center', a: inA(t, T.foot7) }));
}
// the big number counts up to its value and lands with a small bounce (locks = [start of the last half, the landing])
function bigNumber(g, t, str, locks, y, px, col = ACCENT) {
  const target = parseInt(str.replace(/\D/g, ''), 10), t0 = locks[1] - 1.1; if (t < t0) return;
  const v = Math.round(target * eo(seg(t, t0, locks[1]))), d = t - locks[1], k = d > 0 && d < .3 ? 1 + .06 * Math.sin(Math.PI * d / .3) : 1;
  g.save(); g.translate(CX, y - px * .36); g.scale(k, k); g.shadowColor = E.rgba(col, .45); g.shadowBlur = px * .16; g.globalAlpha *= Math.min(1, (t - t0) * 6);
  text(g, `+${v}%`, 0, 0, { px, wt: 600, fam: 'disp', col, align: 'center', ls: -px * .045 }); g.restore();
}
// the rising line of the storyboard: flat before the missions start (white), then climbing; p = how much of it is drawn
const CURVE = [[250, 1560], [340, 1545], [430, 1500], [520, 1400], [600, 1340], [700, 1290], [800, 1180], [900, 1010], [1000, 800], [1100, 600]];
function curve(g, p, col, o = {}) {
  const { lift = 0, lw = 9, a = 1 } = o; if (p <= 0 || a <= 0) return;
  const pts = CURVE.map(([x, y], i) => [x, y - lift * (i / (CURVE.length - 1)) ** 1.4 + (lift ? 14 * Math.sin(i * 1.3) : 0)]), n = (pts.length - 1) * p;
  g.save(); g.globalAlpha *= a; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = lw; g.shadowColor = E.rgba(col, .8); g.shadowBlur = 28;
  g.beginPath(); g.moveTo(...pts[0]);
  for (let i = 1; i <= Math.ceil(n); i++) { const u = Math.min(1, n - (i - 1)), a0 = pts[i - 1], b = pts[i], m0 = pts[Math.max(0, i - 2)], m1 = pts[Math.min(pts.length - 1, i + 1)];
    for (let k = 1; k <= 12; k++) { const q = k / 12 * u, q2 = q * q, q3 = q2 * q, h = idx => .5 * ((2 * a0[idx]) + (-m0[idx] + b[idx]) * q + (2 * m0[idx] - 5 * a0[idx] + 4 * b[idx] - m1[idx]) * q2 + (-m0[idx] + 3 * a0[idx] - 3 * b[idx] + m1[idx]) * q3); g.lineTo(h(0), h(1)); } }
  g.stroke(); g.restore();
}
function sceneResults(g, t) {
  const out = 1 - ei(seg(t, T.s9 - .2, T.s9)), m = eo(seg(t, T.swap, T.swap + .35));
  // baseline and the "missions start here" marker
  g.save(); g.globalAlpha *= inA(t, T.s8 + .3) * out; g.strokeStyle = '#F2F4F8'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(24, 1560); g.lineTo(250, 1560); g.stroke();
  g.setLineDash([10, 12]); g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 3; g.beginPath(); g.moveTo(250, 1180); g.lineTo(250, 1640); g.stroke(); g.restore();
  curve(g, ss(seg(t, T.n1[0] - 1.2, T.n1[1] + .4)), ACCENT, { a: out * lerp(1, .45, m), lw: lerp(9, 4, m) });
  if (t >= T.swap) curve(g, ss(seg(t, T.n2[0] - .8, T.n2[1] + .4)), GOLD, { a: out, lift: -190 });
  text(g, 'หลังเริ่มใช้ภารกิจ', CX, 250, { px: 44, wt: 500, col: PAL.dim, align: 'center', a: inA(t, T.s8 + .5) * out });
  // +94 %: alone on the stage, then it steps up and becomes a small line as +52 % arrives
  g.save(); g.translate(CX, lerp(640, 400, m)); g.scale(lerp(1, .3, m) * out, lerp(1, .3, m) * out); g.translate(-CX, 0);
  text(g, 'เข้าเว็บทุกวัน', CX, -230, { px: 62, wt: 600, align: 'center', a: inA(t, T.lab8) }); bigNumber(g, t, '+94%', T.n1, 130, 380); g.restore();
  if (t >= T.swap) { g.save(); g.translate(CX, 800); g.scale(out, out); g.translate(-CX, 0); text(g, 'ลูกค้าเก่ากลับมา', CX, -230, { px: 62, wt: 600, align: 'center', a: inA(t, T.swap + .2) }); bigNumber(g, t, '+52%', T.n2, 130, 380, GOLD); g.restore(); }
  text(g, '* เทียบกับช่วงก่อนใช้งาน', CX, 1648, { px: 28, wt: 500, col: PAL.mute, align: 'center', a: inA(t, T.n1[1] + .3) * out });
}
let LOGO = null; export const setLogo = img => { LOGO = img; };
function sceneEnd(g, t) {
  // the week, full, comes back as the header of the end card
  for (let i = 0; i < 7; i++) tile(g, i, tileX(i), 430, TS, pop(t, T.s9 + .25 + i * .125) > 0 ? 1 : 0, { k: pop(t, T.s9 + i * .125) });
  if (LOGO) { const w = 800, h = w * 389 / 1486, [c, cg] = E.buf('logo', w, Math.ceil(h)); cg.clearRect(0, 0, w, h); cg.drawImage(LOGO, 0, 0, w, h);
    const p = seg(t, T.logo, T.logo + 1.0); if (t >= T.logo - .1) E.lightReveal(g, c, CX - w / 2, 640, w, h, p, { base: .05, soft: 220, band: 80, glint: .18 }); }
  line(g, ['ภารกิจ ที่ทำให้ลูกค้า'], 960, 60, { a: inA(t, T.line9), wt: 600, rise: rise(t, T.line9) }); line(g, [['กลับมาทุกวัน', ACCENT]], 1060, 92, { a: inA(t, T.line9 + .15), rise: rise(t, T.line9 + .15) });
  pill(g, 'ติดต่อเปิดใช้งาน', CX, 1210, { px: 46, k: pop(t, T.btn, .3), accent: true, padX: 90, h: 112 });
  text(g, 'สนใจ ทักทีมงานได้เลย', CX, 1318, { px: 36, wt: 500, col: PAL.dim, align: 'center', a: inA(t, T.small9) });
}

export function renderFilm(g, t) {
  E.setAccent(ACCENT);
  const frozen = t >= T.freeze && t < T.remind;
  E.bg(g, { lift: 1, cool: 1, dark: t < T.s2 ? .25 * seg(t, T.out, T.out + 1.2) : frozen ? .3 : 0 });
  E.grid(g, { ox: CX, oy: 0, alpha: t >= T.s6 && t < T.s7 ? 1 - .7 * seg(t, T.s6, T.s6 + .4) : 1 });
  if (t < T.s6) sceneWeek(g, t);
  else if (t < T.s7 + .3) sceneWall(g, t);
  if (t >= T.s7 + .2 && t < T.s8 + .3) sceneGoals(g, t);
  if (t >= T.s8 + .2 && t < T.s9) sceneResults(g, t);
  if (t >= T.s9) sceneEnd(g, t);
  // light sweeps: a soft band crossing the stage when the product first acts and on the logo
  for (const ts of [T.s2]) { const p = seg(t, ts, ts + 1.0); if (p > 0 && p < 1) { const x = lerp(-500, W + 500, p), gr = g.createLinearGradient(x - 260, 0, x + 260, H * .5); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(225,232,255,.09)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore(); } }
  E.vignette(g, .5);
}

// sound events for the mix
export function buildEvents() {
  const ev = [], e = (t, type, o = {}) => ev.push({ t, type, ...o });
  e(T.pill1, 'glass', { k: 0 }); e(T.pill2, 'glass', { k: 1 }); e(T.out, 'die'); e(T.ask, 'collapse'); e(T.phone, 'whoosh', { v: .5 }); e(T.phone + .4, 'plop'); e(T.grey, 'die'); e(T.grey + .1, 'glassbig');
  for (let i = 0; i < 7; i++) e(T.tiles + i * .08 + .3, 'tick', { k: i });
  e(T.s2 - .5, 'shimmer'); e(T.s2, 'collapse'); e(T.card, 'plop'); e(T.press1, 'press');
  DAY.forEach((t, i) => { e(t, 'day', { k: i }); if (i < 5) e(t, 'stamp'); });
  T.land.forEach((t, i) => e(t, 'plop', { k: i }));
  e(T.freeze, 'freeze'); e(T.remind, 'glassbig'); e(T.bell, 'pop'); e(T.bell + .2, 'bell'); e(T.bell + .7, 'bell'); e(T.cap4, 'tick'); e(T.press6, 'press');
  e(T.s5, 'collapse'); e(T.emblem, 'reward', { soft: 1 }); T.toots.forEach((tt, k) => e(tt, 'toot', { k })); e(T.slide, 'whoosh', { v: .5 }); e(T.panel, 'tick'); for (let k = 0; k < 5; k++) e(T.panel + .2 + k * .0625, 'grain', { k }); e(T.claim, 'glass', { k: 2 }); e(T.press7, 'press'); e(T.reward - .1, 'whoosh', { v: .6 }); e(T.reward, 'reward'); e(T.reward - .5, 'shimmer'); e(T.head5, 'tick'); e(T.dim5, 'collapse');
  e(T.s6, 'whip'); for (let k = 0; k < 28; k++) e(T.s6 + .5 + k * .125, 'spark', { k }); e(T.wall1, 'tick'); e(T.wall2, 'tick');
  e(T.s7, 'collapse'); T.pairs.forEach((t, i) => { e(t, 'slide', { k: i }); e(t + .25, 'pair', { k: i }); }); e(T.foot7, 'tick');
  e(T.s8, 'collapse'); for (let k = 0; k < 12; k++) { e(T.n1[1] - 1.6 + k * .125, 'grain', { k }); e(T.n2[1] - 1.5 + k * .125, 'grain', { k }); }
  e(T.n1[0], 'lock', { k: 0 }); e(T.n1[1], 'lock', { k: 1, big: 1 }); e(T.swap, 'whoosh', { v: .5 }); e(T.n2[0], 'lock', { k: 0 }); e(T.n2[1], 'lock', { k: 1, big: 1 });
  e(T.s9, 'collapse'); for (let i = 0; i < 7; i++) e(T.s9 + i * .125, 'day', { k: i, soft: 1 }); e(T.logo - .5, 'shimmer'); e(T.logo, 'reward', { soft: 1 }); e(T.line9, 'tick'); e(T.btn, 'glass', { k: 2 });
  return ev;
}
