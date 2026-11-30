"use client";

import { useEffect, useRef } from "react";
import type { ShowProps } from "./firecrackers";
import { splashScore } from "./pick-sound";

// "Splash" show for the Songkran pick game (PK, 24-11-2026):
//   1. the picked silver bowl has grown to the middle, still upright like the nine (pick-game.tsx shows
//      songkran-item here, not the tipped-over picture), big; the band at the top turns into a bright Songkran day:
//      blue sky, the sun and its rays, drifting clouds, a string of flags, a distant golden chedi, shining water
//   2. the bowl sways from side to side, water glowing and sloshing (PK: no 1 - 2 - 3 count); while it sways,
//      water is thrown in from the side of the screen, first from the left, then from the right (PK: one side at a
//      time), leaving drops on the glass on that side and throwing in pikul flowers that fly off every which way
//   3. on "สาด!" it lunges at us and throws its water at the screen: drops fly towards us and smack onto the glass,
//      lots of them, big and small, with a few big splats and a wet haze (PK: "lots of water stuck on the screen")
//   4. the drops sit, some run down, and they all fade away; a rainbow shows in the sky behind and petals float
//      down, then the prize screen comes up.
// The bowl is moved with CSS on the frame 2 picture; everything else is drawn on two canvases in the game's
// 430 x 932 screen px, inside the band at the top of the screen that the live system allows (BAND px under the
// status bar shift, soft bottom edge). The music is one Thai-style piece in C pentatonic that keeps time with it all
// and leads into the prize tune (splashScore in pick-sound.ts).

const W = 430;
const H = 932;

// Seconds from the tap. pick-game.tsx uses pickFade (the bowl fades as the prize comes) and prize.
export const SPLASH_TIMES = {
  glow: 0.8,
  day: 0.8,
  sway: 1.3,
  sideL: 1.6, // water splashes in from the left edge of the screen...
  sideR: 2.35, // ...then, separately, from the right
  windup: 3.1,
  throw: 3.25,
  hit: 3.5,
  settle: 3.7,
  rainbow: 3.8,
  dry: 4.25, // the water on the glass starts to fade
  finale: 4.4,
  pickFade: 4.7,
  prize: 4.9,
  end: 6.6,
};
const T = SPLASH_TIMES;

// The frame 2 picture box (before the layout shift). The upright bowl is shown in it with object-fit: contain.
export const BOWL_BOX = { x: 32, y: 85.67, w: 358, h: 344 };
const ITEM_RATIO = 252 / 218; // songkran-item's width / height
const SMALL = 0.8; // PK: a bigger bowl; this keeps it inside the band
const DROP = -0.103; // of its own height (up a little), so the bowl sits low in the band
const BAND = 350;
const FADE = 80;
const SKY = 0.55; // PK: the day behind is see-through, so the game shows faintly behind it

const clamp = (k: number) => Math.min(1, Math.max(0, k));
const smooth = (k: number) => {
  const x = clamp(k);
  return x * x * (3 - 2 * x);
};
const back = (k: number) => {
  const x = clamp(k) - 1;
  return 1 + 2.4 * x * x * x + 1.4 * x * x;
};
const rand = (a: number, b: number) => a + Math.random() * (b - a);

const RAINBOW = ["#ff5b6e", "#ff9a3d", "#ffe14d", "#6fe07a", "#47b7ff", "#5d6cff", "#b46bff"];
const FLAGS = ["#ff4f8b", "#ffd34d", "#3fc1ff", "#7be36b", "#b06bff", "#ff8a3d"];

type Drop = { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number };
// a drop flying at the screen: it grows as it comes closer, and becomes a bead on the glass when it lands
type Fly = { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number };
type Petal = { x: number; y: number; vx: number; vy: number; rot: number; spin: number; flip: number; flipSpeed: number; size: number; pink: boolean; age: number; life: number };
// a pikul flower (small, cream, star-shaped, a Songkran classic) carried in by the side splashes
type Pikul = { x: number; y: number; vx: number; vy: number; rot: number; spin: number; tilt: number; tiltSpeed: number; size: number; age: number; life: number };
type Bead = { x: number; y: number; r: number; vy: number; age: number; slide: number; trail: number; blobs: { dx: number; dy: number; r: number }[] };

export function SplashShow({ dy, startedAt, pick: bowlRef }: ShowProps) {
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const backCv = backRef.current;
    const frontCv = frontRef.current;
    const bc = backCv?.getContext("2d");
    const fc = frontCv?.getContext("2d");
    if (!backCv || !frontCv || !bc || !fc) return;

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (const cv of [backCv, frontCv]) {
        cv.width = Math.round(cv.clientWidth * dpr);
        cv.height = Math.round(cv.clientHeight * dpr);
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(backCv);
    const font = getComputedStyle(frontCv).getPropertyValue("--mg-font").trim() || "sans-serif";

    // ---- where things are ----
    const top = dy;
    const bottom = dy + BAND;
    const box = { ...BOWL_BOX, y: BOWL_BOX.y + dy };
    const settled = { x: box.x + box.w / 2, y: box.y + box.h / 2 + DROP * box.h };
    // the bowl's rim, from the middle of the picture (the art fills the width; it is letterboxed top and bottom)
    const artH = box.w / ITEM_RATIO;
    const rimY = (0.22 * artH + (box.h - artH) / 2 - box.h / 2) * SMALL;
    const wordAt = { x: 215, y: top + 62 };
    const rainbow = { x: 236, y: bottom + 70, r: 330 };

    // ---- the day: clouds, a string of flags, glints on the water ----
    const clouds = [
      { x: 300, y: top + 52, w: 120, drift: 6 },
      { x: 40, y: top + 118, w: 100, drift: 4 },
      { x: 360, y: top + 150, w: 90, drift: 5 },
    ];
    const flags = Array.from({ length: 14 }, (_, i) => ({ t: (i + 0.5) / 14, color: FLAGS[i % FLAGS.length], phase: rand(0, 7) }));
    const glints = Array.from({ length: 26 }, () => ({ x: rand(0, W), y: rand(bottom - 44, bottom - 8), phase: rand(0, 7), speed: rand(2, 5) }));

    // a soft round glow, drawn once, for droplets and sparkles
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const sc = sprite.getContext("2d");
    if (sc) {
      const g = sc.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(255, 255, 255, 1)");
      g.addColorStop(0.25, "rgba(220, 245, 255, 0.85)");
      g.addColorStop(0.55, "rgba(140, 210, 255, 0.3)");
      g.addColorStop(1, "rgba(120, 200, 255, 0)");
      sc.fillStyle = g;
      sc.fillRect(0, 0, 64, 64);
    }
    const wordCv = document.createElement("canvas");
    const wc = wordCv.getContext("2d");

    const drops: Drop[] = [];
    const flies: Fly[] = [];
    const petals: Petal[] = [];
    const pikuls: Pikul[] = [];
    const beads: Bead[] = [];
    let scored = false;
    let thrown = false;
    let hit = false;
    let petalled = false;
    let lastSlosh = -1;
    const sides = { L: false, R: false };
    const sideWet: { t: number; side: number }[] = [];
    let last = performance.now();
    let raf = 0;

    function addBead(x: number, y: number, r: number, delay = 0) {
      // big ones are splats: a few overlapping blobs; small ones are round beads
      const blobs = r > 12 ? Array.from({ length: 5 + Math.floor(Math.random() * 3) }, () => ({ dx: rand(-r * 0.7, r * 0.7), dy: rand(-r * 0.6, r * 0.6), r: r * rand(0.35, 0.7) })) : [{ dx: 0, dy: 0, r }];
      beads.push({ x, y, r, vy: 0, age: -delay, slide: r > 5 && Math.random() < 0.55 ? rand(0.35, 0.8) : 99, trail: 0, blobs });
    }

    /* ---------- drawing ---------- */

    function ellipse(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot = 0) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      c.fill();
    }

    function sky(c: CanvasRenderingContext2D, t: number) {
      const g = c.createLinearGradient(0, 0, 0, bottom);
      g.addColorStop(0, "#1f6fd6");
      g.addColorStop(0.5, "#5aa9f5");
      g.addColorStop(1, "#bfe2ff");
      c.fillStyle = g;
      c.fillRect(0, 0, W, bottom);
      const sun = { x: 62, y: top + 36 };
      c.save();
      c.globalCompositeOperation = "lighter";
      c.translate(sun.x, sun.y);
      c.rotate(t * 0.15);
      for (let i = 0; i < 12; i++) {
        c.rotate(Math.PI / 6);
        const rg = c.createLinearGradient(0, 0, 230, 0);
        rg.addColorStop(0, "rgba(255, 250, 220, 0.22)");
        rg.addColorStop(1, "rgba(255, 250, 220, 0)");
        c.fillStyle = rg;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(230, -16);
        c.lineTo(230, 16);
        c.closePath();
        c.fill();
      }
      c.restore();
      const glow = c.createRadialGradient(sun.x, sun.y, 0, sun.x, sun.y, 90);
      glow.addColorStop(0, "rgba(255, 255, 240, 1)");
      glow.addColorStop(0.22, "rgba(255, 246, 200, 0.95)");
      glow.addColorStop(0.5, "rgba(255, 236, 170, 0.3)");
      glow.addColorStop(1, "rgba(255, 236, 170, 0)");
      c.fillStyle = glow;
      c.fillRect(0, 0, W, bottom);
    }

    function cloud(c: CanvasRenderingContext2D, x: number, y: number, w: number) {
      const g = c.createLinearGradient(0, y - 22, 0, y + 14);
      g.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      g.addColorStop(1, "rgba(220, 236, 255, 0.75)");
      c.fillStyle = g;
      for (const [fx, oy, fw, h] of [
        [0, 2, 0.24, 10],
        [0.22, -7, 0.22, 15],
        [0.46, -11, 0.25, 18],
        [0.7, -4, 0.2, 13],
        [0.88, 3, 0.16, 9],
        [0.46, 5, 0.5, 9],
      ]) {
        ellipse(c, x + fx * w, y + oy, fw * w, h);
      }
    }

    // a distant golden chedi in the haze, and the shining water at the bottom of the band
    function ground(c: CanvasRenderingContext2D, t: number) {
      const cx = 92;
      const base = bottom - 40;
      c.fillStyle = "rgba(255, 226, 150, 0.45)";
      c.beginPath();
      c.moveTo(cx - 34, base);
      c.quadraticCurveTo(cx - 30, base - 40, cx - 12, base - 52);
      c.quadraticCurveTo(cx - 6, base - 80, cx - 1.5, base - 120);
      c.lineTo(cx + 1.5, base - 120);
      c.quadraticCurveTo(cx + 6, base - 80, cx + 12, base - 52);
      c.quadraticCurveTo(cx + 30, base - 40, cx + 34, base);
      c.closePath();
      c.fill();
      c.fillStyle = "rgba(120, 190, 140, 0.35)";
      for (let x = -10; x < W + 10; x += 26) ellipse(c, x, base + 2 + Math.sin(x) * 3, 20, 12 + (x % 3) * 3);
      const g = c.createLinearGradient(0, bottom - 46, 0, bottom);
      g.addColorStop(0, "#7cc6ff");
      g.addColorStop(1, "#2b7fd8");
      c.fillStyle = g;
      c.fillRect(0, bottom - 46, W, 46);
      c.save();
      c.globalCompositeOperation = "lighter";
      for (const gl of glints) {
        const a = Math.max(0, Math.sin(t * gl.speed + gl.phase)) ** 3;
        if (a < 0.05) continue;
        c.globalAlpha = a;
        c.drawImage(sprite, gl.x - 5, gl.y - 5, 10, 10);
      }
      c.restore();
    }

    function bunting(c: CanvasRenderingContext2D, t: number) {
      const y0 = top + 8;
      const sag = 26;
      const at = (k: number) => ({ x: -10 + k * (W + 20), y: y0 + sag * 4 * k * (1 - k) });
      c.strokeStyle = "rgba(255, 255, 255, 0.85)";
      c.lineWidth = 1;
      c.beginPath();
      for (let k = 0; k <= 1.001; k += 0.05) {
        const p = at(k);
        if (k === 0) c.moveTo(p.x, p.y);
        else c.lineTo(p.x, p.y);
      }
      c.stroke();
      for (const fl of flags) {
        const p = at(fl.t);
        const sw = Math.sin(t * 4 + fl.phase) * 3;
        c.fillStyle = fl.color;
        c.beginPath();
        c.moveTo(p.x - 9, p.y);
        c.lineTo(p.x + 9, p.y);
        c.lineTo(p.x + sw, p.y + 18);
        c.closePath();
        c.fill();
      }
    }

    // glossy water letters with a deep blue edge outside a white one, so they stand out against the bright sky
    function word(c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, scale: number, alpha: number, px: number) {
      if (!wc || alpha <= 0) return;
      const bw = size * 2.6;
      const bh = size * 1.6;
      const cw = Math.round(bw * px);
      const ch = Math.round(bh * px);
      if (wordCv.width !== cw || wordCv.height !== ch) {
        wordCv.width = cw;
        wordCv.height = ch;
      }
      wc.setTransform(1, 0, 0, 1, 0, 0);
      wc.clearRect(0, 0, cw, ch);
      wc.setTransform(px, 0, 0, px, 0, 0);
      wc.font = `700 ${size}px ${font}`;
      wc.textAlign = "center";
      wc.textBaseline = "middle";
      wc.lineJoin = "round";
      wc.lineWidth = size * 0.26;
      wc.strokeStyle = "#0b3b8c";
      wc.strokeText(text, bw / 2, bh / 2);
      wc.lineWidth = size * 0.13;
      wc.strokeStyle = "#ffffff";
      wc.strokeText(text, bw / 2, bh / 2);
      const g = wc.createLinearGradient(0, bh / 2 - size / 2, 0, bh / 2 + size / 2);
      g.addColorStop(0, "#9ad8ff");
      g.addColorStop(0.5, "#2a8cf0");
      g.addColorStop(1, "#0b4fb3");
      wc.fillStyle = g;
      wc.fillText(text, bw / 2, bh / 2);
      wc.globalCompositeOperation = "source-atop";
      const sh = wc.createLinearGradient(0, bh / 2 - size / 2, 0, bh / 2);
      sh.addColorStop(0, "rgba(255, 255, 255, 0.75)");
      sh.addColorStop(1, "rgba(255, 255, 255, 0)");
      wc.fillStyle = sh;
      wc.fillRect(0, bh / 2 - size / 2, bw, size * 0.42);
      wc.globalCompositeOperation = "source-over";
      c.save();
      c.globalAlpha = alpha;
      c.translate(x, y);
      c.scale(scale, scale);
      c.shadowColor = "rgba(10, 60, 140, 0.45)";
      c.shadowBlur = 8 * px;
      c.shadowOffsetY = 3 * px;
      c.drawImage(wordCv, -bw / 2, -bh / 2, bw, bh);
      c.restore();
    }

    function petal(c: CanvasRenderingContext2D, p: Petal) {
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      c.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.flip)));
      const s = p.size;
      const g = c.createRadialGradient(-s * 0.6, 0, 0, 0, 0, s * 1.1);
      if (p.pink) {
        g.addColorStop(0, "#ffd0e2");
        g.addColorStop(1, "#ff4f8b");
      } else {
        g.addColorStop(0, "#ffd34d");
        g.addColorStop(0.45, "#fff6dc");
        g.addColorStop(1, "#ffffff");
      }
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(-s, 0);
      c.bezierCurveTo(-s * 0.4, -s * 0.75, s * 0.7, -s * 0.6, s, 0);
      c.bezierCurveTo(s * 0.7, s * 0.6, -s * 0.4, s * 0.75, -s, 0);
      c.fill();
      c.restore();
    }

    // a pikul flower: eight narrow cream petals round a small honey-coloured middle, turning as it flies
    function pikul(c: CanvasRenderingContext2D, p: Pikul) {
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      c.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(p.tilt)));
      const s = p.size;
      c.fillStyle = "#f7efcf";
      c.strokeStyle = "rgba(170, 130, 60, 0.55)";
      c.lineWidth = 0.5;
      for (let i = 0; i < 8; i++) {
        c.rotate(Math.PI / 4);
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(s * 0.28, -s * 0.45, 0, -s);
        c.quadraticCurveTo(-s * 0.28, -s * 0.45, 0, 0);
        c.fill();
        c.stroke();
      }
      c.fillStyle = "#c99a4e";
      c.beginPath();
      c.arc(0, 0, s * 0.22, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // water on the glass, made to show up on a bright sky: a faint blue body, a dark lower edge where it bends the
    // light, a bright rim and a white highlight; big ones are splats of several blobs
    function bead(c: CanvasRenderingContext2D, b: Bead, a: number) {
      if (a <= 0) return;
      // tiny mist drops: just a tinted dot with a glint, which is all the eye sees at that size
      if (b.r < 2.4) {
        c.globalAlpha = a;
        c.fillStyle = "rgba(40, 110, 200, 0.45)";
        c.beginPath();
        c.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "rgba(255, 255, 255, 0.9)";
        c.fillRect(b.x - b.r * 0.5, b.y - b.r * 0.55, Math.max(0.6, b.r * 0.5), Math.max(0.6, b.r * 0.5));
        c.globalAlpha = 1;
        return;
      }
      c.save();
      c.globalAlpha = a;
      if (b.trail > 2) {
        const tg = c.createLinearGradient(0, b.y - b.trail, 0, b.y);
        tg.addColorStop(0, "rgba(200, 230, 255, 0)");
        tg.addColorStop(1, "rgba(200, 230, 255, 0.45)");
        c.fillStyle = tg;
        c.fillRect(b.x - b.r * 0.3, b.y - b.trail, b.r * 0.6, b.trail);
        c.fillStyle = "rgba(20, 70, 140, 0.18)";
        c.fillRect(b.x + b.r * 0.2, b.y - b.trail, b.r * 0.12, b.trail);
      }
      // a soft shadow the drop casts, so it reads as sitting on the glass
      c.fillStyle = "rgba(10, 40, 90, 0.12)";
      c.beginPath();
      for (const o of b.blobs) {
        c.moveTo(b.x + o.dx + 1.5 + o.r, b.y + o.dy + 2);
        c.arc(b.x + o.dx + 1.5, b.y + o.dy + 2, o.r, 0, Math.PI * 2);
      }
      c.fill();
      // the body
      const g = c.createRadialGradient(b.x - b.r * 0.2, b.y - b.r * 0.25, b.r * 0.1, b.x, b.y, b.r * 1.15);
      g.addColorStop(0, "rgba(255, 255, 255, 0.35)");
      g.addColorStop(0.55, "rgba(170, 215, 255, 0.3)");
      g.addColorStop(1, "rgba(40, 110, 200, 0.5)");
      c.fillStyle = g;
      c.beginPath();
      for (const o of b.blobs) {
        c.moveTo(b.x + o.dx + o.r, b.y + o.dy);
        c.arc(b.x + o.dx, b.y + o.dy, o.r, 0, Math.PI * 2);
      }
      c.fill();
      c.strokeStyle = "rgba(15, 70, 150, 0.35)";
      c.lineWidth = 1;
      c.stroke();
      // the dark crescent at the bottom and a bright caustic under it
      for (const o of b.blobs) {
        const x = b.x + o.dx;
        const y = b.y + o.dy;
        c.strokeStyle = "rgba(10, 50, 120, 0.4)";
        c.lineWidth = Math.max(1, o.r * 0.22);
        c.beginPath();
        c.arc(x, y, o.r * 0.82, 0.15 * Math.PI, 0.85 * Math.PI);
        c.stroke();
        c.fillStyle = "rgba(255, 255, 255, 0.95)";
        c.beginPath();
        c.ellipse(x - o.r * 0.38, y - o.r * 0.42, o.r * 0.24, o.r * 0.15, -0.6, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "rgba(255, 255, 255, 0.45)";
        c.beginPath();
        c.arc(x + o.r * 0.3, y + o.r * 0.45, o.r * 0.12, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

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

    function resetBowl() {
      const el = bowlRef?.current;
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
      const px = backCv!.width / W;
      const b = bc!;
      const f = fc!;

      if (t >= T.end) {
        for (const [cv, c] of [[backCv!, b], [frontCv!, f]] as const) {
          c.setTransform(1, 0, 0, 1, 0, 0);
          c.clearRect(0, 0, cv.width, cv.height);
        }
        resetBowl();
        return;
      }

      if (!scored) {
        scored = true;
        splashScore(T, Math.max(0, t));
      }

      // ---- the bowl: sways, winds up, lunges at us to throw, settles back ----
      let deg = 0;
      let lift = 0;
      let grow = 1;
      if (t >= T.sway && t < T.windup) {
        const k = (t - T.sway) / (T.windup - T.sway);
        deg = Math.sin(k * Math.PI * 4) * 9 * Math.sin(k * Math.PI);
      } else if (t >= T.windup && t < T.throw) {
        const k = smooth((t - T.windup) / (T.throw - T.windup));
        deg = -10 * k;
        grow = 1 - 0.06 * k;
        lift = 4 * k;
      } else if (t >= T.throw && t < T.settle) {
        const k = (t - T.throw) / 0.18;
        deg = -10 + 22 * back(k);
        grow = 0.94 + 0.24 * back(k);
        lift = 4 - 16 * back(k);
      } else if (t >= T.settle) {
        const k = back((t - T.settle) / 0.45);
        deg = 12 * (1 - k);
        grow = 1.18 - 0.18 * k;
        lift = -12 * (1 - k);
      }
      const el = bowlRef?.current;
      const m = smooth((t - T.glow) / 0.5);
      const glow = t < T.pickFade ? Math.min(1.2, (t >= T.glow ? 0.3 : 0) + (t >= T.sway ? 0.25 : 0) + (t >= T.throw && t < T.hit + 0.3 ? 0.5 : 0)) : 0;
      if (el) {
        // translate in % of the picture's own height, so it works at any size the phone is drawn at
        el.style.translate = `0% ${(DROP * m + lift / box.h) * 100}%`;
        el.style.scale = `${(1 - (1 - SMALL) * m) * grow}`;
        el.style.rotate = `${deg}deg`;
        el.style.filter = glow > 0 ? `drop-shadow(0 0 ${6 + 16 * glow}px rgba(150, 220, 255, ${Math.min(0.95, 0.45 + 0.4 * glow)})) brightness(${1 + 0.12 * glow})` : "";
      }
      const rim = { x: settled.x + Math.sin((deg * Math.PI) / 180) * -rimY, y: settled.y + lift + rimY * grow };

      // water sloshing over the rim at the end of each sway
      if (t >= T.sway && t < T.windup) {
        const swing = Math.floor(((t - T.sway) / (T.windup - T.sway)) * 4);
        if (swing !== lastSlosh) {
          lastSlosh = swing;
          const side = swing % 2 ? 1 : -1;
          for (let n = 0; n < 10; n++) drops.push({ x: rim.x + side * box.w * 0.3 * SMALL + rand(-8, 8), y: rim.y, vx: side * rand(30, 120), vy: rand(-230, -110), age: 0, life: rand(0.5, 0.9), size: rand(1.5, 3) });
        }
      }

      // water thrown in from the side of the screen by someone we can't see: a spray of drops arcing in from the
      // edge, and drops landing on the glass on that side
      for (const [key, at, side] of [["L", T.sideL, -1], ["R", T.sideR, 1]] as const) {
        if (t >= at && !sides[key]) {
          sides[key] = true;
          sideWet.push({ t, side });
          const edge = side < 0 ? -12 : W + 12;
          const y0 = rand(top + 110, bottom - 90);
          for (let n = 0; n < 110; n++) {
            const v = rand(320, 760);
            const a = rand(-0.75, 0.05);
            drops.push({ x: edge, y: y0 + rand(-26, 26), vx: -side * Math.cos(a) * v, vy: Math.sin(a) * v, age: -rand(0, 0.1), life: rand(0.5, 0.9), size: rand(1.4, 4.4) });
          }
          // PK: pikul flowers come in with the water, flying off in random directions
          for (let n = 0; n < 16; n++) {
            const a = rand(-1.25, 1.1);
            const v = rand(90, 330);
            pikuls.push({ x: edge, y: y0 + rand(-40, 40), vx: -side * Math.cos(a) * v, vy: Math.sin(a) * v, rot: rand(0, 7), spin: rand(-7, 7), tilt: rand(0, 7), tiltSpeed: rand(2, 5), size: rand(4.5, 7.5), age: -rand(0, 0.12), life: rand(1.8, 2.8) });
          }
          for (let n = 0; n < 55; n++) {
            const x = side < 0 ? rand(4, 210) * Math.random() ** 0.5 : W - rand(4, 210) * Math.random() ** 0.5;
            const r = n < 30 ? rand(0.8, 3) : n < 47 ? rand(3, 9) : rand(10, 20);
            addBead(x, rand(top + 10, bottom - 40), r, rand(0.05, 0.3));
          }
        }
      }

      // the throw: drops fly out of the bowl straight at us, growing as they come, and land on the glass
      if (t >= T.throw + 0.04 && !thrown) {
        thrown = true;
        for (let n = 0; n < 170; n++) {
          const a = rand(-Math.PI * 0.95, -Math.PI * 0.05) + rand(-0.4, 0.4);
          const v = rand(120, 620);
          flies.push({ x: rim.x + rand(-40, 40), y: rim.y + rand(-12, 8), vx: Math.cos(a) * v * 1.25, vy: Math.sin(a) * v * 0.75, age: -rand(0, 0.08), life: rand(0.18, 0.3), size: rand(1.5, 4.5) });
        }
      }
      // the moment it hits: a wash of water and lots more drops and splats all over the band
      if (t >= T.hit && !hit) {
        hit = true;
        // PK: drops of all different sizes - a fine mist of tiny ones, many small, some medium, a few big, and splats
        const sizes: [number, number, number][] = [
          [150, 0.8, 2.4],
          [70, 2.4, 6],
          [30, 6, 11],
          [12, 11, 16],
          [6, 18, 30],
        ];
        for (const [count, min, max] of sizes) {
          for (let n = 0; n < count; n++) addBead(rand(6, W - 6), rand(top + 6, bottom - 30), min + (max - min) * Math.random() ** 1.6, rand(0, 0.12));
        }
      }
      if (t >= T.rainbow && !petalled) {
        petalled = true;
        for (let n = 0; n < 34; n++) petals.push({ x: rand(-20, W + 20), y: top - rand(10, 120), vx: rand(-20, 30), vy: rand(30, 70), rot: rand(0, 7), spin: rand(-2.5, 2.5), flip: rand(0, 7), flipSpeed: rand(3, 6), size: rand(5, 9), pink: Math.random() < 0.45, age: 0, life: rand(2.2, 3) });
      }

      /* ---------- back canvas: the day ---------- */
      b.setTransform(1, 0, 0, 1, 0, 0);
      b.clearRect(0, 0, backCv!.width, backCv!.height);
      b.setTransform(px, 0, 0, px, 0, 0);
      const day = smooth((t - T.day) / 0.45) * (1 - smooth((t - T.finale) / 0.5));
      if (day > 0) {
        b.save();
        b.globalAlpha = day * SKY;
        sky(b, t);
        b.globalAlpha = day * Math.min(1, SKY + 0.25);
        for (const cl of clouds) cloud(b, cl.x + (t - T.day) * cl.drift, cl.y, cl.w);
        b.globalAlpha = day;
        const rk = smooth((t - T.rainbow) / 0.6);
        if (rk > 0) {
          const a0 = Math.PI * 1.08;
          const a1 = a0 + Math.PI * 0.84 * rk;
          b.lineCap = "round";
          RAINBOW.forEach((col, i) => {
            b.globalAlpha = day * 0.5 * (0.85 + 0.15 * Math.sin(t * 3 + i));
            b.strokeStyle = col;
            b.lineWidth = 7;
            b.beginPath();
            b.arc(rainbow.x, rainbow.y, rainbow.r - i * 6.5, a0, a1);
            b.stroke();
          });
          b.globalAlpha = day;
        }
        bunting(b, t);
        b.globalAlpha = day * SKY;
        ground(b, t);
        b.globalAlpha = day;
        const g = b.createRadialGradient(settled.x, settled.y, 10, settled.x, settled.y, 110 + 40 * glow);
        g.addColorStop(0, `rgba(210, 245, 255, ${0.25 + 0.25 * glow})`);
        g.addColorStop(1, "rgba(210, 245, 255, 0)");
        b.fillStyle = g;
        b.fillRect(0, 0, W, bottom);
        b.restore();
        band(b);
      }

      /* ---------- front canvas: the word, the flying water, petals, water on the glass ---------- */
      f.setTransform(1, 0, 0, 1, 0, 0);
      f.clearRect(0, 0, frontCv!.width, frontCv!.height);
      f.setTransform(px, 0, 0, px, 0, 0);

      const sk = t - T.throw;
      if (sk >= 0 && sk < 0.75) {
        const scale = sk < 0.18 ? 0.5 + 0.7 * back(sk / 0.18) : 1.2 + 0.1 * (sk - 0.18);
        word(f, "สาด!", wordAt.x + 6, wordAt.y, 62, scale, 1 - smooth((sk - 0.5) / 0.25), px);
      }

      f.save();
      f.globalCompositeOperation = "lighter";
      // water slopping over the rim
      for (let n = drops.length - 1; n >= 0; n--) {
        const d = drops[n];
        d.age += dt;
        if (d.age < 0) continue;
        if (d.age >= d.life) {
          drops.splice(n, 1);
          continue;
        }
        d.vy += 900 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        const a = 1 - smooth((d.age / d.life - 0.7) / 0.3);
        f.globalAlpha = a * 0.9;
        const s = d.size * 4.2;
        f.drawImage(sprite, d.x - s / 2, d.y - s / 2, s, s);
      }
      // drops coming at us: they grow fast, and land as beads
      for (let n = flies.length - 1; n >= 0; n--) {
        const d = flies[n];
        d.age += dt;
        if (d.age < 0) continue;
        if (d.age >= d.life) {
          flies.splice(n, 1);
          if (d.y > top - 10 && d.y < bottom) addBead(d.x, d.y, d.size * rand(0.6, 4) ** 1.2);
          continue;
        }
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        const k = d.age / d.life;
        const s = d.size * (2 + 9 * k * k);
        f.globalAlpha = 0.95;
        f.drawImage(sprite, d.x - s / 2, d.y - s / 2, s, s);
      }
      f.restore();

      // pikul flowers from the side splashes: thrown in, slowing, spinning, drifting down
      for (let n = pikuls.length - 1; n >= 0; n--) {
        const p = pikuls[n];
        p.age += dt;
        if (p.age < 0) continue;
        if (p.age >= p.life) {
          pikuls.splice(n, 1);
          continue;
        }
        p.vx *= 1 - 1.8 * dt;
        p.vy = p.vy * (1 - 1.8 * dt) + 70 * dt;
        p.x += (p.vx + Math.sin(p.age * 3 + p.tilt) * 10) * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        p.spin *= 1 - 0.6 * dt;
        p.tilt += p.tiltSpeed * dt;
        f.globalAlpha = Math.min(1, (1 - p.age / p.life) * 2.5);
        pikul(f, p);
      }
      f.globalAlpha = 1;

      // petals floating down
      for (let n = petals.length - 1; n >= 0; n--) {
        const p = petals[n];
        p.age += dt;
        if (p.age >= p.life) {
          petals.splice(n, 1);
          continue;
        }
        p.x += (p.vx + Math.sin(p.age * 2 + p.flip) * 18) * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        p.flip += p.flipSpeed * dt;
        f.globalAlpha = Math.min(1, (1 - p.age / p.life) * 2.5);
        petal(f, p);
      }
      f.globalAlpha = 1;

      // a wet patch on the side the water came from
      for (const sw of sideWet) {
        const k = t - sw.t;
        const a = Math.min(1, k / 0.06) * (1 - smooth((k - 0.1) / 0.7));
        if (a <= 0) continue;
        const x0 = sw.side < 0 ? 0 : W;
        const g = f.createLinearGradient(x0, 0, x0 - sw.side * 240, 0);
        g.addColorStop(0, "rgba(220, 242, 255, 0.5)");
        g.addColorStop(1, "rgba(220, 242, 255, 0)");
        f.globalAlpha = a;
        f.fillStyle = g;
        f.fillRect(0, 0, W, bottom);
        f.globalAlpha = 1;
      }

      // the wet haze on the glass right after the hit
      const wet = t >= T.hit ? Math.min(1, (t - T.hit) / 0.06) * (1 - smooth((t - T.hit - 0.1) / 0.9)) : 0;
      if (wet > 0) {
        f.globalAlpha = wet * 0.4;
        const g = f.createLinearGradient(0, top, 0, bottom);
        g.addColorStop(0, "#e6f6ff");
        g.addColorStop(1, "#b8e0ff");
        f.fillStyle = g;
        f.fillRect(0, 0, W, bottom);
        f.globalAlpha = 1;
      }

      // the water on the glass: sits, some drops run down, then it all fades away
      const dry = 1 - smooth((t - T.dry) / (T.pickFade + 0.3 - T.dry));
      for (let n = beads.length - 1; n >= 0; n--) {
        const d = beads[n];
        d.age += dt;
        if (d.age < 0) continue;
        if (d.age > d.slide) {
          d.vy += 120 * dt;
          d.y += d.vy * dt;
          d.trail = Math.min(90, d.trail + d.vy * dt);
        }
        const pop = Math.min(1, d.age / 0.05);
        bead(f, d, pop * dry);
      }

      band(f);
      raf = requestAnimationFrame(frame);
    }

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      resetBowl();
    };
  }, [dy, startedAt, bowlRef]);

  // The day sits between the dim layer and the bowl (z-index 3); the water, petals and drops sit over it (z-index 4)
  const layer = { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" } as const;
  return (
    <>
      <canvas ref={backRef} style={{ ...layer, zIndex: 3 }} aria-hidden />
      <canvas ref={frontRef} style={{ ...layer, zIndex: 4 }} aria-hidden />
    </>
  );
}
