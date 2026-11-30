"use client";

import { useEffect, useRef } from "react";
import type { ShowProps } from "./firecrackers";
import { countdownScore } from "./pick-sound";

// "Countdown to midnight" show for the New Year pick game (PK, 24-11-2026, chosen from three ideas):
//   1. the picked gift box (the same art as the nine) has grown to the middle (pick-game.tsx); it glows, shrinks a
//      little and settles in front of a night city skyline with lit windows
//   2. a gold clock ring appears above it and counts down 3 - 2 - 1, a tick lighting up as the hand goes round;
//      the box jolts on every number and glows brighter
//   3. at zero the box (shut until now: pick-game shows newyear-closed, then newyear-pick) pops open, a beam of light
//      shoots up out of it and bursts into a firework where the clock was;
//      more rockets climb from behind the skyline and burst (peony, ring, willow), lighting up the sky and the box
//   4. a big gold finale shell with crackling glitter and confetti, then the prize screen comes up.
// Like the Christmas show, everything stays in the band at the top of the screen that the live system allows
// (BAND px under the status bar shift, with a soft bottom edge). The music is one piece in F major that keeps time
// with all of it and leads into the prize tune (countdownScore in pick-sound.ts).

const W = 430;
const H = 932;

// When each firework bursts (s from the tap), where (x, and y below the top of the band) and what kind
export type Shell = { at: number; x: number; y: number; kind: "chrys" | "peony" | "ring" | "willow" | "finale"; from: number; flight: number };
const SHELLS: Shell[] = [
  { at: 3.58, x: 215, y: 78, kind: "chrys", from: 0, flight: 0.28 }, // the beam out of the box
  { at: 3.78, x: 95, y: 118, kind: "peony", from: 80, flight: 0.33 },
  { at: 3.95, x: 336, y: 96, kind: "ring", from: 350, flight: 0.33 },
  { at: 4.12, x: 148, y: 62, kind: "willow", from: 140, flight: 0.35 },
  { at: 4.28, x: 292, y: 72, kind: "peony", from: 300, flight: 0.33 },
  { at: 4.6, x: 215, y: 112, kind: "finale", from: 215, flight: 0.36 },
];

// Seconds from the tap. pick-game.tsx uses pickFade (the box goes in the finale's flash) and prize.
export const COUNTDOWN_TIMES = {
  glow: 0.8,
  night: 0.8,
  clock: 1.15,
  counts: [1.35, 2.0, 2.65],
  zero: 3.3,
  open: 3.3, // the closed box (newyear-closed) becomes the opened one (newyear-pick) here
  shells: SHELLS,
  finale: 4.6,
  pickFade: 4.65,
  prize: 4.9,
  end: 6.6,
};
const T = COUNTDOWN_TIMES;

// The frame 2 gift box (before the layout shift); while the show runs it shrinks a little and sits low in the band
export const GIFT_BOX = { x: 67, y: 121, w: 294.67, h: 296 };
const DROP = -0.097; // of its own height (up a touch)
const SMALL = 0.7;
const OPENING = { fx: 0.47, fy: 0.52 }; // where the light comes out of the box, as fractions of it
const BAND = 350;
const FADE = 80;
const CLOCK = { y: 78, r: 54 }; // below the top of the band

const clamp = (k: number) => Math.min(1, Math.max(0, k));
const smooth = (k: number) => {
  const x = clamp(k);
  return x * x * (3 - 2 * x);
};
// overshoots a little, for things that pop in
const back = (k: number) => {
  const x = clamp(k) - 1;
  return 1 + 2.4 * x * x * x + 1.4 * x * x;
};
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const any = <V,>(list: V[]) => list[Math.floor(Math.random() * list.length)];

const GOLD = ["#fff2c0", "#ffd666", "#ffc23d", "#ffe9a3"];
const SILVER = ["#ffffff", "#e8eefc", "#cfd9f2"];
const BLUE = ["#7fb2ff", "#4d8bff", "#a9c9ff"];
const ROSE = ["#ff9ec4", "#ff7aa8", "#ffc2d8"];

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  drag: number;
  grav: number;
  age: number;
  life: number;
  size: number;
  color: string;
  late?: string; // the colour it turns to in the second half of its life
  trail: number; // how many past positions to draw a tail through
  hist: number[];
  strobe: boolean;
  crackle?: boolean;
};
type Rocket = { x0: number; y0: number; x1: number; y1: number; t0: number; dur: number; shell: Shell; done: boolean };
type Paper = { x: number; y: number; vx: number; vy: number; rot: number; spin: number; flip: number; flipSpeed: number; w: number; h: number; color: string; age: number; life: number };

export function CountdownShow({ dy, startedAt, pick: giftRef }: ShowProps) {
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
    // the page's Kanit (set on the sale page as a CSS variable), for the countdown numbers
    const font = getComputedStyle(frontCv).getPropertyValue("--mg-font").trim() || "sans-serif";

    // ---- where things are ----
    const top = dy;
    const bottom = dy + BAND;
    const box = { ...GIFT_BOX, y: GIFT_BOX.y + dy };
    const settled = { x: box.x + box.w / 2, y: box.y + box.h / 2 + DROP * box.h };
    const mouth = { x: settled.x + (OPENING.fx - 0.5) * box.w * SMALL, y: settled.y + (OPENING.fy - 0.5) * box.h * SMALL };
    const clock = { x: 215, y: top + CLOCK.y, r: CLOCK.r };

    // ---- the night city: stars, a warm haze on the horizon, buildings with lit windows ----
    const stars = Array.from({ length: 45 }, () => ({ x: rand(0, W), y: rand(top * 0.5, bottom - 120), r: rand(0.5, 1.3), phase: rand(0, 7), speed: rand(1.5, 4) }));
    type Building = { x: number; w: number; h: number; spire: number; windows: { x: number; y: number; on: number }[] };
    const city: Building[] = [];
    for (let x = -6; x < W + 6; ) {
      const w = rand(18, 40);
      const tall = Math.random() < 0.18;
      const h = tall ? rand(70, 98) : rand(26, 62);
      const windows: Building["windows"] = [];
      for (let wy = 8; wy < h - 6; wy += 7) for (let wx = 4; wx < w - 4; wx += 6) if (Math.random() < 0.32) windows.push({ x: wx, y: wy, on: rand(0, 7) });
      city.push({ x, w, h, spire: tall && Math.random() < 0.6 ? rand(10, 22) : 0, windows });
      x += w + rand(-2, 3);
    }

    // a soft round glow, drawn once and stamped for every spark
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const sc = sprite.getContext("2d");
    if (sc) {
      const g = sc.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(255, 255, 255, 1)");
      g.addColorStop(0.2, "rgba(255, 255, 255, 0.85)");
      g.addColorStop(0.5, "rgba(255, 255, 255, 0.25)");
      g.addColorStop(1, "rgba(255, 255, 255, 0)");
      sc.fillStyle = g;
      sc.fillRect(0, 0, 64, 64);
    }
    // the countdown number is drawn here first, so the shine can sweep across just the digit
    const digitCv = document.createElement("canvas");
    const dc = digitCv.getContext("2d");

    const sparks: Spark[] = [];
    const rockets: Rocket[] = SHELLS.map((s) => {
      const fromBox = s.from === 0;
      return { x0: fromBox ? mouth.x : s.from, y0: fromBox ? mouth.y : bottom - 40, x1: s.x, y1: top + s.y, t0: s.at - s.flight, dur: s.flight, shell: s, done: false };
    });
    const papers: Paper[] = [];
    const flashes: { x: number; y: number; t: number; color: string; strength: number }[] = [];
    let scored = false;
    let ringBurst = false;
    let last = performance.now();
    let raf = 0;

    /* ---------- fireworks ---------- */

    function shellBurst(s: Shell, t: number) {
      const x = s.x;
      const y = top + s.y;
      type Opts = { colors: string[]; late?: string[]; drag?: number; grav?: number; life?: number; size?: number; trail?: number; strobe?: boolean; crackle?: boolean };
      const add = (n: number, speed: number, opts: Opts) => {
        for (let i = 0; i < n; i++) {
          // a point on a sphere seen from the front, so the burst looks round and deep rather than flat
          const a = rand(0, Math.PI * 2);
          const z = rand(-1, 1);
          const r = Math.sqrt(1 - z * z) * speed * rand(0.92, 1.05);
          sparks.push({
            x,
            y,
            vx: Math.cos(a) * r,
            vy: Math.sin(a) * r,
            drag: opts.drag ?? 2.3,
            grav: opts.grav ?? 55,
            age: 0,
            life: rand(0.9, 1.25) * (opts.life ?? 1.2),
            size: opts.size ?? rand(1.2, 2),
            color: any(opts.colors),
            late: opts.late ? any(opts.late) : undefined,
            trail: opts.trail ?? 5,
            hist: [],
            strobe: opts.strobe ?? false,
            crackle: opts.crackle,
          });
        }
      };
      if (s.kind === "chrys") {
        add(120, 150, { colors: GOLD, trail: 7, strobe: true });
        flashes.push({ x, y, t, color: "255, 214, 120", strength: 0.5 });
      } else if (s.kind === "peony") {
        const blue = s.x < 215;
        add(95, 135, { colors: blue ? BLUE : ROSE, late: SILVER, trail: 2, size: rand(1.6, 2.2) });
        flashes.push({ x, y, t, color: blue ? "140, 180, 255" : "255, 160, 200", strength: 0.38 });
      } else if (s.kind === "ring") {
        // a flat ring, tipped towards us
        const tilt = rand(-0.5, 0.5);
        for (let i = 0; i < 64; i++) {
          const a = (i / 64) * Math.PI * 2;
          const rx = Math.cos(a) * 125;
          const ry = Math.sin(a) * 125 * 0.42;
          sparks.push({ x, y, vx: rx * Math.cos(tilt) - ry * Math.sin(tilt), vy: rx * Math.sin(tilt) + ry * Math.cos(tilt), drag: 2.2, grav: 45, age: 0, life: rand(1, 1.2), size: 1.7, color: any(SILVER), trail: 3, hist: [], strobe: false });
        }
        add(24, 50, { colors: GOLD, trail: 2, life: 0.8 });
        flashes.push({ x, y, t, color: "230, 236, 255", strength: 0.35 });
      } else if (s.kind === "willow") {
        add(90, 115, { colors: ["#ffd27a", "#f5b94e", "#ffe2a0"], drag: 1.4, grav: 42, life: 2, trail: 14, size: 1.3 });
        flashes.push({ x, y, t, color: "255, 200, 110", strength: 0.32 });
      } else {
        add(190, 190, { colors: GOLD, trail: 8, strobe: true, life: 1.5, crackle: true });
        add(70, 95, { colors: SILVER, trail: 3, life: 1.1 });
        flashes.push({ x, y, t, color: "255, 236, 190", strength: 0.9 });
        // confetti and stars of paper
        for (let i = 0; i < 70; i++) {
          const a = rand(-Math.PI, 0);
          const v = rand(80, 260);
          papers.push({
            x: x + rand(-30, 30),
            y: y + rand(-10, 10),
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            rot: rand(0, 7),
            spin: rand(-5, 5),
            flip: rand(0, 7),
            flipSpeed: rand(6, 12),
            w: rand(3, 5),
            h: rand(6, 10),
            color: any(["#ffd34d", "#f5f7ff", "#4d8bff", "#ff7aa8", "#ffe9a3"]),
            age: 0,
            life: rand(1.8, 2.6),
          });
        }
      }
    }

    /* ---------- drawing ---------- */

    function sky(c: CanvasRenderingContext2D, night: number, t: number) {
      const g = c.createLinearGradient(0, 0, 0, bottom);
      g.addColorStop(0, "#030716");
      g.addColorStop(0.55, "#0a1636");
      g.addColorStop(1, "#1a2453");
      c.globalAlpha = night;
      c.fillStyle = g;
      c.fillRect(0, 0, W, bottom);
      // warm city glow on the horizon
      const haze = c.createLinearGradient(0, bottom - 150, 0, bottom);
      haze.addColorStop(0, "rgba(255, 150, 110, 0)");
      haze.addColorStop(1, "rgba(255, 150, 110, 0.18)");
      c.fillStyle = haze;
      c.fillRect(0, bottom - 150, W, 150);
      c.fillStyle = "#fff6e0";
      for (const s of stars) {
        c.globalAlpha = night * (0.35 + 0.5 * Math.sin(t * s.speed + s.phase) ** 2);
        c.beginPath();
        c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = night;
    }

    function skyline(c: CanvasRenderingContext2D, night: number, t: number, light: { color: string; a: number }[]) {
      const base = bottom - 6;
      c.globalAlpha = night;
      c.fillStyle = "#070b22";
      for (const b of city) {
        c.fillRect(b.x, base - b.h, b.w, b.h + 10);
        if (b.spire) {
          c.beginPath();
          c.moveTo(b.x + b.w / 2 - 2, base - b.h);
          c.lineTo(b.x + b.w / 2, base - b.h - b.spire);
          c.lineTo(b.x + b.w / 2 + 2, base - b.h);
          c.fill();
        }
      }
      // the fireworks light up the tops of the buildings
      for (const l of light) {
        if (l.a <= 0.01) continue;
        c.fillStyle = `rgba(${l.color}, ${0.5 * l.a})`;
        for (const b of city) c.fillRect(b.x, base - b.h, b.w, 1.6);
      }
      // lit windows, a few twinkling
      for (const b of city) {
        for (const w of b.windows) {
          const on = 0.55 + 0.45 * Math.sin(t * 0.8 + w.on);
          c.fillStyle = `rgba(255, 214, 140, ${0.55 * on * night})`;
          c.fillRect(b.x + w.x, base - b.h + w.y, 2.2, 2.8);
        }
      }
    }

    // the clock ring: a faint full circle, twelve ticks, and a gold hand of light sweeping round as it counts down
    function clockRing(c: CanvasRenderingContext2D, t: number, px: number) {
      const show = smooth((t - T.clock) / 0.3) * (1 - smooth((t - T.zero) / 0.08));
      if (show <= 0) return;
      const p = clamp((t - T.counts[0]) / (T.zero - T.counts[0]));
      const since = Math.min(...T.counts.map((ct) => (t >= ct ? t - ct : 9)));
      const pulse = Math.max(0, 1 - since / 0.3);
      const { x, y, r } = clock;
      c.save();
      c.globalAlpha = show;
      // a dark glass disc behind the number
      const disc = c.createRadialGradient(x, y - r * 0.3, r * 0.2, x, y, r * 1.05);
      disc.addColorStop(0, "rgba(30, 44, 96, 0.85)");
      disc.addColorStop(1, "rgba(8, 14, 40, 0.9)");
      c.fillStyle = disc;
      c.beginPath();
      c.arc(x, y, r - 3, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "rgba(255, 220, 140, 0.22)";
      c.lineWidth = 2;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.stroke();
      for (let i = 0; i < 12; i++) {
        const a = -Math.PI / 2 + (i / 12) * Math.PI * 2;
        const lit = i / 12 <= p + 0.001 && t >= T.counts[0];
        c.fillStyle = lit ? "#ffe39a" : "rgba(255, 220, 140, 0.3)";
        c.beginPath();
        c.arc(x + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9), lit ? 2.2 : 1.5, 0, Math.PI * 2);
        c.fill();
      }
      if (t >= T.counts[0]) {
        const a1 = -Math.PI / 2 + p * Math.PI * 2;
        c.strokeStyle = "#ffd666";
        c.lineCap = "round";
        c.lineWidth = 3.5 + 2.5 * pulse;
        c.shadowColor = "rgba(255, 200, 90, 0.9)";
        c.shadowBlur = (8 + 10 * pulse) * px;
        c.beginPath();
        c.arc(x, y, r, -Math.PI / 2, a1);
        c.stroke();
        c.shadowBlur = 0;
        // the bright head of the hand
        c.globalCompositeOperation = "lighter";
        const s = 26 + 10 * pulse;
        c.drawImage(sprite, x + Math.cos(a1) * r - s / 2, y + Math.sin(a1) * r - s / 2, s, s);
        // a ripple of light on every number
        if (pulse > 0) {
          c.strokeStyle = `rgba(255, 220, 140, ${pulse * 0.7})`;
          c.lineWidth = 2;
          c.beginPath();
          c.arc(x, y, r + 6 + (1 - pulse) * 28, 0, Math.PI * 2);
          c.stroke();
        }
      }
      c.restore();
    }

    // the number: gold, popping in big and settling, with a shine sweeping across it, then shrinking away
    function digit(c: CanvasRenderingContext2D, t: number, px: number) {
      if (!dc) return;
      const i = T.counts.findIndex((ct, k) => t >= ct && t < (T.counts[k + 1] ?? T.zero));
      if (i < 0) return;
      const k = (t - T.counts[i]) / ((T.counts[i + 1] ?? T.zero) - T.counts[i]);
      const scale = k < 0.25 ? 1.7 - 0.7 * back(k / 0.25) : k > 0.82 ? 1 - 0.25 * smooth((k - 0.82) / 0.18) : 1;
      const alpha = Math.min(1, k / 0.12) * (1 - smooth((k - 0.85) / 0.15));
      const size = 66;
      const bw = 120;
      const bh = 110;
      const cw = Math.round(bw * px);
      const ch = Math.round(bh * px);
      if (digitCv.width !== cw || digitCv.height !== ch) {
        digitCv.width = cw;
        digitCv.height = ch;
      }
      dc.setTransform(1, 0, 0, 1, 0, 0);
      dc.clearRect(0, 0, cw, ch);
      dc.setTransform(px, 0, 0, px, 0, 0);
      dc.font = `700 ${size}px ${font}`;
      dc.textAlign = "center";
      dc.textBaseline = "middle";
      const label = String(3 - i);
      const g = dc.createLinearGradient(0, bh / 2 - size / 2, 0, bh / 2 + size / 2);
      g.addColorStop(0, "#fff6cf");
      g.addColorStop(0.45, "#ffd45e");
      g.addColorStop(0.55, "#f3b23a");
      g.addColorStop(1, "#b97716");
      dc.fillStyle = g;
      dc.fillText(label, bw / 2, bh / 2 + 4);
      // the shine: a band of light that crosses the digit once
      dc.globalCompositeOperation = "source-atop";
      const sx = -40 + 200 * smooth(k / 0.6);
      const sh = dc.createLinearGradient(sx, 0, sx + 30, bh);
      sh.addColorStop(0, "rgba(255, 255, 255, 0)");
      sh.addColorStop(0.5, "rgba(255, 255, 255, 0.85)");
      sh.addColorStop(1, "rgba(255, 255, 255, 0)");
      dc.fillStyle = sh;
      dc.fillRect(0, 0, bw, bh);
      dc.globalCompositeOperation = "source-over";
      dc.lineWidth = 1.2;
      dc.strokeStyle = "rgba(110, 60, 0, 0.55)";
      dc.strokeText(label, bw / 2, bh / 2 + 4);

      c.save();
      c.globalAlpha = alpha;
      c.translate(clock.x, clock.y);
      c.scale(scale, scale);
      c.shadowColor = "rgba(255, 196, 80, 0.85)";
      c.shadowBlur = 14 * px;
      c.drawImage(digitCv, -bw / 2, -bh / 2, bw, bh);
      c.restore();
    }

    function drawSparks(c: CanvasRenderingContext2D, dt: number, t: number) {
      c.save();
      c.globalCompositeOperation = "lighter";
      c.lineCap = "round";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.age += dt;
        if (s.age >= s.life) {
          sparks.splice(i, 1);
          continue;
        }
        if (s.trail) {
          s.hist.push(s.x, s.y);
          if (s.hist.length > s.trail * 2) s.hist.splice(0, 2);
        }
        s.vx *= 1 - s.drag * dt;
        s.vy = s.vy * (1 - s.drag * dt) + s.grav * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const k = s.age / s.life;
        let a = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
        if (s.strobe && k > 0.55) a *= Math.sin(s.age * 40 + i) > 0 ? 1 : 0.15;
        const color = s.late && k > 0.45 ? s.late : s.color;
        if (s.hist.length >= 4) {
          c.globalAlpha = a * 0.45;
          c.strokeStyle = color;
          c.lineWidth = s.size * 0.9;
          c.beginPath();
          c.moveTo(s.hist[0], s.hist[1]);
          for (let h = 2; h < s.hist.length; h += 2) c.lineTo(s.hist[h], s.hist[h + 1]);
          c.lineTo(s.x, s.y);
          c.stroke();
        }
        c.globalAlpha = a;
        c.fillStyle = color;
        c.beginPath();
        c.arc(s.x, s.y, s.size * 0.75, 0, Math.PI * 2);
        c.fill();
        const g = s.size * 5;
        c.globalAlpha = a * 0.5;
        c.drawImage(sprite, s.x - g / 2, s.y - g / 2, g, g);
        // the finale's glitter crackles near the end
        if (s.crackle && k > 0.6 && Math.random() < 0.05) {
          const p = 7 + Math.random() * 6;
          c.globalAlpha = 1;
          c.drawImage(sprite, s.x - p / 2, s.y - p / 2, p, p);
        }
      }
      // rockets climbing, with a spit of sparks behind them
      for (const r of rockets) {
        if (t < r.t0 || r.done) continue;
        const k = (t - r.t0) / r.dur;
        if (k >= 1) {
          r.done = true;
          shellBurst(r.shell, t);
          continue;
        }
        const e = 1 - (1 - k) ** 2;
        const x = r.x0 + (r.x1 - r.x0) * e + Math.sin(k * 12) * 1.5;
        const y = r.y0 + (r.y1 - r.y0) * e;
        const head = r.shell.from === 0 ? 34 : 18;
        c.globalAlpha = 1;
        c.drawImage(sprite, x - head / 2, y - head / 2, head, head);
        for (let n = 0; n < 3; n++) sparks.push({ x, y, vx: rand(-25, 25), vy: rand(20, 70), drag: 3, grav: 80, age: 0, life: rand(0.25, 0.5), size: rand(0.8, 1.3), color: any(GOLD), trail: 0, hist: [], strobe: false });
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

    function resetGift() {
      const el = giftRef?.current;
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
        resetGift();
        return;
      }

      // the music: one piece, scheduled once on the audio clock so every note lands on its moment
      if (!scored) {
        scored = true;
        countdownScore(T, Math.max(0, t));
      }

      // light from the fireworks, for the sky, the skyline and the box
      const light = flashes.map((fl) => ({ color: fl.color, a: fl.strength * Math.max(0, 1 - (t - fl.t) / 0.5), x: fl.x, y: fl.y }));
      const boxLight = light.reduce((s, l) => s + l.a, 0);

      // ---- the box: glows, settles, jolts on every number, pops at zero ----
      const since = Math.min(...T.counts.map((ct) => (t >= ct ? t - ct : 9)));
      const jolt = Math.max(0, 1 - since / 0.25);
      const count = T.counts.filter((ct) => t >= ct).length;
      const el = giftRef?.current;
      if (el) {
        const m = smooth((t - T.glow) / 0.5);
        let sx = 1;
        let sy = 1;
        let lift = 0;
        let rot = jolt * Math.sin(since * 50) * (2 + count * 1.2);
        const z = t - T.zero;
        if (z >= 0 && z < 0.45) {
          // squash, then spring up as the light shoots out
          const k = z / 0.45;
          sx = 1 + 0.1 * Math.sin(k * Math.PI) * (k < 0.3 ? 1 : -0.6);
          sy = 1 - 0.1 * Math.sin(k * Math.PI) * (k < 0.3 ? 1 : -0.6);
          lift = -5 * Math.sin(k * Math.PI);
          rot = 0;
        } else if (t >= T.zero) {
          rot = 0;
        }
        const glow = t < T.finale + 0.1 ? Math.min(1.4, (t >= T.glow ? 0.25 : 0) + count * 0.2 + jolt * 0.25 + (t >= T.zero ? 0.4 : 0) + boxLight * 0.5) : 0;
        el.style.translate = `0% ${DROP * 100 * m + lift}%`;
        el.style.scale = `${(1 - (1 - SMALL) * m) * sx} ${(1 - (1 - SMALL) * m) * sy}`;
        el.style.rotate = `${rot}deg`;
        // a burst of brightness as it opens, which also hides the switch from the closed picture to the open one
        const pop = z >= -0.04 && z < 0.3 ? 1 - Math.max(0, z) / 0.3 : 0;
        el.style.filter = glow > 0 ? `drop-shadow(0 0 ${6 + 18 * glow}px rgba(255, 205, 110, ${Math.min(0.95, 0.4 + 0.4 * glow)})) brightness(${1 + 0.3 * glow + 1.2 * pop})` : "";
      }

      /* ---------- back canvas: the night city ---------- */
      b.setTransform(1, 0, 0, 1, 0, 0);
      b.clearRect(0, 0, backCv!.width, backCv!.height);
      b.setTransform(px, 0, 0, px, 0, 0);
      const night = smooth((t - T.night) / 0.5) * (1 - smooth((t - T.finale - 0.1) / 0.5));
      if (night > 0) {
        b.save();
        sky(b, night, t);
        // each burst washes the sky with its colour
        b.globalCompositeOperation = "lighter";
        for (const l of light) {
          if (l.a <= 0.01) continue;
          const g = b.createRadialGradient(l.x, l.y, 0, l.x, l.y, 260);
          g.addColorStop(0, `rgba(${l.color}, ${0.35 * l.a * night})`);
          g.addColorStop(1, `rgba(${l.color}, 0)`);
          b.fillStyle = g;
          b.fillRect(0, 0, W, bottom);
        }
        b.globalCompositeOperation = "source-over";
        skyline(b, night, t, light);
        // the warm glow behind the box, brighter with every number
        const gr = 70 + 18 * count + (t >= T.zero ? 30 : 0);
        const ga = (0.12 + 0.08 * count + 0.25 * jolt + (t >= T.zero ? 0.15 : 0)) * night;
        const g = b.createRadialGradient(settled.x, settled.y, 8, settled.x, settled.y, gr);
        g.addColorStop(0, `rgba(255, 210, 120, ${ga})`);
        g.addColorStop(1, "rgba(255, 200, 100, 0)");
        b.fillStyle = g;
        b.fillRect(0, 0, W, bottom);
        b.restore();
        band(b);
      }

      /* ---------- front canvas: the clock, the number, the fireworks ---------- */
      f.setTransform(1, 0, 0, 1, 0, 0);
      f.clearRect(0, 0, frontCv!.width, frontCv!.height);
      f.setTransform(px, 0, 0, px, 0, 0);

      clockRing(f, t, px);
      digit(f, t, px);

      // at zero the clock ring breaks into sparks
      if (t >= T.zero && !ringBurst) {
        ringBurst = true;
        for (let i = 0; i < 48; i++) {
          const a = (i / 48) * Math.PI * 2;
          sparks.push({ x: clock.x + Math.cos(a) * clock.r, y: clock.y + Math.sin(a) * clock.r, vx: Math.cos(a) * rand(60, 110), vy: Math.sin(a) * rand(60, 110), drag: 3, grav: 40, age: 0, life: rand(0.5, 0.8), size: 1.4, color: any(GOLD), trail: 3, hist: [], strobe: false });
        }
      }

      // the beam of light out of the box, as the first rocket climbs
      const z = t - T.zero;
      if (z >= 0 && z < 0.5) {
        const k = clamp(z / 0.28);
        const fade = 1 - smooth((z - 0.25) / 0.25);
        const yTop = mouth.y + (clock.y - mouth.y) * (1 - (1 - k) ** 2);
        f.save();
        f.globalCompositeOperation = "lighter";
        const g = f.createLinearGradient(0, mouth.y, 0, yTop);
        g.addColorStop(0, `rgba(255, 230, 160, ${0.85 * fade})`);
        g.addColorStop(1, `rgba(255, 230, 160, ${0.15 * fade})`);
        f.fillStyle = g;
        f.beginPath();
        f.moveTo(mouth.x - 16, mouth.y);
        f.lineTo(mouth.x - 3, yTop);
        f.lineTo(mouth.x + 3, yTop);
        f.lineTo(mouth.x + 16, mouth.y);
        f.closePath();
        f.fill();
        const s = 90 * fade;
        f.globalAlpha = fade;
        f.drawImage(sprite, mouth.x - s / 2, mouth.y - s / 2, s, s);
        f.restore();
      }

      drawSparks(f, dt, t);

      // the finale's white-out
      const kf = t - T.finale;
      if (kf >= 0 && kf < 0.6) {
        f.globalAlpha = kf < 0.06 ? kf / 0.06 : Math.max(0, 1 - (kf - 0.06) / 0.54);
        f.fillStyle = "rgba(255, 248, 228, 0.8)";
        f.fillRect(0, 0, W, H);
        f.globalAlpha = 1;
      }

      // confetti: little papers that flutter as they fall
      for (let i = papers.length - 1; i >= 0; i--) {
        const p = papers[i];
        p.age += dt;
        if (p.age >= p.life) {
          papers.splice(i, 1);
          continue;
        }
        p.vx *= 1 - 2.2 * dt;
        p.vy = p.vy * (1 - 2.2 * dt) + 140 * dt;
        p.x += p.vx * dt + Math.sin(p.age * 5 + p.flip) * 0.4;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        p.flip += p.flipSpeed * dt;
        f.save();
        f.globalAlpha = Math.min(1, (1 - p.age / p.life) * 2);
        f.translate(p.x, p.y);
        f.rotate(p.rot);
        f.scale(1, Math.cos(p.flip));
        f.fillStyle = p.color;
        f.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        f.restore();
      }

      band(f);
      raf = requestAnimationFrame(frame);
    }

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      resetGift();
    };
  }, [dy, startedAt, giftRef]);

  // The night city sits between the dim layer and the box (z-index 3); the clock and the fireworks sit over the
  // box (z-index 4)
  const layer = { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" } as const;
  return (
    <>
      <canvas ref={backRef} style={{ ...layer, zIndex: 3 }} aria-hidden />
      <canvas ref={frontRef} style={{ ...layer, zIndex: 4 }} aria-hidden />
    </>
  );
}
