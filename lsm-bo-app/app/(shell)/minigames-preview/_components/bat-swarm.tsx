"use client";

import { useEffect, useRef } from "react";
import type { ShowProps } from "./firecrackers";
import { batSwarm, pumpkinBurst, pumpkinRumble } from "./pick-sound";

// Bat show for the Halloween pick game (PK, 24-11-2026):
//   1. the picked pumpkin (one pumpkin, the same art as the nine) has grown to the middle (pick-game.tsx)
//   2. it shakes harder and harder while light beams out of its eyes, nose and mouth, as if it is about to burst
//   3. it blows up with a boom in a burst of orange light (PK, 24-11-2026), and is gone
//   4. a crowd of bats pours out of the blast and flies off in every direction until they are all gone,
//      then the prize screen comes up
// Everything is drawn on one canvas in the game's 430 x 932 screen px (no picture files); the shaking moves the
// pumpkin picture itself (pick, an element in pick-game.tsx).

const W = 430;
const H = 932;

// Seconds from the tap. pick-game.tsx uses pickFade (the pumpkin is gone in the blast) and prize.
export const BAT_TIMES = { glow: 0.8, burst: 2.05, pickFade: 2.05, prize: 3.55, end: 4.4 };
const T = BAT_TIMES;

// The frame 2 pumpkin's box (before the layout shift) and where its face is, as fractions of that box
// (found from the bright parts of the pumpkin picture)
export const PUMPKIN_BOX = { x: 70, y: 103.5, w: 290, h: 243 };
const FACE = [
  { fx: 0.33, fy: 0.534, size: 0.17, spread: 0.55 }, // left eye
  { fx: 0.652, fy: 0.537, size: 0.17, spread: 0.55 }, // right eye
  { fx: 0.483, fy: 0.608, size: 0.06, spread: 0.35 }, // nose
  { fx: 0.485, fy: 0.756, size: 0.41, spread: 0.9 }, // mouth
];

type Bat = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  size: number;
  flap: number;
  phase: number;
  wobble: number;
  toward: boolean; // flies at the viewer: grows and fades instead of leaving the screen
  life: number;
};

// bits of the blast: sparks (bright streaks), shards (bits of pumpkin) and smoke
type Bit = { kind: "spark" | "shard" | "smoke"; x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; rot: number; spin: number };

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function BatSwarm({ dy, startedAt, shake, pick }: ShowProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);

    const box = { ...PUMPKIN_BOX, y: PUMPKIN_BOX.y + dy };
    const centre = { x: box.x + box.w / 2, y: box.y + box.h * 0.58 };
    const face = FACE.map((f) => ({ x: box.x + f.fx * box.w, y: box.y + f.fy * box.h, r: f.size * box.w, spread: f.spread }));
    const bats: Bat[] = [];
    const bits: Bit[] = [];
    const done = { rumble: false, burst: false };
    let spawned = 0;
    let last = performance.now();
    let raf = 0;
    // the shake's current offset, so the beams move with the pumpkin
    let shx = 0;
    let shy = 0;

    function spawnBat(i: number) {
      // out of the blast in every direction; one in six flies at the viewer
      const toward = i % 6 === 0;
      const a = rand(0, Math.PI * 2);
      const v = toward ? rand(30, 80) : rand(220, 560);
      bats.push({
        x: centre.x + rand(-30, 30),
        y: centre.y + rand(-30, 30),
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        age: 0,
        size: toward ? rand(20, 28) : rand(13, 25),
        flap: rand(10, 15),
        phase: rand(0, Math.PI * 2),
        wobble: rand(0.6, 1.4),
        toward,
        life: toward ? rand(0.9, 1.3) : 2.5,
      });
    }

    function blast() {
      for (let i = 0; i < 70; i++) {
        const a = rand(0, Math.PI * 2);
        const v = rand(160, 560);
        bits.push({ kind: "spark", x: centre.x, y: centre.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: rand(0.35, 0.8), size: rand(1, 2.2), rot: 0, spin: 0 });
      }
      for (let i = 0; i < 26; i++) {
        const a = rand(0, Math.PI * 2);
        const v = rand(140, 420);
        bits.push({ kind: "shard", x: centre.x + rand(-40, 40), y: centre.y + rand(-30, 30), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, age: 0, life: rand(0.8, 1.3), size: rand(4, 9), rot: rand(0, 6), spin: rand(-12, 12) });
      }
      for (let i = 0; i < 12; i++) {
        const a = rand(0, Math.PI * 2);
        bits.push({ kind: "smoke", x: centre.x + Math.cos(a) * 30, y: centre.y + Math.sin(a) * 30, vx: Math.cos(a) * rand(40, 110), vy: Math.sin(a) * rand(40, 110) - 20, age: 0, life: rand(1, 1.6), size: rand(40, 70), rot: 0, spin: 0 });
      }
    }

    // a bat silhouette: body, ears, and two scalloped wings that beat; backlit with a warm rim
    function drawBat(b: Bat, t: number) {
      const emerge = Math.min(1, b.age / 0.2);
      const grow = b.toward ? 1 + (b.age / b.life) * 3.2 : 1;
      const s = b.size * (0.3 + 0.7 * emerge) * grow;
      const fade = b.toward ? 1 - Math.max(0, (b.age / b.life - 0.5) / 0.5) : 1;
      const beat = Math.sin(t * b.flap * Math.PI * 2 + b.phase);
      ctx!.save();
      ctx!.globalAlpha *= fade;
      ctx!.translate(b.x, b.y);
      ctx!.rotate(Math.max(-0.6, Math.min(0.6, b.vx * 0.0012)));
      ctx!.scale(s / 10, s / 10);
      ctx!.fillStyle = "#1a0b24";
      ctx!.shadowColor = "rgba(255, 150, 50, 0.8)";
      ctx!.shadowBlur = 8;
      for (const side of [-1, 1]) {
        const lift = beat * 7;
        ctx!.beginPath();
        ctx!.moveTo(side * 2, -1.5);
        ctx!.quadraticCurveTo(side * 9, -6 - lift * 0.6, side * 17, -3 - lift);
        ctx!.quadraticCurveTo(side * 14.5, 0.5 - lift * 0.5, side * 12.5, 1 - lift * 0.35);
        ctx!.quadraticCurveTo(side * 10, 0 - lift * 0.3, side * 8.5, 2.5 - lift * 0.2);
        ctx!.quadraticCurveTo(side * 6, 1.5, side * 4.5, 3.5);
        ctx!.quadraticCurveTo(side * 3, 2.5, side * 1.5, 3);
        ctx!.closePath();
        ctx!.fill();
      }
      ctx!.beginPath();
      ctx!.ellipse(0, 1, 2.6, 4.2, 0, 0, Math.PI * 2);
      ctx!.fill();
      ctx!.beginPath();
      ctx!.moveTo(-2.2, -2.5);
      ctx!.lineTo(-2.4, -6);
      ctx!.lineTo(-0.8, -3.8);
      ctx!.lineTo(0.8, -3.8);
      ctx!.lineTo(2.4, -6);
      ctx!.lineTo(2.2, -2.5);
      ctx!.closePath();
      ctx!.fill();
      ctx!.shadowBlur = 0;
      ctx!.fillStyle = "#ffcf5a";
      ctx!.fillRect(-1.3, -2.6, 0.8, 0.8);
      ctx!.fillRect(0.5, -2.6, 0.8, 0.8);
      ctx!.restore();
    }

    function resetPick() {
      const el = pick?.current;
      if (el) {
        el.style.translate = "";
        el.style.rotate = "";
        el.style.scale = "";
      }
    }

    function frame(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - startedAt) / 1000;
      const scale = canvas!.width / W;

      // ---- the pumpkin shakes faster and harder until it bursts ----
      const charging = t >= T.glow && t < T.burst;
      const k = charging ? (t - T.glow) / (T.burst - T.glow) : 0;
      if (charging) {
        const amp = 1 + k * k * 6; // game px
        shx = rand(-amp, amp);
        shy = rand(-amp, amp) * 0.6;
        const el = pick?.current;
        if (el) {
          // the picture moves in % of its own size, so it matches the beams drawn here in game px
          el.style.translate = `${(shx / box.w) * 100}% ${(shy / box.h) * 100}%`;
          el.style.rotate = `${rand(-1, 1) * k * 4}deg`;
          el.style.scale = `${1 + k * 0.06}`;
        }
      } else if (shx || shy) {
        shx = 0;
        shy = 0;
        resetPick();
      }

      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      ctx!.setTransform(scale, 0, 0, scale, 0, 0);

      // ---- events ----
      if (t >= T.glow && !done.rumble) {
        done.rumble = true;
        pumpkinRumble(T.burst - T.glow);
      }
      if (t >= T.burst && !done.burst) {
        done.burst = true;
        pumpkinBurst();
        batSwarm(1.6);
        blast();
      }
      // a hard shake for the boom
      const booming = t >= T.burst && t < T.burst + 0.35;
      if (shake?.current) shake.current.style.transform = booming ? `translate(${(rand(-4, 4) / W) * 100}%, ${(rand(-4, 4) / H) * 100}%)` : "";
      // the bats pour out of the blast: 120 of them in about a third of a second
      const want = t < T.burst + 0.05 ? 0 : Math.min(120, Math.floor(((t - T.burst - 0.05) / 0.35) ** 0.7 * 120));
      while (spawned < want) spawnBat(spawned++);

      // ---- light beaming out of the face while it charges, brightest just before the burst ----
      if (t >= T.glow && t < T.burst + 0.35) {
        const rise = t < T.burst ? k : 1;
        const out = t < T.burst ? 1 : Math.max(0, 1 - (t - T.burst) / 0.35);
        const flicker = 0.75 + 0.25 * Math.sin(t * 53) * Math.sin(t * 23);
        const a = (0.25 + 0.75 * rise) * flicker * out;
        ctx!.save();
        ctx!.globalCompositeOperation = "lighter";
        ctx!.translate(shx, shy);
        // a warm glow round the whole pumpkin
        const halo = ctx!.createRadialGradient(centre.x, centre.y, 0, centre.x, centre.y, box.w * 0.75);
        halo.addColorStop(0, `rgba(255, 160, 40, ${a * 0.35})`);
        halo.addColorStop(1, "rgba(255, 90, 0, 0)");
        ctx!.fillStyle = halo;
        ctx!.beginPath();
        ctx!.arc(centre.x, centre.y, box.w * 0.75, 0, Math.PI * 2);
        ctx!.fill();
        for (const f of face) {
          // beams fanning out from each opening
          const n = f.r > 60 ? 9 : 5;
          const len = 60 + rise * 210;
          const base = Math.atan2(f.y - centre.y + 30, f.x - centre.x);
          for (let i = 0; i < n; i++) {
            const ang = base + ((i - (n - 1) / 2) / n) * f.spread * 2 + Math.sin(t * 7 + i) * 0.05;
            const half = 0.05 + 0.03 * Math.sin(t * 11 + i * 2);
            const g = ctx!.createRadialGradient(f.x, f.y, 0, f.x, f.y, len);
            g.addColorStop(0, `rgba(255, 245, 190, ${a * 0.9})`);
            g.addColorStop(0.35, `rgba(255, 190, 70, ${a * 0.45})`);
            g.addColorStop(1, "rgba(255, 120, 20, 0)");
            ctx!.fillStyle = g;
            ctx!.beginPath();
            ctx!.moveTo(f.x, f.y);
            ctx!.lineTo(f.x + Math.cos(ang - half) * len, f.y + Math.sin(ang - half) * len);
            ctx!.lineTo(f.x + Math.cos(ang + half) * len, f.y + Math.sin(ang + half) * len);
            ctx!.closePath();
            ctx!.fill();
          }
          // the opening itself, white hot
          const core = ctx!.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 0.9 + 10);
          core.addColorStop(0, `rgba(255, 255, 235, ${a})`);
          core.addColorStop(0.5, `rgba(255, 210, 90, ${a * 0.6})`);
          core.addColorStop(1, "rgba(255, 140, 30, 0)");
          ctx!.fillStyle = core;
          ctx!.beginPath();
          ctx!.arc(f.x, f.y, f.r * 0.9 + 10, 0, Math.PI * 2);
          ctx!.fill();
        }
        ctx!.restore();
      }

      // ---- the blast: a white-hot orange flash, a shock ring, smoke, shards of pumpkin and sparks ----
      if (t >= T.burst && t < T.burst + 0.75) {
        const f = (t - T.burst) / 0.75;
        const a = (1 - f) ** 1.8;
        const r = 170 + f * 260; // starts big enough to swallow the pumpkin at once
        ctx!.save();
        ctx!.globalCompositeOperation = "lighter";
        const g = ctx!.createRadialGradient(centre.x, centre.y, 0, centre.x, centre.y, r);
        g.addColorStop(0, `rgba(255, 252, 235, ${a})`);
        g.addColorStop(0.25, `rgba(255, 200, 90, ${a})`);
        g.addColorStop(0.55, `rgba(255, 120, 20, ${a * 0.65})`);
        g.addColorStop(1, "rgba(220, 60, 0, 0)");
        ctx!.fillStyle = g;
        ctx!.beginPath();
        ctx!.arc(centre.x, centre.y, r, 0, Math.PI * 2);
        ctx!.fill();
        // the shock ring
        const ring = 40 + f * 380;
        ctx!.strokeStyle = `rgba(255, 190, 90, ${(1 - f) * 0.8})`;
        ctx!.lineWidth = 10 * (1 - f) + 1;
        ctx!.beginPath();
        ctx!.arc(centre.x, centre.y, ring, 0, Math.PI * 2);
        ctx!.stroke();
        ctx!.restore();
      }
      for (let i = bits.length - 1; i >= 0; i--) {
        const p = bits[i];
        p.age += dt;
        if (p.age >= p.life) {
          bits.splice(i, 1);
          continue;
        }
        const drag = p.kind === "smoke" ? 2.5 : 1.6;
        p.vx *= 1 - drag * dt;
        p.vy *= 1 - drag * dt;
        if (p.kind !== "smoke") p.vy += 360 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
      }
      for (const p of bits) {
        const k = p.age / p.life;
        if (p.kind === "smoke") {
          const r = p.size * (1 + k * 1.4);
          const g = ctx!.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          g.addColorStop(0, `rgba(120, 70, 40, ${0.35 * (1 - k)})`);
          g.addColorStop(1, "rgba(60, 30, 20, 0)");
          ctx!.fillStyle = g;
          ctx!.beginPath();
          ctx!.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx!.fill();
        } else if (p.kind === "shard") {
          ctx!.save();
          ctx!.globalAlpha *= 1 - k * k;
          ctx!.translate(p.x, p.y);
          ctx!.rotate(p.rot);
          ctx!.fillStyle = "#e8721c";
          ctx!.beginPath();
          ctx!.moveTo(-p.size, -p.size * 0.4);
          ctx!.lineTo(p.size * 0.8, -p.size * 0.6);
          ctx!.lineTo(p.size * 0.5, p.size * 0.5);
          ctx!.lineTo(-p.size * 0.7, p.size * 0.4);
          ctx!.closePath();
          ctx!.fill();
          ctx!.fillStyle = "#ffb347";
          ctx!.fillRect(-p.size * 0.6, -p.size * 0.3, p.size * 0.9, p.size * 0.25);
          ctx!.restore();
        }
      }
      ctx!.save();
      ctx!.globalCompositeOperation = "lighter";
      ctx!.lineCap = "round";
      for (const p of bits) {
        if (p.kind !== "spark") continue;
        const k = p.age / p.life;
        ctx!.strokeStyle = k < 0.3 ? `rgba(255, 250, 220, ${1 - k})` : `rgba(255, ${Math.round(190 - k * 110)}, 40, ${1 - k})`;
        ctx!.lineWidth = p.size * 1.6;
        ctx!.beginPath();
        ctx!.moveTo(p.x, p.y);
        ctx!.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
        ctx!.stroke();
      }
      ctx!.restore();

      // ---- bats: out of the blast and away in every direction ----
      for (let i = bats.length - 1; i >= 0; i--) {
        const b = bats[i];
        b.age += dt;
        // fluttering flight that speeds up as it gets away, with a bobbing weave
        const boost = b.toward ? 1 : 1 + Math.min(1, b.age * 1.5) * 0.8;
        b.x += (b.vx * boost + Math.sin(b.age * 9 * b.wobble) * 45) * dt;
        b.y += (b.vy * boost + Math.cos(b.age * 11 * b.wobble) * 35) * dt;
        if (b.age >= b.life || b.x < -60 || b.x > W + 60 || b.y < -60 || b.y > H + 60) {
          bats.splice(i, 1);
          continue;
        }
        drawBat(b, t);
      }

      if (t < T.end) raf = requestAnimationFrame(frame);
      else {
        resetPick();
        if (shake?.current) shake.current.style.transform = "";
      }
    }

    raf = requestAnimationFrame(frame);
    const shakeEl = shake?.current;
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      resetPick();
      if (shakeEl) shakeEl.style.transform = "";
    };
  }, [dy, startedAt, shake, pick]);

  return <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 4, pointerEvents: "none" }} aria-hidden />;
}
