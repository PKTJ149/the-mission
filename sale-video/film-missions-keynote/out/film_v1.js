// SmartPLAY "7 days", keynote cut. 1080×1920, 24 fps, 61 s, 120 BPM (beat 0.5 s).
// The whole film is about seven tiles: one customer's week. A day the customer came back is lit in the accent.
// Every picture is a function of t (seconds). Words, claims and rules: ../briefs/SMARTPLAY-BRIEF-AND-SCRIPT.md
import * as E from './engine.js';
const { clamp, lerp, seg, ss, eo, ei, back, hash, PAL, W, H } = E;

export const DUR = 61;
export const ACCENT = '#FF7A2F';
const TH = 'Plex', CX = W / 2;
// ── timeline (film seconds; hits on the half-second grid) ──
export const T = {
  pill1: .75, pill2: 2.75, out: 4.0, ask: 5.0, tiles: 5.5,
  s2: 8.0, card: 10.0, cur1: 11.0, press1: 12.0, day1: 12.5,
  s3: 13.5, land: [14, 15, 16, 17],
  s4: 20.5, freeze: 21.5, remind: 22.5, cap4: 24.0, press6: 26.0, day6: 26.5,
  s5: 27.5, day7: 28.0, merge: 29.5, reward: 30.0, head5: 30.5, unmerge: 33.4,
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

// ── the week: seven tiles ──
const TS = 104, TG = 24, ROW_W = 7 * TS + 6 * TG, ROW_X = (W - ROW_W) / 2, ROW_Y = 1210;
const tileX = i => ROW_X + i * (TS + TG);
// one tile at (x, y) top-left, size s. lit 0..1 (accent), ring 0..1 (waiting), k = spawn scale
function tile(g, i, x, y, s, lit, o = {}) {
  const { k = 1, ring = 0, label = true, a = 1 } = o; if (k <= 0 || a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(x + s / 2, y + s / 2); g.scale(k, k); g.translate(-s / 2, -s / 2);
  const r = s * .22;
  if (lit > 0) { const p = new Path2D(); p.roundRect(0, 0, s, s, r); E.litShape(g, p, { accent: true, glowR: s * .3 * lit, alpha: 1, bbox: [0, 0, s, s] }); tickMark(g, s / 2, s / 2, s * .42 * Math.min(1, lit * 1.2), '#1A0D05', s * .085); }
  else { E.panel(g, 0, 0, s, s, { r, fill: PAL.surf2, shadow: .5 });
    if (label) { text(g, 'วัน', s / 2, s * .34, { px: s * .2, wt: 500, col: PAL.mute, align: 'center' }); text(g, String(i + 1), s / 2, s * .66, { px: s * .34, wt: 600, fam: 'disp', col: PAL.dim, align: 'center' }); } }
  if (ring > 0) { g.strokeStyle = `rgba(255,255,255,${.75 * ring})`; g.lineWidth = 3; E.rr(g, -8, -8, s + 16, s + 16, r + 8); g.stroke(); }
  g.restore();
}
// how lit day i is at time t (with the small overshoot of a pop), and the flash ring that follows
const litAt = (i, t) => t < DAY[i] ? 0 : Math.min(1.15, back(seg(t, DAY[i], DAY[i] + .25), 1.6));
function weekRow(g, t, y, o = {}) {
  const { spawn = null, a = 1, ringDay = -1, ringK = 0, s = TS } = o;
  for (let i = 0; i < 7; i++) {
    const lit = litAt(i, t), k0 = spawn === null ? 1 : pop(t, spawn + i * .125), bump = lit > 0 ? 1 + .12 * Math.sin(Math.PI * seg(t, DAY[i], DAY[i] + .3)) : 1;
    tile(g, i, tileX(i), y, s, lit, { k: k0 * bump, a, ring: i === ringDay ? ringK : 0 });
    const d = t - DAY[i]; if (d > 0 && d < .6) { g.save(); g.strokeStyle = E.rgba(ACCENT, .7 * (1 - d / .6)); g.lineWidth = 3; E.rr(g, tileX(i) - 8 - d * 60, y - 8 - d * 60, s + 16 + d * 120, s + 16 + d * 120, 30 + d * 60); g.stroke(); g.restore(); }
  }
}

// ── cards ──
function customerCard(g, t) {
  const x = 140, y = 600, w = 800, h = 330, gone = seg(t, T.out, T.out + 1.2), dim = 1 - .62 * gone;
  g.save(); g.globalAlpha *= inA(t, .15) * dim; g.translate(0, rise(t, .15));
  E.panel(g, x, y, w, h, { r: 28, fill: PAL.surf });
  g.fillStyle = PAL.surf3; g.beginPath(); g.arc(x + 86, y + 92, 46, 0, 7); g.fill(); g.fillStyle = PAL.mute; g.beginPath(); g.arc(x + 86, y + 80, 17, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 86, y + 122, 28, 18, 0, Math.PI, 0); g.fill();
  text(g, 'ลูกค้า', x + 160, y + 70, { px: 44, wt: 700 }); text(g, 'CUSTOMER · 2041', x + 160, y + 118, { px: 22, wt: 500, fam: 'mono', col: PAL.mute, ls: 3 });
  // status: a white dot while online; red for a moment, then out
  const on = t < T.out, blink = !on && t < T.out + .9 ? (Math.floor((t - T.out) * 6) % 2 === 0 ? 1 : .25) : 0, hrs = Math.min(24, Math.floor(1 + (t - T.out - .9) * 9));
  g.restore(); g.save(); g.globalAlpha *= inA(t, .15); g.translate(0, rise(t, .15));
  const dx = x + w - 250, dy = y + 84;
  if (on) { E.glow(g, dx, dy, 40, '#ffffff', .25); g.fillStyle = '#F2F4F8'; g.beginPath(); g.arc(dx, dy, 11, 0, 7); g.fill(); text(g, 'ออนไลน์', dx + 28, dy + 2, { px: 32, wt: 600 }); }
  else { if (blink) { E.glow(g, dx, dy, 44, PAL.red, .4 * blink); g.fillStyle = E.rgba(PAL.red, blink); g.beginPath(); g.arc(dx, dy, 11, 0, 7); g.fill(); } else { g.strokeStyle = PAL.mute; g.lineWidth = 2.5; g.beginPath(); g.arc(dx, dy, 10, 0, 7); g.stroke(); }
    text(g, t < T.out + .9 ? 'ออฟไลน์' : hrs >= 24 ? 'หายไป 1 วัน' : `หายไป ${hrs} ชม.`, dx + 28, dy + 2, { px: 32, wt: 600, col: t < T.out + .9 ? PAL.red : PAL.dim }); }
  g.restore();
  g.save(); g.globalAlpha *= dim;
  pill(g, 'ฝาก ฿500', x + 190, y + 236, { px: 38, k: pop(t, T.pill1) }); pill(g, 'เล่น 12 เกม', x + 520, y + 236, { px: 38, k: pop(t, T.pill2) });
  g.restore();
}
// a mission card. o.done 0..1 draws the accent tick; o.k is the spawn scale; compact = one-line row
function missionCard(g, x, y, w, h, o) {
  const { kick, title, reward, done = 0, k = 1, a = 1, dx = 0 } = o; if (k <= 0 || a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(x + w / 2 + dx, y + h / 2); g.scale(k, k); g.translate(-w / 2, -h / 2);
  E.panel(g, 0, 0, w, h, { r: 26, fill: PAL.surf2 });
  if (h > 180) { text(g, kick, 44, 58, { px: 30, wt: 500, col: PAL.dim }); text(g, title, 44, 128, { px: 58, wt: 700 }); if (reward) pill(g, reward, 44 + 96, 208, { px: 30, k: 1, fill: PAL.surf3 }); }
  else { text(g, kick, 36, h / 2 + 1, { px: 26, wt: 500, fam: TH, col: PAL.mute }); text(g, title, 150, h / 2 + 1, { px: 38, wt: 700 }); if (reward) text(g, reward, w - 130, h / 2 + 1, { px: 28, wt: 600, col: PAL.dim, align: 'right' }); }
  // the check: an empty ring until done, then the accent
  const cx = w - 70, cy = h > 180 ? 78 : h / 2, r = h > 180 ? 34 : 28;
  if (done > 0) { const p = new Path2D(); p.arc(cx, cy, r * Math.min(1.12, back(done, 1.6)), 0, 7); E.litShape(g, p, { accent: true, glowR: 22, bbox: [cx - r, cy - r, r * 2, r * 2] }); tickMark(g, cx, cy, r * .9, '#1A0D05', 6); if (h > 180) text(g, 'สำเร็จ', cx - r - 20, cy + 2, { px: 30, wt: 700, col: ACCENT, align: 'right', a: done }); }
  else { g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); }
  g.restore();
}
const STACK = [['วัน 2', 'ฝากครบ 500 บาท', ''], ['วัน 3', 'เล่นครบเทิร์น', ''], ['วัน 4', 'ชวนเพื่อน 1 คน', ''], ['วัน 5', 'เล่นมินิเกม 3 ครั้ง', '+2 สิทธิ์']];
function bell(g, x, y, s, rot) {
  g.save(); g.translate(x, y - s * .5); g.rotate(rot); g.translate(0, s * .5);
  const p = new Path2D(); p.moveTo(-s * .5, s * .28); p.quadraticCurveTo(-s * .34, s * .1, -s * .34, -s * .12); p.quadraticCurveTo(-s * .34, -s * .5, 0, -s * .5); p.quadraticCurveTo(s * .34, -s * .5, s * .34, -s * .12); p.quadraticCurveTo(s * .34, s * .1, s * .5, s * .28); p.closePath();
  g.fillStyle = PAL.text; g.fill(p); g.beginPath(); g.arc(0, s * .42, s * .12, 0, 7); g.fill(); g.beginPath(); g.arc(0, -s * .56, s * .07, 0, 7); g.fill(); g.restore();
}
const two = n => String(n).padStart(2, '0');
function reminder(g, t) {
  const x = 120, w = 840, h = 560, y0 = 500, d = t - T.remind, k = pop(t, T.remind, .3), y = y0 - (1 - eo(seg(d, 0, .25))) * 200;
  g.save(); g.translate(x + w / 2, y + h / 2); g.scale(.9 + .1 * k, .9 + .1 * k); g.translate(-w / 2, -h / 2); g.globalAlpha *= Math.min(1, k * 2);
  E.panel(g, 0, 0, w, h, { r: 36, fill: PAL.surf3 });
  const ring = d > .25 && d < 1.3 ? Math.sin((d - .25) * 26) * .32 * Math.exp(-(d - .25) * 3) : 0;
  g.fillStyle = PAL.surf; g.beginPath(); g.arc(w / 2, 96, 58, 0, 7); g.fill(); bell(g, w / 2, 96, 62, ring);
  text(g, 'ภารกิจรอคุณอยู่!', w / 2, 210, { px: 60, wt: 700, align: 'center' });
  text(g, 'เหลืออีก 1 ข้อ ก็รับรางวัลใหญ่ได้แล้ว', w / 2, 284, { px: 34, wt: 500, col: PAL.dim, align: 'center' });
  // the countdown runs in film time from 02:14:36
  const left = 2 * 3600 + 14 * 60 + 36 - Math.max(0, Math.floor(d)), hh = Math.floor(left / 3600), mm = Math.floor(left % 3600 / 60), sec = left % 60;
  E.panel(g, w / 2 - 250, 330, 500, 78, { r: 18, fill: PAL.surf, shadow: 0 });
  text(g, 'หมดเวลาใน', w / 2 - 220, 370, { px: 30, wt: 500, col: PAL.dim }); text(g, `${two(hh)}:${two(mm)}:${two(sec)}`, w / 2 + 222, 371, { px: 42, wt: 600, fam: 'mono', align: 'right' });
  const pd = t - T.press6, pk = pd > -.1 && pd < .25 ? 1 - .06 * Math.sin(Math.PI * seg(pd, -.1, .25)) : 1;
  pill(g, 'ทำภารกิจเลย', w / 2, 482, { px: 40, k: pk, accent: true, padX: 110, h: 96 });
  g.restore();
}
// the reward: a large accent tile with a four-point star, hairline rays, a light sweep
function rewardEmblem(g, t) {
  const cx = CX, cy = 760, d = t - T.reward, k = pop(t, T.reward, .3), s = 340 * k; if (k <= 0) return;
  g.save(); g.translate(cx, cy);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2 + t * .12, r0 = 250 + 40 * (i % 2), r1 = r0 + (220 + 90 * hash(i * 3.1)) * eo(seg(d, .05 + (i % 6) * .03, .7)); g.strokeStyle = E.rgba(ACCENT, .35 * (i % 2 ? .6 : 1)); g.lineWidth = 2; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); }
  E.glow(g, 0, 0, 520, ACCENT, .16 * k);
  const p = new Path2D(); p.roundRect(-s / 2, -s / 2, s, s, s * .22); E.litShape(g, p, { accent: true, glowR: 70, sweep: seg(d, .1, 1.1), bbox: [-s / 2, -s / 2, s, s] });
  g.fillStyle = '#1A0D05'; g.fill(E.sparklePath(0, 0, s * .3, .16, Math.PI / 4)); g.fill(E.sparklePath(s * .24, -s * .25, s * .08, .2, Math.PI / 4));
  g.restore();
}

// ── scenes ──
function sceneWeek(g, t) {   // shots 1–5 share one stage: headline above, cards in the middle, the week below
  // headlines (one per screen; the old one collapses as the new one rises)
  if (t < T.ask + .2) squash(g, 360, t, T.ask - .15, .15, () => { line(g, ['ลูกค้าฝาก เล่น'], 310, 88, { a: inA(t, .3), rise: rise(t, .3) }); line(g, ['แล้วก็', ['หายไป', PAL.red]], 420, 88, { a: inA(t, .45), rise: rise(t, .45) }); });
  if (t >= T.ask && t < T.s2 + .2) squash(g, 360, t, T.s2 - .1, .15, () => line(g, ['พรุ่งนี้… เขาจะ', 'กลับมาไหม?'], 360, 74, { a: inA(t, T.ask), rise: rise(t, T.ask) }));
  const kick = (s, t0, t1) => { if (t >= t0 && t < t1 + .2) squash(g, 300, t, t1 - .1, .15, () => text(g, s, CX, 300, { px: 52, wt: 600, col: PAL.dim, align: 'center', a: inA(t, t0) })); };
  if (t >= T.s2 && t < T.s3 + .1) squash(g, 380, t, T.s3 - .1, .15, () => line(g, ['วันที่ 1'], 380, 120, { a: inA(t, T.s2 + .1), rise: rise(t, T.s2 + .1) }));
  kick('วันที่ 2 → 5', T.s3, T.s4); if (t >= T.s3 && t < T.s4 + .1) squash(g, 400, t, T.s4 - .1, .15, () => line(g, ['ภารกิจ', ['ใหม่ทุกวัน', ACCENT]], 400, 92, { a: inA(t, T.s3 + .1), rise: rise(t, T.s3 + .1) }));
  kick('วันที่ 6', T.s4, T.s5); if (t >= T.s4 && t < T.s5 + .1) squash(g, 400, t, T.s5 - .1, .15, () => line(g, ['ลูกค้าเกือบลืม'], 400, 92, { a: inA(t, T.s4 + .1), rise: rise(t, T.s4 + .1) }));
  if (t >= T.s5 && t < T.head5 + .1) squash(g, 380, t, T.head5 - .1, .15, () => line(g, ['วันที่ 7'], 380, 120, { a: inA(t, T.s5 + .1), rise: rise(t, T.s5 + .1) }));

  // shot 1: the customer
  if (t < T.s2 + .25) squash(g, 765, t, T.s2, .22, () => customerCard(g, t));
  // shot 2: the first mission
  if (t >= T.card - .05 && t < T.s3 + .3) squash(g, 760, t, T.s3, .2, () => {
    const d = t - T.card, y = 620 - (1 - eo(seg(d, 0, .25))) * 160;
    missionCard(g, 150, y, 780, 270, { kick: 'ภารกิจวันนี้', title: 'เช็กอินเข้าเว็บ', reward: '+1 สิทธิ์', k: .9 + .1 * pop(t, T.card), a: Math.min(1, seg(d, 0, .12) * 2), done: seg(t, T.day1, T.day1 + .3) });
    if (t >= T.cur1 && t < T.day1 + .6) { const u = eo(seg(t, T.cur1, T.press1 - .15)), a = 1 - seg(t, T.day1 + .3, T.day1 + .6); g.save(); g.globalAlpha *= a; cursor(g, lerp(980, 860, u), lerp(1050, 698, u), t, T.press1); g.restore(); } });
  // shot 3: a new mission every day (the stack stays, dimmed, through the freeze)
  if (t >= T.land[0] - .05 && t < T.remind + .3) squash(g, 830, t, T.remind - .1, .22, () => STACK.forEach(([kickS, title, reward], i) => { const t0 = T.land[i], d = t - t0; if (d < 0) return;
    g.save(); g.globalAlpha *= 1 - .6 * seg(t, T.freeze, T.freeze + .25); missionCard(g, 120, 560 + i * 138, 840, 118, { kick: kickS, title, reward, dx: (1 - back(seg(d, 0, .25), 1.3)) * 520, a: Math.min(1, d * 8), done: seg(t, DAY[i + 1], DAY[i + 1] + .3) }); g.restore(); }));
  // shot 4: the reminder
  if (t >= T.remind && t < T.day6 + .5) squash(g, 780, t, T.day6 + .1, .25, () => { reminder(g, t);
    if (t >= T.press6 - 1 && t < T.day6 + .1) { const u = eo(seg(t, T.press6 - 1, T.press6 - .15)); cursor(g, lerp(980, 700, u), lerp(1150, 990, u), t, T.press6); } });
  if (t >= T.cap4 && t < T.s5 + .15) squash(g, 1120, t, T.s5 - .05, .15, () => line(g, ['แจ้งเตือนเอง ', ['นับถอยหลังให้', ACCENT]], 1120, 58, { a: inA(t, T.cap4), rise: rise(t, T.cap4) }));
  // shot 5: the reward
  if (t >= T.reward && t < T.unmerge + .3) squash(g, 760, t, T.unmerge, .25, () => rewardEmblem(g, t));
  if (t >= T.head5 && t < T.s6) squash(g, 1175, t, T.s6 - .25, .2, () => { line(g, ['ครบทุกภารกิจ'], 1120, 84, { a: inA(t, T.head5), rise: rise(t, T.head5) }); line(g, ['รับ', ['รางวัลใหญ่', ACCENT]], 1230, 84, { a: inA(t, T.head5 + .15), rise: rise(t, T.head5 + .15) }); });

  // the week row (seven tiles fly into the reward and come back)
  if (t >= T.tiles) {
    const m = t < T.merge ? 0 : t < T.unmerge ? ei(seg(t, T.merge, T.reward)) : 1 - eo(seg(t, T.unmerge, T.unmerge + .35));
    const waiting = t >= T.s4 && t < T.day6, ringK = waiting ? (t < T.freeze ? .55 + .45 * Math.sin((t - T.s4) * Math.PI * 4) : .8) : 0;
    if (m <= 0) weekRow(g, t, ROW_Y, { spawn: T.tiles, ringDay: 5, ringK });
    else for (let i = 0; i < 7; i++) { const x = lerp(tileX(i), CX - TS / 2, m), y = lerp(ROW_Y, 760 - TS / 2, m); tile(g, i, x, y, TS, 1, { k: 1 - .5 * m, a: 1 - seg(m, .85, 1) }); }
  }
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
function bigNumber(g, t, str, locks, y, px, a = 1) {
  g.save(); g.globalAlpha *= a; g.shadowColor = E.rgba(ACCENT, .45); g.shadowBlur = px * .16;
  E.scramble(g, str, CX, y, t, [locks[0] - .5, locks[0], locks[1], locks[1]], { px, wt: 600, fam: 'disp', color: ACCENT, align: 'center', tracking: -.045, start: locks[0] - 1.0, fps: 24 }); g.restore();
}
function sceneResults(g, t) {
  text(g, 'หลังเริ่มใช้ภารกิจ', CX, 330, { px: 44, wt: 500, col: PAL.dim, align: 'center', a: inA(t, T.s8 + .5) * (1 - seg(t, T.s9 - .15, T.s9)) });
  // +94 %: alone on the stage, then it steps up and becomes a small line as +52 % arrives
  const m = eo(seg(t, T.swap, T.swap + .35)), out = 1 - ei(seg(t, T.s9 - .2, T.s9));
  g.save(); g.translate(CX, lerp(820, 520, m)); g.scale(lerp(1, .3, m) * out, lerp(1, .3, m) * out); g.translate(-CX, 0);
  text(g, 'เข้าเว็บทุกวัน', CX, -250, { px: 62, wt: 600, align: 'center', a: inA(t, T.lab8) }); bigNumber(g, t, '+94%', T.n1, 130, 380); g.restore();
  if (t >= T.swap) { g.save(); g.translate(CX, 1010); g.scale(out, out); g.translate(-CX, 0); text(g, 'ลูกค้าเก่ากลับมา', CX, -250, { px: 62, wt: 600, align: 'center', a: inA(t, T.swap + .2) }); bigNumber(g, t, '+52%', T.n2, 130, 380); g.restore(); }
  text(g, '* เทียบกับช่วงก่อนใช้งาน', CX, 1300, { px: 30, wt: 500, col: PAL.mute, align: 'center', a: inA(t, T.n1[1] + .3) * out });
}
let LOGO = null; export const setLogo = img => { LOGO = img; };
function sceneEnd(g, t) {
  // the week, full, comes back as the header of the end card
  for (let i = 0; i < 7; i++) tile(g, i, tileX(i), 430, TS, 1, { k: pop(t, T.s9 + i * .125) });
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
  e(T.pill1, 'glass', { k: 0 }); e(T.pill2, 'glass', { k: 1 }); e(T.out, 'die'); e(T.ask, 'tick');
  for (let i = 0; i < 7; i++) e(T.tiles + i * .125, 'tick', { k: i });
  e(T.s2 - .5, 'shimmer'); e(T.s2, 'collapse'); e(T.card, 'plop'); e(T.press1, 'press');
  DAY.forEach((t, i) => e(t, 'day', { k: i }));
  T.land.forEach((t, i) => e(t, 'plop', { k: i }));
  e(T.freeze, 'freeze'); e(T.remind, 'glassbig'); e(T.remind + .25, 'bell');
  for (let k = 1; k <= 3; k++) e(T.remind + k, 'grain', { k }); e(T.cap4, 'tick'); e(T.press6, 'press');
  e(T.s5, 'collapse'); e(T.merge, 'whoosh'); e(T.reward, 'reward'); e(T.reward - .5, 'shimmer'); e(T.head5, 'tick'); e(T.unmerge, 'collapse');
  e(T.s6, 'whip'); for (let k = 0; k < 28; k++) e(T.s6 + .5 + k * .125, 'spark', { k }); e(T.wall1, 'tick'); e(T.wall2, 'tick');
  e(T.s7, 'collapse'); T.pairs.forEach((t, i) => { e(t, 'slide', { k: i }); e(t + .25, 'pair', { k: i }); }); e(T.foot7, 'tick');
  e(T.s8, 'collapse'); for (let k = 0; k < 12; k++) { e(T.n1[1] - 1.6 + k * .125, 'grain', { k }); e(T.n2[1] - 1.5 + k * .125, 'grain', { k }); }
  e(T.n1[0], 'lock', { k: 0 }); e(T.n1[1], 'lock', { k: 1, big: 1 }); e(T.swap, 'whoosh', { v: .5 }); e(T.n2[0], 'lock', { k: 0 }); e(T.n2[1], 'lock', { k: 1, big: 1 });
  e(T.s9, 'collapse'); for (let i = 0; i < 7; i++) e(T.s9 + i * .125, 'day', { k: i, soft: 1 }); e(T.logo - .5, 'shimmer'); e(T.logo, 'reward', { soft: 1 }); e(T.line9, 'tick'); e(T.btn, 'glass', { k: 2 });
  return ev;
}
