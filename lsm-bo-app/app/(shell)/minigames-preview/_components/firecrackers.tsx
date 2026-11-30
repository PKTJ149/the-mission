"use client";

import { useEffect, useRef, type RefObject } from "react";
import { crackerPop, fuseHiss } from "./pick-sound";

// Firecracker show for the Chinese New Year pick game (PK, 24-11-2026, from PK's 4-step sketch):
//   1. the picked envelope has grown to the middle (pick-game.tsx)
//   2. two strings of firecrackers hang down from red-and-gold plaques at the top and sway into place
//   3. the fuses are lit: the crackers go off one after another from the bottom up, each with a flash, sparks,
//      shreds of red paper and smoke, and the smoke builds up until the envelope is hidden
//   4. a last big burst, then the smoke clears and the prize screen comes up
// Everything is drawn on one canvas in the game's 430 x 932 screen px (no picture files). dy is the game's layout
// shift for the status bar on the phone-mockup screens.

const W = 430;
const H = 932;

// Seconds from the tap. pick-game.tsx uses pickFade (hide the envelope under the smoke) and prize.
export const FIRECRACKER_TIMES = { drop: 0.85, light: 1.7, burnEnd: 4.4, pickFade: 3.85, prize: 4.85, end: 6.4 };
const T = FIRECRACKER_TIMES;

// Sizes as in PK's sketch: chunky crackers in a braid about 95 px wide, under plaques about 84 px across
const LEVELS = 8; // pairs of crackers on each string
const GAP = 29; // px between levels
const LEN = 46; // cracker length
const RAD = 7.2; // cracker half-thickness
const ANGLE = (55 * Math.PI) / 180; // crackers point out and down from the cord
const PLAQUE = 42; // plaque radius

type Cracker = { level: number; side: -1 | 1; at: number; done: boolean };
type Rope = { x: number; plaqueY: number; delay: number; crackers: Cracker[]; popsAt: number[] };

type Particle = {
  kind: "spark" | "flash" | "paper" | "smoke";
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  grow: number;
  spin: number;
  rot: number;
  alpha: number;
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function makeRope(x: number, plaqueY: number, delay: number): Rope {
  const crackers: Cracker[] = [];
  const burn = T.burnEnd - T.light - 0.35;
  for (let level = LEVELS - 1; level >= 0; level--) {
    const step = (LEVELS - 1 - level) / LEVELS;
    for (const side of [-1, 1] as const) {
      crackers.push({ level, side, at: T.light + 0.15 + delay + step * burn + (side > 0 ? 0.07 : 0) + rand(0, 0.05), done: false });
    }
  }
  // small extra pops between the big ones, so the string crackles non-stop like a real one
  const popsAt = Array.from({ length: 22 }, () => rand(T.light + 0.1 + delay, T.burnEnd - 0.1)).sort((a, b) => a - b);
  return { x, plaqueY, delay, crackers, popsAt };
}

// Props shared by the shows: the layout shift, when the tap happened, the element to shake (the game screen) and
// the frame 2 picture (for shows that move it)
export type ShowProps = { dy: number; startedAt: number; shake?: RefObject<HTMLElement | null>; pick?: RefObject<HTMLElement | null> };

export function Firecrackers({ dy, startedAt, shake }: ShowProps) {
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

    const plaqueY = 48 + dy;
    const ropes = [makeRope(104, plaqueY, 0), makeRope(326, plaqueY, 0.1)];
    const parts: Particle[] = [];
    const envelope = { x: 215, y: 246 + dy }; // middle of the big envelope
    let stopHiss: (() => void) | null = null;
    let finalDone = false;
    let lastCloud = 0;
    let last = performance.now();
    let raf = 0;

    const add = (p: Partial<Particle> & Pick<Particle, "kind" | "x" | "y" | "life">) =>
      parts.push({ vx: 0, vy: 0, age: 0, size: 1, grow: 0, spin: 0, rot: rand(0, Math.PI * 2), alpha: 1, ...p });

    function burst(x: number, y: number, power: number) {
      add({ kind: "flash", x, y, life: 0.13 + power * 0.05, size: 22 + power * 26 });
      for (let i = 0; i < 10 + power * 14; i++) {
        const a = rand(0, Math.PI * 2);
        const v = rand(80, 260) * (0.6 + power * 0.5);
        add({ kind: "spark", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: rand(0.18, 0.5), size: rand(0.8, 1.6) });
      }
      for (let i = 0; i < 3 + power * 6; i++) {
        const a = rand(0, Math.PI * 2);
        const v = rand(40, 150);
        add({ kind: "paper", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: rand(0.9, 1.6), size: rand(2.8, 5.2), spin: rand(-14, 14) });
      }
      add({ kind: "smoke", x, y, vx: rand(-10, 10), vy: rand(-22, -8), life: rand(2.2, 3.2), size: 14 + power * 10, grow: 34 + power * 18, alpha: 0.32 });
    }

    // where a cracker sits, for a rope that has dropped by `drop` px and swings by `swing` radians around its plaque
    function crackerPose(r: Rope, c: Cracker, drop: number, swing: number) {
      const cordTop = r.plaqueY + PLAQUE - 6;
      const ay = cordTop + 14 + c.level * GAP;
      const lx = c.side * Math.sin(ANGLE) * (LEN / 2 + 2);
      const ly = Math.cos(ANGLE) * (LEN / 2 + 2);
      const px = 0;
      const py = ay - r.plaqueY;
      // rotate (px + lx, py + ly) around the plaque centre
      const cs = Math.cos(swing);
      const sn = Math.sin(swing);
      const ox = px + lx;
      const oy = py + ly;
      return {
        x: r.x + ox * cs - oy * sn,
        y: r.plaqueY + drop + ox * sn + oy * cs,
        anchorX: r.x + px * cs - py * sn,
        anchorY: r.plaqueY + drop + px * sn + py * cs,
        angle: Math.atan2(Math.cos(ANGLE), c.side * Math.sin(ANGLE)) + swing,
      };
    }

    function drawCracker(x: number, y: number, angle: number) {
      ctx!.save();
      ctx!.translate(x, y);
      ctx!.rotate(angle);
      const g = ctx!.createLinearGradient(0, -RAD, 0, RAD);
      g.addColorStop(0, "#6e0707");
      g.addColorStop(0.35, "#ff4a32");
      g.addColorStop(0.55, "#e0201a");
      g.addColorStop(1, "#5c0505");
      ctx!.fillStyle = g;
      ctx!.beginPath();
      ctx!.roundRect(-LEN / 2, -RAD, LEN, RAD * 2, 3);
      ctx!.fill();
      // gold bands and a gold middle mark
      ctx!.fillStyle = "#f3c453";
      ctx!.fillRect(-LEN / 2 + 3.5, -RAD, 3.4, RAD * 2);
      ctx!.fillRect(LEN / 2 - 6.9, -RAD, 3.4, RAD * 2);
      ctx!.fillStyle = "rgba(255, 214, 120, 0.85)";
      ctx!.fillRect(-2, -RAD * 0.45, 4, RAD * 0.9);
      // fuse at the outer end
      ctx!.strokeStyle = "#3a2716";
      ctx!.lineWidth = 1.6;
      ctx!.beginPath();
      ctx!.moveTo(LEN / 2, 0);
      ctx!.quadraticCurveTo(LEN / 2 + 4, -3, LEN / 2 + 7, 1);
      ctx!.stroke();
      ctx!.restore();
    }

    function drawPlaque(x: number, y: number) {
      const oct = (r: number) => {
        ctx!.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = Math.PI / 8 + (i * Math.PI) / 4;
          const px = x + Math.cos(a) * r;
          const py = y + Math.sin(a) * r;
          if (i === 0) ctx!.moveTo(px, py);
          else ctx!.lineTo(px, py);
        }
        ctx!.closePath();
      };
      ctx!.save();
      ctx!.shadowColor = "rgba(0, 0, 0, 0.45)";
      ctx!.shadowBlur = 8;
      ctx!.shadowOffsetY = 3;
      const rim = ctx!.createLinearGradient(x, y - PLAQUE, x, y + PLAQUE);
      rim.addColorStop(0, "#fff0b0");
      rim.addColorStop(0.45, "#e2a83c");
      rim.addColorStop(1, "#8a5a14");
      ctx!.fillStyle = rim;
      oct(PLAQUE);
      ctx!.fill();
      ctx!.restore();
      const red = ctx!.createRadialGradient(x - 8, y - 10, 4, x, y, PLAQUE - 6);
      red.addColorStop(0, "#ff4b3a");
      red.addColorStop(0.6, "#c4121a");
      red.addColorStop(1, "#7c0710");
      ctx!.fillStyle = red;
      oct(PLAQUE - 8);
      ctx!.fill();
      ctx!.strokeStyle = "rgba(255, 212, 110, 0.85)";
      ctx!.lineWidth = 1.8;
      oct(PLAQUE - 15);
      ctx!.stroke();
    }

    function frame(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - startedAt) / 1000;
      const scale = canvas!.width / W;

      // screen shake while the crackers go off
      let sx = 0;
      let sy = 0;
      if (t > T.light && t < T.burnEnd + 0.25) {
        sx = rand(-1.4, 1.4);
        sy = rand(-1.4, 1.4);
      }
      if (shake?.current) shake.current.style.transform = sx || sy ? `translate(${(sx / W) * 100}%, ${(sy / H) * 100}%)` : "";

      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      // after the last burst the whole show fades as the smoke clears
      ctx!.globalAlpha = t < T.burnEnd + 0.35 ? 1 : Math.max(0, 1 - (t - T.burnEnd - 0.35) / (T.end - T.burnEnd - 0.35));
      ctx!.setTransform(scale, 0, 0, scale, 0, 0);

      // ---- events: lighting, each cracker, the small pops, the clouds, the final burst ----
      if (t >= T.light && !stopHiss && !finalDone) stopHiss = fuseHiss();
      for (const r of ropes) {
        for (const c of r.crackers) {
          if (!c.done && t >= c.at) {
            c.done = true;
            const pose = crackerPose(r, c, 0, 0);
            burst(pose.x, pose.y, 1);
            crackerPop(1, (pose.x - W / 2) / (W / 2));
          }
        }
        while (r.popsAt.length && t >= r.popsAt[0]) {
          r.popsAt.shift();
          const lowest = r.crackers.find((c) => !c.done);
          const pose = lowest ? crackerPose(r, lowest, 0, 0) : { x: r.x, y: r.plaqueY + 40 };
          burst(pose.x + rand(-8, 8), pose.y + rand(-6, 10), 0.35);
          crackerPop(rand(0.35, 0.65), (pose.x - W / 2) / (W / 2));
        }
      }
      // big soft clouds over the envelope, more and more as the string burns, so the smoke covers it
      if (t > T.light + 0.3 && t < T.burnEnd + 0.2 && t - lastCloud > 0.075) {
        lastCloud = t;
        const k = (t - T.light) / (T.burnEnd - T.light);
        add({
          kind: "smoke",
          x: envelope.x + rand(-125, 125),
          y: envelope.y + rand(-150, 150),
          vx: rand(-8, 8),
          vy: rand(-14, -4),
          life: rand(2.6, 3.4),
          size: rand(60, 95),
          grow: rand(45, 75),
          alpha: 0.14 + k * k * 0.6,
        });
      }
      if (t >= T.burnEnd && !finalDone) {
        finalDone = true;
        stopHiss?.();
        stopHiss = null;
        add({ kind: "flash", x: envelope.x, y: envelope.y, life: 0.9, size: 330 });
        for (let i = 0; i < 70; i++) {
          const a = rand(0, Math.PI * 2);
          const v = rand(120, 420);
          add({ kind: "spark", x: envelope.x, y: envelope.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.4, 0.9), size: rand(1, 2) });
        }
        for (let i = 0; i < 36; i++) {
          const a = rand(0, Math.PI * 2);
          const v = rand(60, 240);
          add({ kind: "paper", x: envelope.x, y: envelope.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, life: rand(1.4, 2.2), size: rand(2.5, 5), spin: rand(-12, 12) });
        }
        crackerPop(1.8, 0);
      }

      // ---- the plaques and strings ----
      if (t >= T.drop) {
        const k = Math.min(1, (t - T.drop) / 0.7);
        // drop in from above with a little overshoot, then sway and settle
        const back = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
        const drop = (1 - back) * -(plaqueY + 320);
        const since = t - T.drop;
        const swing = 0.07 * Math.sin(since * 7.5) * Math.exp(-since * 1.6);
        const fade = t > T.burnEnd ? Math.max(0, 1 - (t - T.burnEnd) / 0.4) : 1;
        ctx!.save();
        ctx!.globalAlpha *= fade;
        ropes.forEach((r, ri) => {
          const sw = ri ? -swing : swing;
          // hanging cord from the top edge to the plaque, then the red cord the crackers hang on
          ctx!.strokeStyle = "#d9a63c";
          ctx!.lineWidth = 1.6;
          ctx!.beginPath();
          ctx!.moveTo(r.x, 0);
          ctx!.lineTo(r.x, r.plaqueY + drop - PLAQUE);
          ctx!.stroke();
          const remaining = r.crackers.filter((c) => !c.done);
          const lowest = remaining.reduce((m, c) => Math.max(m, c.level), -1);
          const bottom = crackerPose(r, { level: Math.max(lowest, 0), side: 1, at: 0, done: false }, drop, sw);
          ctx!.strokeStyle = "#b8141a";
          ctx!.lineWidth = 3.2;
          ctx!.beginPath();
          const top = crackerPose(r, { level: 0, side: 1, at: 0, done: false }, drop, sw);
          // the cord starts under the plaque and swings with the string
          ctx!.moveTo(r.x - Math.sin(sw) * (PLAQUE - 8), r.plaqueY + drop + Math.cos(sw) * (PLAQUE - 8));
          ctx!.lineTo(lowest >= 0 ? bottom.anchorX : top.anchorX, (lowest >= 0 ? bottom.anchorY : top.anchorY) + 6);
          ctx!.stroke();
          for (const c of r.crackers) {
            if (c.done) continue;
            const p = crackerPose(r, c, drop, sw);
            drawCracker(p.x, p.y, p.angle);
          }
          drawPlaque(r.x, r.plaqueY + drop);
          // the lit fuse: a bright, fizzing point at the lowest cracker still on the string
          if (t >= T.light && lowest >= 0) {
            const fx = bottom.anchorX + rand(-1.5, 1.5);
            const fy = bottom.anchorY + 10 + rand(-1.5, 1.5);
            const glow = ctx!.createRadialGradient(fx, fy, 0, fx, fy, 16);
            glow.addColorStop(0, "rgba(255, 255, 230, 1)");
            glow.addColorStop(0.3, "rgba(255, 210, 90, 0.8)");
            glow.addColorStop(1, "rgba(255, 120, 20, 0)");
            ctx!.fillStyle = glow;
            ctx!.beginPath();
            ctx!.arc(fx, fy, 16, 0, Math.PI * 2);
            ctx!.fill();
            if (Math.random() < 0.8) {
              const a = rand(0, Math.PI * 2);
              add({ kind: "spark", x: fx, y: fy, vx: Math.cos(a) * rand(30, 110), vy: Math.sin(a) * rand(30, 110), life: rand(0.12, 0.3), size: 0.8 });
            }
          }
        });
        ctx!.restore();
      }

      // ---- particles: smoke first (behind), then paper, then the bright sparks and flashes on top ----
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.age += dt;
        if (p.age >= p.life) {
          parts.splice(i, 1);
          continue;
        }
        if (p.kind === "spark") {
          p.vy += 420 * dt;
          p.vx *= 1 - 1.6 * dt;
          p.vy *= 1 - 1.6 * dt;
        } else if (p.kind === "paper") {
          p.vy += 160 * dt;
          p.vx *= 1 - 2.4 * dt;
          p.vy *= 1 - 2.4 * dt;
          p.rot += p.spin * dt;
        } else if (p.kind === "smoke") {
          p.size += p.grow * dt;
          p.vx *= 1 - 0.6 * dt;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      for (const p of parts) {
        if (p.kind !== "smoke") continue;
        const k = p.age / p.life;
        const a = p.alpha * Math.min(1, k * 6) * (1 - k) ** 1.4;
        const g = ctx!.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        g.addColorStop(0, `rgba(236, 226, 214, ${a})`);
        g.addColorStop(0.55, `rgba(200, 186, 176, ${a * 0.55})`);
        g.addColorStop(1, "rgba(160, 140, 130, 0)");
        ctx!.fillStyle = g;
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx!.fill();
      }
      for (const p of parts) {
        if (p.kind !== "paper") continue;
        const k = p.age / p.life;
        ctx!.save();
        ctx!.globalAlpha *= 1 - k * k;
        ctx!.translate(p.x, p.y);
        ctx!.rotate(p.rot);
        ctx!.scale(1, Math.abs(Math.cos(p.rot * 1.7)) * 0.8 + 0.2);
        ctx!.fillStyle = p.size > 4.4 ? "#f0c24c" : "#d9161c";
        ctx!.fillRect(-p.size, -p.size * 0.6, p.size * 2, p.size * 1.2);
        ctx!.restore();
      }
      ctx!.save();
      ctx!.globalCompositeOperation = "lighter";
      for (const p of parts) {
        const k = p.age / p.life;
        if (p.kind === "spark") {
          const a = 1 - k;
          ctx!.strokeStyle = k < 0.3 ? `rgba(255, 252, 225, ${a})` : `rgba(255, ${Math.round(200 - k * 120)}, 60, ${a})`;
          ctx!.lineWidth = p.size * 1.6;
          ctx!.lineCap = "round";
          ctx!.beginPath();
          ctx!.moveTo(p.x, p.y);
          ctx!.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
          ctx!.stroke();
        } else if (p.kind === "flash") {
          const a = (1 - k) ** 2;
          const r = p.size * (0.6 + k * 0.6);
          const g = ctx!.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          g.addColorStop(0, `rgba(255, 255, 240, ${a})`);
          g.addColorStop(0.25, `rgba(255, 226, 120, ${a * 0.85})`);
          g.addColorStop(0.6, `rgba(255, 140, 40, ${a * 0.35})`);
          g.addColorStop(1, "rgba(255, 90, 20, 0)");
          ctx!.fillStyle = g;
          ctx!.beginPath();
          ctx!.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx!.fill();
        }
      }
      ctx!.restore();

      if (t < T.end) raf = requestAnimationFrame(frame);
      else if (shake?.current) shake.current.style.transform = "";
    }

    raf = requestAnimationFrame(frame);
    const shakeEl = shake?.current;
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      stopHiss?.();
      if (shakeEl) shakeEl.style.transform = "";
    };
  }, [dy, startedAt, shake]);

  return <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 4, pointerEvents: "none" }} aria-hidden />;
}
