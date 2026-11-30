"use client";

import { useEffect, useRef } from "react";
import type { ShowProps } from "./firecrackers";
import { moonlightScore } from "./pick-sound";

// "Moonlight sleigh" show for the Christmas pick game (PK, 24-11-2026, chosen from three ideas):
//   1. the picked stocking (the same art as the nine) has grown to the middle (pick-game.tsx); it glows and jingles,
//      then sinks to the lower part of the screen
//   2. night falls: a deep blue sky with stars and falling snow, moonlit snowy hills with pine trees, and a big moon
//      rising behind drifting clouds
//   3. the silhouette of Santa's sleigh and four galloping reindeer flies in an arc across the moon, leaving a trail
//      of gold glitter
//   4. the glitter streams down into the stocking, which fills with light, shakes and bursts into gold rays, stars
//      and snowflakes; then the prize screen comes up.
// Everything is drawn on two canvases in the game's 430 x 932 screen px: the sky behind the stocking, and the
// glitter and the burst in front of it. The live system can only show effects in the top part of the screen
// (PK, 24-11-2026: no more than 3/4 of the top half), so the whole show lives in a band from the top down to
// BAND px under the status bar, fading out softly at its bottom edge. The music is one music-box piece that keeps
// time with all this (moonlightScore in pick-sound.ts).

const W = 430;
const H = 932;

// Seconds from the tap. pick-game.tsx uses pickFade (the stocking is hidden by the burst) and prize.
export const SANTA_TIMES = {
  glow: 0.8,
  move: 1.0,
  night: 1.0,
  moon: 1.15,
  sleigh: 1.7,
  pour: 2.9,
  flyEnd: 3.3,
  pourEnd: 3.6,
  charge: 3.5,
  burst: 4.0,
  pickFade: 4.0,
  prize: 4.4,
  end: 6.0,
};
const T = SANTA_TIMES;

// The frame 2 stocking (before the layout shift) and its opening, as fractions of that box
export const STOCKING_BOX = { x: 98, y: 78, w: 234, h: 300 };
const OPENING = { fx: 0.5, fy: 0.12 };
// While the sleigh flies, the stocking shrinks a little and sits at the bottom of the band, under the moon
const DROP = 0.07; // of its own height
const SMALL = 0.62;
const BAND = 350; // px from the top of the game (below the status bar shift) where the effects stop
const FADE = 80; // the soft edge at the bottom of the band
const K = 0.62; // size of the sleigh silhouette

const clamp = (k: number) => Math.min(1, Math.max(0, k));
const ease = (k: number) => 1 - (1 - clamp(k)) ** 3;
const smooth = (k: number) => {
  const x = clamp(k);
  return x * x * (3 - 2 * x);
};
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const any = <V,>(list: V[]) => list[Math.floor(Math.random() * list.length)];

const SIL = "#090e22"; // the silhouette

type Pt = { x: number; y: number };
type Spark = {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  size: number;
  gold: boolean;
  age: number;
  life: number;
  seed: number;
  // once set, the spark flies along a curve into the stocking
  home?: { delay: number; dur: number; started: boolean; t0: number; x0: number; y0: number; cx: number; cy: number };
};
type Piece = { star: boolean; x: number; y: number; vx: number; vy: number; rot: number; spin: number; size: number; color: string; age: number; life: number };

export function SantaShow({ dy, startedAt, pick: stocking }: ShowProps) {
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const back = backRef.current;
    const front = frontRef.current;
    const bc = back?.getContext("2d");
    const fc = front?.getContext("2d");
    if (!back || !front || !bc || !fc) return;

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (const cv of [back, front]) {
        cv.width = Math.round(cv.clientWidth * dpr);
        cv.height = Math.round(cv.clientHeight * dpr);
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(back);

    // ---- where things are ----
    const box = { ...STOCKING_BOX, y: STOCKING_BOX.y + dy };
    const settled = { x: box.x + box.w / 2, y: box.y + box.h / 2 + DROP * box.h };
    const mouth = { x: settled.x + (OPENING.fx - 0.5) * box.w * SMALL, y: settled.y + (OPENING.fy - 0.5) * box.h * SMALL };
    const bottom = dy + BAND;
    const MOON = { x: 215, y: dy + 72, r: 56 };

    // ---- the flight path: a gentle arc across the upper half of the moon, measured along its length ----
    const A = { x: -120, y: MOON.y + 80 };
    const C = { x: 215, y: MOON.y - 62 };
    const B = { x: 560, y: MOON.y - 4 };
    const curve = (s: number) => ({
      x: (1 - s) ** 2 * A.x + 2 * (1 - s) * s * C.x + s * s * B.x,
      y: (1 - s) ** 2 * A.y + 2 * (1 - s) * s * C.y + s * s * B.y,
    });
    const lut: { x: number; y: number; d: number }[] = [];
    for (let s = -0.8, d = 0, prev = curve(-0.8); s <= 1.8; s += 0.002) {
      const p = curve(s);
      d += Math.hypot(p.x - prev.x, p.y - prev.y);
      lut.push({ ...p, d });
      prev = p;
    }
    const total = lut[lut.length - 1].d;
    const at = (d: number) => {
      let lo = 0;
      let hi = lut.length - 1;
      const dd = Math.min(total, Math.max(0, d));
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (lut[mid].d < dd) lo = mid;
        else hi = mid;
      }
      const a = lut[lo];
      const b = lut[hi];
      const k = b.d > a.d ? (dd - a.d) / (b.d - a.d) : 0;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, ang: Math.atan2(b.y - a.y, b.x - a.x) };
    };
    // the team: the sleigh at distance d along the path, the four reindeer ahead of it
    const DEER = [88, 134, 180, 226].map((d) => d * K);
    let dStart = 0;
    while (dStart < total && at(dStart + DEER[3] + 20).x < -30) dStart += 2;
    let dEnd = dStart;
    while (dEnd < total && at(dEnd - 75 * K).x < W + 30) dEnd += 2;

    // ---- the night: stars, snow, clouds ----
    const stars = Array.from({ length: 60 }, () => ({ x: rand(0, W), y: rand(dy * 0.6, bottom - 70), r: rand(0.5, 1.4), phase: rand(0, 7), speed: rand(1.5, 4), glint: Math.random() < 0.12 }));
    const snow = Array.from({ length: 45 }, () => ({ x: rand(0, W), y: rand(0, bottom), r: rand(0.6, 2), speed: rand(14, 34), sway: rand(5, 12), phase: rand(0, 7) }));
    const clouds = [
      { x: 140, y: MOON.y + 36, w: 130, drift: 7 },
      { x: 300, y: MOON.y - 30, w: 90, drift: 5 },
      { x: 10, y: MOON.y + 95, w: 120, drift: 6 },
    ];

    // a soft round glow, drawn once and stamped for every spark
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const sc = sprite.getContext("2d");
    if (sc) {
      const g = sc.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(255, 255, 245, 1)");
      g.addColorStop(0.18, "rgba(255, 236, 170, 0.9)");
      g.addColorStop(0.45, "rgba(255, 196, 80, 0.35)");
      g.addColorStop(1, "rgba(255, 180, 60, 0)");
      sc.fillStyle = g;
      sc.fillRect(0, 0, 64, 64);
    }

    const sparks: Spark[] = [];
    const pieces: Piece[] = [];
    const done = { score: false, pour: false, burst: false };
    let absorbed = 0;
    let lastIn = -1; // when the last spark went into the stocking
    let emitCarry = 0;
    let last = performance.now();
    let raf = 0;

    /* ---------- drawing helpers ---------- */

    function ellipse(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot = 0) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      c.fill();
    }

    // one leg in two parts from the hip, angles from straight right (canvas y points down)
    function leg(c: CanvasRenderingContext2D, x: number, y: number, a1: number, a2: number) {
      const kx = x + Math.cos(a1) * 8;
      const ky = y + Math.sin(a1) * 8;
      c.lineWidth = 2.8;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(kx, ky);
      c.stroke();
      c.lineWidth = 1.7;
      c.beginPath();
      c.moveTo(kx, ky);
      c.lineTo(kx + Math.cos(a2) * 8.5, ky + Math.sin(a2) * 8.5);
      c.stroke();
    }

    // a reindeer in the classic flying pose, facing right: front legs tucked, back legs stretched out behind
    function reindeer(c: CanvasRenderingContext2D, phase: number) {
      const g = Math.sin(phase);
      const g2 = Math.sin(phase + 0.7);
      leg(c, 9, 2, Math.PI / 2 - 0.9 - 0.35 * g, Math.PI / 2 + 0.7 + 0.3 * g);
      leg(c, 11, 2.5, Math.PI / 2 - 0.6 - 0.35 * g2, Math.PI / 2 + 0.9 + 0.3 * g2);
      leg(c, -10, 2, Math.PI / 2 + 0.95 + 0.3 * g, Math.PI / 2 + 1.35 + 0.25 * g);
      leg(c, -8, 2.5, Math.PI / 2 + 0.7 + 0.3 * g2, Math.PI / 2 + 1.2 + 0.25 * g2);
      ellipse(c, 0, 0, 15, 6.4);
      ellipse(c, 8, -1, 7.5, 6.6);
      ellipse(c, -9, -0.5, 7, 6);
      ellipse(c, -15.5, -3.5, 2.6, 1.8, -0.5); // tail
      // neck and head
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(10, -2);
      c.lineTo(19, -12);
      c.stroke();
      ellipse(c, 22, -14, 5.6, 4, 0.25);
      ellipse(c, 27, -12.2, 3.6, 2.4, 0.35);
      c.beginPath();
      c.moveTo(19.5, -17);
      c.lineTo(15.5, -20.5);
      c.lineTo(18, -15.5);
      c.fill();
      // antlers
      c.lineWidth = 1.4;
      for (const off of [0, 2.6]) {
        c.beginPath();
        c.moveTo(20 + off, -17);
        c.quadraticCurveTo(17 + off, -26, 12 + off, -30);
        c.moveTo(18.3 + off, -22);
        c.lineTo(21.5 + off, -27);
        c.moveTo(15.3 + off, -27);
        c.lineTo(17.5 + off, -32);
        c.moveTo(13 + off, -29.2);
        c.lineTo(9.5 + off, -33.5);
        c.stroke();
      }
    }

    // the sleigh with Santa and his sack, facing right, its runners at y = 9; `wave` bobs his arm with the ride
    function sleigh(c: CanvasRenderingContext2D, wave: number) {
      ellipse(c, -45, -31, 14, 16, -0.2); // sack
      ellipse(c, -51, -47, 4, 3, -0.6);
      ellipse(c, -23, -31, 12.5, 14.5); // Santa
      c.beginPath();
      c.arc(-18, -51, 7.2, 0, Math.PI * 2);
      c.fill();
      ellipse(c, -12.8, -46, 4.6, 5.8, 0.2); // beard
      c.beginPath(); // hat flopping back, with a pompom
      c.moveTo(-25.5, -55);
      c.lineTo(-11.5, -57);
      c.quadraticCurveTo(-19, -68, -33, -67);
      c.closePath();
      c.fill();
      c.beginPath();
      c.arc(-34, -66, 2.7, 0, Math.PI * 2);
      c.fill();
      // the arm holding the reins
      c.lineWidth = 5.2;
      c.beginPath();
      c.moveTo(-15, -37);
      c.lineTo(-1, -42 + wave);
      c.stroke();
      c.beginPath();
      c.arc(-1, -42 + wave, 3.1, 0, Math.PI * 2);
      c.fill();
      // the sleigh body, with scrolls curling at the back and the front
      c.beginPath();
      c.moveTo(-62, -32);
      c.bezierCurveTo(-71, -37, -74, -25, -64, -24);
      c.lineTo(-60, -6);
      c.quadraticCurveTo(-58, 0, -48, 0);
      c.lineTo(22, 0);
      c.bezierCurveTo(34, 0, 42, -6, 46, -16);
      c.bezierCurveTo(49, -24, 57, -31, 61, -26);
      c.bezierCurveTo(64, -22, 58, -17, 54, -20);
      c.bezierCurveTo(49, -15, 40, -16, 32, -18);
      c.lineTo(-40, -20);
      c.quadraticCurveTo(-53, -22, -56, -30);
      c.closePath();
      c.fill();
      // struts and runners
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(-42, 0);
      c.lineTo(-44, 9);
      c.moveTo(14, 0);
      c.lineTo(16, 9);
      c.stroke();
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(-68, 9);
      c.lineTo(40, 9);
      c.quadraticCurveTo(62, 9, 64, -2);
      c.quadraticCurveTo(65, -9, 58, -9);
      c.stroke();
    }

    // a point in a shape's own space, moved to the screen
    const place = (o: Pt & { ang: number }, x: number, y: number) => ({
      x: o.x + x * Math.cos(o.ang) - y * Math.sin(o.ang),
      y: o.y + x * Math.sin(o.ang) + y * Math.cos(o.ang),
    });

    // The team is drawn on its own small canvas first, then stamped on the sky with one soft gold rim around the
    // whole silhouette (a rim on every little shape would be far too slow)
    const TEAM_BOX = { w: 380 * K, h: 220 * K };
    const teamCanvas = document.createElement("canvas");
    const tc = teamCanvas.getContext("2d");

    function drawTeam(sky: CanvasRenderingContext2D, d: number, t: number, px: number) {
      const s = at(d);
      if (!tc) return s;
      const deer = DEER.map((off, i) => ({ ...at(d + off), i }));
      const bob = (i: number) => Math.sin(t * 11 + i * 0.8) * 1.4 * K;
      const wave = Math.sin(t * 11) * 1.2;
      // the box around the team: centred between the sleigh and the lead reindeer
      const lead = deer[deer.length - 1];
      const ox = (s.x + lead.x) / 2 - TEAM_BOX.w / 2;
      const oy = (s.y + lead.y) / 2 - TEAM_BOX.h / 2 - 15 * K;
      const cw = Math.round(TEAM_BOX.w * px);
      const ch = Math.round(TEAM_BOX.h * px);
      if (teamCanvas.width !== cw || teamCanvas.height !== ch) {
        teamCanvas.width = cw;
        teamCanvas.height = ch;
      }
      tc.setTransform(1, 0, 0, 1, 0, 0);
      tc.clearRect(0, 0, cw, ch);
      tc.setTransform(px, 0, 0, px, -ox * px, -oy * px);
      const c = tc;
      c.save();
      c.fillStyle = SIL;
      c.strokeStyle = SIL;
      c.lineCap = "round";
      c.lineJoin = "round";

      // reins from Santa's hand through each reindeer's harness
      const hand = place(s, -1 * K, (-42 + wave) * K);
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(hand.x, hand.y);
      let prev = hand;
      for (const p of deer) {
        const h = place({ ...p, y: p.y + bob(p.i) }, 4 * K, -4 * K);
        c.quadraticCurveTo((prev.x + h.x) / 2, (prev.y + h.y) / 2 + 5, h.x, h.y);
        prev = h;
      }
      c.stroke();

      for (const p of deer) {
        c.save();
        c.translate(p.x, p.y + bob(p.i));
        c.rotate(p.ang + Math.sin(t * 11 + p.i * 0.8) * 0.05);
        c.scale(K, K);
        reindeer(c, t * 11 + p.i * 0.8);
        c.restore();
      }
      c.save();
      c.translate(s.x, s.y);
      c.rotate(s.ang);
      c.scale(K, K);
      sleigh(c, wave);
      c.restore();
      c.restore();

      // stamp it on the sky with a faint gold rim, as if lit by the moon and the magic
      sky.save();
      sky.shadowColor = "rgba(255, 214, 140, 0.65)";
      sky.shadowBlur = 5 * px;
      sky.drawImage(teamCanvas, ox, oy, TEAM_BOX.w, TEAM_BOX.h);
      sky.restore();
      return s;
    }

    function cloud(c: CanvasRenderingContext2D, x: number, y: number, w: number) {
      const g = c.createLinearGradient(0, y - 22, 0, y + 16);
      g.addColorStop(0, "rgba(150, 168, 214, 0.55)");
      g.addColorStop(0.45, "rgba(70, 88, 140, 0.6)");
      g.addColorStop(1, "rgba(24, 34, 74, 0)");
      c.fillStyle = g;
      const bumps = [
        [0, 0, 0.26, 10],
        [0.2, -6, 0.2, 13],
        [0.42, -10, 0.24, 16],
        [0.64, -4, 0.2, 12],
        [0.84, 2, 0.18, 9],
        [0.5, 4, 0.5, 9],
      ];
      for (const [fx, oy, fw, h] of bumps) ellipse(c, x + fx * w, y + oy, fw * w, h);
    }

    function pine(c: CanvasRenderingContext2D, x: number, base: number, h: number, colour: string) {
      c.fillStyle = colour;
      c.fillRect(x - h * 0.04, base - h * 0.12, h * 0.08, h * 0.14);
      for (let i = 0; i < 3; i++) {
        const top = base - h * (0.42 + i * 0.29);
        const bottom = base - h * (0.08 + i * 0.27);
        const half = h * (0.3 - i * 0.07);
        c.beginPath();
        c.moveTo(x, top - h * 0.16);
        c.lineTo(x + half, bottom);
        c.lineTo(x - half, bottom);
        c.closePath();
        c.fill();
      }
    }

    function hills(c: CanvasRenderingContext2D) {
      const far = (x: number) => bottom - 92 + 10 * Math.sin(x / 70 + 1) + 6 * Math.sin(x / 31);
      const near = (x: number) => bottom - 58 + 11 * Math.sin(x / 95 + 2.3) + 5 * Math.sin(x / 41);
      c.fillStyle = "#2c3f74";
      c.beginPath();
      c.moveTo(0, H);
      for (let x = 0; x <= W; x += 10) c.lineTo(x, far(x));
      c.lineTo(W, H);
      c.fill();
      for (const [x, h] of [[100, 22], [124, 16], [310, 24], [332, 17]]) pine(c, x, far(x) + 3, h, "#16244c");
      // moonlit snow in front
      const g = c.createLinearGradient(0, bottom - 70, 0, bottom);
      g.addColorStop(0, "#c6d4f4");
      g.addColorStop(1, "#6f84ba");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(0, H);
      for (let x = 0; x <= W; x += 10) c.lineTo(x, near(x));
      c.lineTo(W, H);
      c.fill();
      for (const [x, h] of [[24, 50], [50, 36], [388, 46], [412, 34]]) pine(c, x, near(x) + 4, h, "#0b1632");
    }

    function moon(c: CanvasRenderingContext2D, rise: number, t: number) {
      const y = MOON.y + 24 * (1 - ease(rise));
      const { x, r } = MOON;
      c.save();
      c.globalAlpha *= smooth(rise * 1.4);
      let g = c.createRadialGradient(x, y, r * 0.9, x, y, r * 3.2);
      g.addColorStop(0, "rgba(255, 236, 190, 0.3)");
      g.addColorStop(1, "rgba(255, 236, 190, 0)");
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r * 1.15);
      g.addColorStop(0, "#fffdf3");
      g.addColorStop(0.55, "#f8ecc8");
      g.addColorStop(1, "#e7d19c");
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
      c.clip();
      c.fillStyle = "rgba(196, 166, 108, 0.17)";
      for (const [fx, fy, fr] of [[-0.35, -0.1, 0.18], [0.25, 0.3, 0.13], [0.1, -0.42, 0.09], [0.46, -0.05, 0.07], [-0.15, 0.44, 0.1], [-0.52, 0.32, 0.06], [0.05, 0.08, 0.05]]) {
        ellipse(c, x + fx * r, y + fy * r, fr * r, fr * r * 0.92);
      }
      // a slow shimmer across the face
      const sx = x - r + ((t * 30) % (2 * r));
      const sh = c.createLinearGradient(sx, y - r, sx + 60, y + r);
      sh.addColorStop(0, "rgba(255, 255, 255, 0)");
      sh.addColorStop(0.5, "rgba(255, 255, 255, 0.08)");
      sh.addColorStop(1, "rgba(255, 255, 255, 0)");
      c.fillStyle = sh;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
      c.restore();
    }

    function starShape(c: CanvasRenderingContext2D, s: number) {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? s * 0.45 : s;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.closePath();
      c.fill();
    }

    function flake(c: CanvasRenderingContext2D, s: number) {
      c.lineWidth = Math.max(1, s * 0.18);
      c.lineCap = "round";
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const ex = Math.cos(a) * s;
        const ey = Math.sin(a) * s;
        c.moveTo(0, 0);
        c.lineTo(ex, ey);
        const bx = ex * 0.6;
        const by = ey * 0.6;
        c.moveTo(bx, by);
        c.lineTo(bx + Math.cos(a + 0.7) * s * 0.3, by + Math.sin(a + 0.7) * s * 0.3);
        c.moveTo(bx, by);
        c.lineTo(bx + Math.cos(a - 0.7) * s * 0.3, by + Math.sin(a - 0.7) * s * 0.3);
      }
      c.stroke();
    }

    // keeps everything inside the band: full strength down to the soft edge, gone below the band
    function band(c: CanvasRenderingContext2D) {
      c.save();
      c.globalAlpha = 1;
      c.globalCompositeOperation = "destination-in";
      const g = c.createLinearGradient(0, bottom - FADE, 0, bottom);
      g.addColorStop(0, "rgba(0, 0, 0, 1)");
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      c.restore();
    }

    function sendHome(p: Spark, delay: number) {
      p.home = { delay: p.age + delay, dur: rand(0.55, 0.9), started: false, t0: 0, x0: 0, y0: 0, cx: 0, cy: 0 };
      p.life = Infinity;
    }

    function resetStocking() {
      const el = stocking?.current;
      if (el) {
        el.style.rotate = "";
        el.style.translate = "";
        el.style.scale = "";
        el.style.filter = "";
      }
    }

    /* ---------- the frame ---------- */

    function frame(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - startedAt) / 1000;
      const px = back!.width / W;
      const b = bc!;
      const f = fc!;

      if (t >= T.end) {
        for (const [cv, c] of [[back!, b], [front!, f]] as const) {
          c.setTransform(1, 0, 0, 1, 0, 0);
          c.clearRect(0, 0, cv.width, cv.height);
        }
        resetStocking();
        return;
      }

      // ---- the music: one piece, scheduled once on the audio clock so every note lands on its moment ----
      if (!done.score) {
        done.score = true;
        moonlightScore(T, Math.max(0, t));
      }
      if (t >= T.pour && !done.pour) {
        done.pour = true;
        // the glitter left in the sky streams down into the stocking
        for (const p of sparks) sendHome(p, rand(0, 0.45));
      }
      if (t >= T.burst && !done.burst) {
        done.burst = true;
        for (let i = 0; i < 90; i++) {
          const a = rand(0, Math.PI * 2);
          const v = rand(120, 400);
          const star = Math.random() < 0.6;
          pieces.push({
            star,
            x: settled.x,
            y: settled.y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v - 140,
            rot: rand(0, 7),
            spin: rand(-6, 6),
            size: star ? rand(3.5, 7.5) : rand(3.5, 6.5),
            color: star ? any(["#ffd54a", "#ffe9a0", "#fff6dc", "#ffc23a"]) : any(["#ffffff", "#e6f1ff", "#cfe3ff"]),
            age: 0,
            life: rand(1.6, 2.6),
          });
        }
      }

      // ---- the stocking: glows, sinks under the moon, fills with light, shakes, bursts ----
      const fill = Math.min(1, absorbed / 140);
      const charge = smooth((t - T.charge) / (T.burst - T.charge));
      const glow = t < T.burst ? Math.max(t >= T.glow ? 0.3 * smooth((t - T.glow) / 0.3) : 0, absorbed > 0 ? 0.3 + 0.5 * fill : 0, charge) : 0;
      const el = stocking?.current;
      if (el) {
        const m = smooth((t - T.move) / 0.6);
        let rot = t >= T.glow && t < T.move + 0.2 ? Math.sin((t - T.glow) * 30) * 2.5 * (1 - smooth((t - T.move) / 0.2)) : 0;
        if (t >= T.charge) rot = Math.sin(t * 34) * 5 * charge;
        const flash = lastIn > 0 ? Math.max(0, 1 - (t - lastIn) / 0.15) : 0;
        el.style.translate = `0% ${DROP * 100 * m}%`;
        el.style.scale = `${(1 - (1 - SMALL) * m) * (1 + 0.06 * charge + 0.02 * flash)}`;
        el.style.rotate = `${rot}deg`;
        el.style.filter = glow > 0 ? `drop-shadow(0 0 ${6 + 26 * glow}px rgba(255, 205, 110, ${0.45 + 0.5 * glow})) brightness(${1 + 0.45 * glow + 0.15 * flash})` : "";
      }

      /* ---------- back canvas: the night ---------- */
      b.setTransform(1, 0, 0, 1, 0, 0);
      b.clearRect(0, 0, back!.width, back!.height);
      b.setTransform(px, 0, 0, px, 0, 0);
      const night = smooth((t - T.night) / 0.5) * (1 - smooth((t - T.burst) / 0.45));
      if (night > 0) {
        b.save();
        b.globalAlpha = night;
        const sky = b.createLinearGradient(0, 0, 0, bottom);
        sky.addColorStop(0, "#040817");
        sky.addColorStop(0.45, "#0c1838");
        sky.addColorStop(1, "#1d2d5c");
        b.fillStyle = sky;
        b.fillRect(0, 0, W, bottom);

        b.fillStyle = "#fff8e6";
        for (const s of stars) {
          b.globalAlpha = night * (0.45 + 0.55 * Math.sin(t * s.speed + s.phase) ** 2);
          b.beginPath();
          b.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          b.fill();
          if (s.glint) {
            b.fillRect(s.x - s.r * 4, s.y - 0.3, s.r * 8, 0.6);
            b.fillRect(s.x - 0.3, s.y - s.r * 4, 0.6, s.r * 8);
          }
        }
        b.globalAlpha = night;
        moon(b, (t - T.moon) / 0.75, t);
        for (const cl of clouds) cloud(b, cl.x + (t - T.night) * cl.drift, cl.y, cl.w);

        // the warm glow behind the stocking, growing as it fills
        if (glow > 0) {
          const r = 80 + 80 * glow;
          const g = b.createRadialGradient(settled.x, settled.y, 10, settled.x, settled.y, r);
          g.addColorStop(0, `rgba(255, 214, 120, ${0.18 + 0.4 * glow})`);
          g.addColorStop(1, "rgba(255, 200, 100, 0)");
          b.fillStyle = g;
          b.fillRect(0, 0, W, H);
        }

        // the sleigh crossing the moon, slowing a little as it passes in front of it
        const k = (t - T.sleigh) / (T.flyEnd - T.sleigh);
        if (k > 0 && k < 1) {
          const d = dStart + (dEnd - dStart) * (k + (0.45 * Math.sin(2 * Math.PI * k)) / (2 * Math.PI));
          const s = drawTeam(b, d, t, px);
          // gold glitter shed from the back of the sleigh (and a little from the hooves)
          emitCarry += dt * 120;
          while (emitCarry >= 1) {
            emitCarry -= 1;
            const from = Math.random() < 0.8 ? place(s, (-64 + rand(-4, 4)) * K, (8 + rand(-3, 3)) * K) : place({ ...at(d + any(DEER)), ang: s.ang }, rand(-8, 8), 8);
            if (from.x < -20 || from.x > W + 20) continue;
            const p: Spark = { x: from.x, y: from.y, px: from.x, py: from.y, vx: rand(-18, 18) - 25, vy: rand(4, 26), size: rand(0.7, 2.1), gold: Math.random() < 0.75, age: 0, life: rand(1.6, 2.6), seed: rand(0, 7) };
            if (t >= T.pour) sendHome(p, rand(0.05, 0.3));
            sparks.push(p);
          }
        }

        hills(b);
        // falling snow over everything in the sky
        b.fillStyle = "#ffffff";
        b.globalAlpha = night * 0.75;
        for (const fl of snow) {
          fl.y += fl.speed * dt;
          if (fl.y > bottom) {
            fl.y = -4;
            fl.x = rand(0, W);
          }
          b.beginPath();
          b.arc(fl.x + Math.sin(t * 1.3 + fl.phase) * fl.sway, fl.y, fl.r, 0, Math.PI * 2);
          b.fill();
        }
        b.restore();
        band(b);
      }

      /* ---------- front canvas: the glitter and the burst ---------- */
      f.setTransform(1, 0, 0, 1, 0, 0);
      f.clearRect(0, 0, front!.width, front!.height);
      f.setTransform(px, 0, 0, px, 0, 0);

      // more glitter falls from the sky into the stocking while it pours
      if (t >= T.pour && t < T.pourEnd) {
        emitCarry += dt * 110;
        while (emitCarry >= 1) {
          emitCarry -= 1;
          const p0 = at(rand(dStart + 90, dEnd - 40));
          if (p0.x < 10 || p0.x > W - 10) continue;
          const x = p0.x + rand(-20, 20);
          const y = p0.y + rand(-10, 18);
          const p: Spark = { x, y, px: x, py: y, vx: 0, vy: 0, size: rand(0.8, 2), gold: true, age: 0, life: 9, seed: rand(0, 7) };
          sendHome(p, rand(0, 0.15));
          sparks.push(p);
        }
      }

      f.save();
      f.globalCompositeOperation = "lighter";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.age += dt;
        p.px = p.x;
        p.py = p.y;
        const h = p.home;
        if (h && p.age >= h.delay) {
          if (!h.started) {
            h.started = true;
            h.t0 = p.age;
            h.x0 = p.x;
            h.y0 = p.y;
            // curve in from the side, so the glitter swirls down rather than falling straight
            const side = (p.x < mouth.x ? -1 : 1) * rand(40, 100);
            h.cx = (p.x + mouth.x) / 2 + side;
            h.cy = (p.y + mouth.y) / 2 - rand(10, 50);
          }
          const k = (p.age - h.t0) / h.dur;
          if (k >= 1) {
            sparks.splice(i, 1);
            absorbed++;
            lastIn = t;
            continue;
          }
          const e = k * k;
          const tx = mouth.x + Math.sin(p.seed * 3) * 10;
          p.x = (1 - e) ** 2 * h.x0 + 2 * (1 - e) * e * h.cx + e * e * tx;
          p.y = (1 - e) ** 2 * h.y0 + 2 * (1 - e) * e * h.cy + e * e * mouth.y;
        } else {
          if (p.age >= p.life) {
            sparks.splice(i, 1);
            continue;
          }
          p.vx *= 1 - 1.2 * dt;
          p.vy += 16 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
        const homing = !!h?.started;
        const fade = homing ? 1 : Math.sin(clamp(p.age / p.life) * Math.PI) ** 0.5;
        const tw = 0.55 + 0.45 * Math.sin(p.age * 18 + p.seed * 5);
        const sz = p.size * 6.5 * (0.7 + 0.3 * tw);
        f.globalAlpha = Math.min(1, fade * tw) * (p.gold ? 1 : 0.85);
        if (homing) {
          f.strokeStyle = "rgba(255, 214, 120, 0.55)";
          f.lineWidth = p.size * 1.1;
          f.beginPath();
          f.moveTo(p.px, p.py);
          f.lineTo(p.x, p.y);
          f.stroke();
        }
        f.drawImage(sprite, p.x - sz / 2, p.y - sz / 2, sz, sz);
      }
      // a soft flare at the stocking's opening as the glitter goes in
      if (lastIn > 0 && t < T.burst) {
        const a = Math.max(0, 1 - (t - lastIn) / 0.25) * (0.5 + 0.5 * fill);
        if (a > 0) {
          f.globalAlpha = a;
          const s = 30 + 30 * fill;
          f.drawImage(sprite, mouth.x - s / 2, mouth.y - s / 2, s, s);
        }
      }

      // ---- the burst: a glow, turning rays and a ring of light ----
      const kb = t - T.burst;
      if (kb >= 0 && kb < 0.9) {
        const fade = 1 - kb / 0.9;
        f.globalAlpha = 1;
        const r = 40 + 420 * ease(kb / 0.6);
        const core = f.createRadialGradient(settled.x, settled.y, 0, settled.x, settled.y, r);
        core.addColorStop(0, `rgba(255, 250, 230, ${fade})`);
        core.addColorStop(0.4, `rgba(255, 220, 140, ${0.6 * fade})`);
        core.addColorStop(1, "rgba(255, 200, 100, 0)");
        f.fillStyle = core;
        f.fillRect(0, 0, W, H);
        const len = 90 + 380 * ease(kb / 0.5);
        const rays = Math.max(0, 1 - kb / 0.55) ** 1.5; // the rays go quicker than the glow, so no stripes linger
        for (let i = 0; i < 18 && rays > 0; i++) {
          const a = (i * Math.PI * 2) / 18 + kb * 0.7;
          const w = i % 2 ? 0.05 : 0.09;
          const g = f.createLinearGradient(settled.x, settled.y, settled.x + Math.cos(a) * len, settled.y + Math.sin(a) * len);
          g.addColorStop(0, `rgba(255, 244, 200, ${0.6 * rays})`);
          g.addColorStop(1, "rgba(255, 210, 120, 0)");
          f.fillStyle = g;
          f.beginPath();
          f.moveTo(settled.x, settled.y);
          f.lineTo(settled.x + Math.cos(a - w) * len, settled.y + Math.sin(a - w) * len);
          f.lineTo(settled.x + Math.cos(a + w) * len, settled.y + Math.sin(a + w) * len);
          f.closePath();
          f.fill();
        }
        if (kb < 0.6) {
          const k = kb / 0.6;
          f.globalAlpha = 1 - k;
          f.strokeStyle = "rgba(255, 232, 170, 0.9)";
          f.lineWidth = 10 * (1 - k);
          f.beginPath();
          f.arc(settled.x, settled.y, 30 + 300 * ease(k), 0, Math.PI * 2);
          f.stroke();
        }
      }
      f.restore();

      // the white-out at the moment it bursts
      if (kb >= 0 && kb < 0.65) {
        f.globalAlpha = kb < 0.07 ? kb / 0.07 : Math.max(0, 1 - (kb - 0.07) / 0.58);
        f.fillStyle = "rgba(255, 251, 238, 0.88)";
        f.fillRect(0, 0, W, H);
        f.globalAlpha = 1;
      }

      // stars and snowflakes thrown out by the burst, drifting down over the prize screen
      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        p.age += dt;
        if (p.age >= p.life) {
          pieces.splice(i, 1);
          continue;
        }
        p.vx *= 1 - 1.6 * dt;
        p.vy = p.vy * (1 - 1.6 * dt) + 300 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        f.save();
        f.globalAlpha = Math.min(1, (1 - p.age / p.life) * 1.6);
        f.translate(p.x, p.y);
        f.rotate(p.rot);
        f.fillStyle = p.color;
        f.strokeStyle = p.color;
        if (p.star) starShape(f, p.size);
        else flake(f, p.size);
        f.restore();
      }

      band(f);
      raf = requestAnimationFrame(frame);
    }

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      resetStocking();
    };
  }, [dy, startedAt, stocking]);

  // The sky sits between the dim layer and the stocking (z-index 3, after the dim in the page); the glitter and the
  // burst sit over the stocking (z-index 4, after it)
  const layer = { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" } as const;
  return (
    <>
      <canvas ref={backRef} style={{ ...layer, zIndex: 3 }} aria-hidden />
      <canvas ref={frontRef} style={{ ...layer, zIndex: 4 }} aria-hidden />
    </>
  );
}
