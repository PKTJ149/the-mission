"use client";
/* eslint-disable @next/next/no-img-element -- plain <img> layers placed on the Figma screen */

import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./play-phone.module.css";
import { prize, tick, unlock } from "./wheel-sound";

// Three lucky-wheel demos from PK's Figma (J0Tge7s9rb2vt0BSqAPN5k, section node 38:23578; PK, 23-11-2026):
// "wheel 1/2/3" are the player screens, "result 1/2/3" the same screens with the Congratulations pop-up.
// Each screen is 430 x 932. Since 24-11-2026 the player screens are PK's new phone-mockup screens (node 45:36563,
// "wheel 4/5/6", drawn 286 x 620, i.e. this screen at 2/3), exported from Figma as SVG and drawn at 3x. Layers, bottom to top:
//   screen - the new screen without its status bar (a separate layer in try-it.tsx) and without the wheel
//   shadow - the forest wheel's drop shadows, kept still under the turning disc
//   under  - art behind the wheel (the VIP gold arc)
//   disc   - the wheel itself, the only part that turns
//   hub    - the "Spin" button in the middle, which stays still
//   over   - art that overlaps the wheel and stays still (astronaut, rockets, crown, "VIP" lettering)
// Every box below is in Figma px on that 430 x 932 screen.

const W = 430;
const H = 932;
const IMG = (name: string) => `/minigames-preview/wheels/${name}`;

type Box = { x: number; y: number; w: number; h: number };

type Part = { src: string; at: Box };

type Wheel = {
  label: string;
  screen: string;
  disc: Part;
  // the point the disc turns around (the centre of the hub), in screen px
  centre: { x: number; y: number };
  hub: Part;
  under?: Part;
  over?: Part;
  // a still shadow under the wheel (the forest wheel's Figma drop shadows, kept off the turning disc)
  shadow?: Part;
  // how many slices the wheel has, and which one the demo lands on (0 = the slice at the top, counted clockwise).
  // The Figma pop-up always shows the same prize, so the demo always lands on that slice.
  slices: number;
  win: number;
  // the Figma result screen shown after the spin (the same screen, dimmed, with the Congratulations pop-up)
  // The result screens are from the older layout without the status bar, so they sit dy px lower (the new layout moved
  // the page down by the same 60 px) and the strip above them is filled with their own top colour.
  result: { screen: string; dy: number; fill: string };
  // the "ยืนยันรับของรางวัล" button on the result
  confirm: Box;
};

export type WheelKey = "forest" | "space" | "vip";

// PK, 24-11-2026: the screens, wheels and art are from the new phone-mockup screens (Figma node 45:36563: "wheel 4/5/6"),
// which have an iOS status bar on top, English text, and the wheel lower on the page. The art is the same as before.
export const WHEELS: Record<WheelKey, Wheel> = {
  // วงล้อป่ามหัศจรรย์นำโชค. Slices clockwise from the top: 1500, 10, 300, 100, 1000, 5, 500, 50 เครดิต.
  // The pop-up reads "เครดิตฟรี ฿ 100.00", so it lands on 100.
  forest: {
    label: "วงล้อป่ามหัศจรรย์นำโชค",
    screen: IMG("forest-screen.webp"),
    shadow: { src: IMG("forest-shadow.webp"), at: { x: 15, y: 288.67, w: 415, h: 600.33 } },
    disc: { src: IMG("forest-disc.webp"), at: { x: 28.33, y: 307, w: 370.67, h: 365.33 } },
    centre: { x: 214.5, y: 486.6 },
    hub: { src: IMG("forest-hub.webp"), at: { x: 119.67, y: 391.33, w: 188.33, h: 192.67 } },
    slices: 8,
    win: 3,
    result: { screen: IMG("forest-result.webp"), dy: 60, fill: "rgb(17, 23, 17)" },
    confirm: { x: 140, y: 492, w: 162, h: 30 },
  },
  // วงล้อขุมทรัพย์อวกาศ: lands on "ทองคำหนัก 1 บาท" at the top, as in the Figma result
  space: {
    label: "วงล้อขุมทรัพย์อวกาศ",
    screen: IMG("space-screen.webp"),
    disc: { src: IMG("space-disc.webp"), at: { x: 26, y: 302.33, w: 380, h: 378.67 } },
    centre: { x: 215, y: 491.7 },
    hub: { src: IMG("space-hub.webp"), at: { x: 156, y: 433, w: 118, h: 117.33 } },
    over: { src: IMG("space-over.webp"), at: { x: 26, y: 301.67, w: 362.67, h: 364 } },
    slices: 8,
    win: 0,
    result: { screen: IMG("space-result.webp"), dy: 60, fill: "rgb(15, 14, 39)" },
    confirm: { x: 134, y: 505, w: 163, h: 32 },
  },
  // วงล้อ VIP: lands on "iPhone DUO 1 เครื่อง" at the top, as in the Figma result
  vip: {
    label: "วงล้อ VIP",
    screen: IMG("vip-screen.webp"),
    disc: { src: IMG("vip-disc.webp"), at: { x: 25, y: 307.33, w: 380, h: 378 } },
    centre: { x: 215.5, y: 495.7 },
    hub: { src: IMG("vip-hub.webp"), at: { x: 163, y: 443, w: 105, h: 106.33 } },
    under: { src: IMG("vip-under.webp"), at: { x: 87.67, y: 307, w: 252.67, h: 45.33 } },
    over: { src: IMG("vip-over.webp"), at: { x: 33.33, y: 310, w: 363.67, h: 99 } },
    slices: 8,
    win: 0,
    result: { screen: IMG("vip-result.webp"), dy: 60, fill: "rgb(30, 25, 19)" },
    confirm: { x: 134, y: 505, w: 163, h: 32 },
  },
};

const place = ({ x, y, w, h }: Box): CSSProperties => ({
  position: "absolute",
  left: `${(x / W) * 100}%`,
  top: `${(y / H) * 100}%`,
  width: `${(w / W) * 100}%`,
  height: `${(h / H) * 100}%`,
});

export function WheelGame({ wheel: key }: { wheel: WheelKey }) {
  const wheel = WHEELS[key];
  const reduce = useReducedMotion();
  const rotation = useMotionValue(0);
  const [phase, setPhase] = useState<"idle" | "spinning" | "won">("idle");
  const stop = useRef<() => void>(() => {});
  const lastSlice = useRef(0);
  const slice = 360 / wheel.slices;

  useEffect(() => () => stop.current(), []);

  // One tick each time a slice edge passes the pointer at the top
  useMotionValueEvent(rotation, "change", (deg) => {
    const n = Math.floor((deg + slice / 2) / slice);
    if (n !== lastSlice.current) {
      lastSlice.current = n;
      if (phase === "spinning") tick();
    }
  });

  async function spin() {
    if (phase !== "idle") return;
    unlock();
    setPhase("spinning");
    // Turn so the winning slice (at win * slice degrees, clockwise from the top) ends at the top
    const current = rotation.get();
    const settle = (((-wheel.win * slice - current) % 360) + 360) % 360;
    const target = current + 360 * 6 + settle;
    if (reduce) {
      rotation.set(target);
    } else {
      const windUp = animate(rotation, current - 12, { duration: 0.22, ease: "easeOut" });
      stop.current = () => windUp.stop();
      await windUp;
      const turn = animate(rotation, target, { duration: 5, ease: [0.12, 0.65, 0.1, 1] });
      stop.current = () => turn.stop();
      await turn;
    }
    prize();
    setPhase("won");
  }

  const { disc, hub, centre, result } = wheel;
  const origin = `${((centre.x - disc.at.x) / disc.at.w) * 100}% ${((centre.y - disc.at.y) / disc.at.h) * 100}%`;

  return (
    <div className={styles.layers}>
      <img src={wheel.screen} alt="" className={styles.layer} />

      {wheel.shadow && <img src={wheel.shadow.src} alt="" style={place(wheel.shadow.at)} />}
      {wheel.under && <img src={wheel.under.src} alt="" style={place(wheel.under.at)} />}

      <motion.img src={disc.src} alt="" style={{ ...place(disc.at), rotate: rotation, transformOrigin: origin }} />

      {/* The hub stays still while the disc turns, and is the spin button */}
      <motion.button
        type="button"
        className={styles.hub}
        style={place(hub.at)}
        onClick={spin}
        disabled={phase !== "idle"}
        aria-label="หมุนวงล้อ"
        animate={phase === "idle" ? { scale: [1, 1.06, 1] } : { scale: 1 }}
        transition={phase === "idle" ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }}
      >
        <img src={hub.src} alt="" />
      </motion.button>

      {wheel.over && <img src={wheel.over.src} alt="" style={{ ...place(wheel.over.at), pointerEvents: "none", zIndex: 3 }} />}

      <AnimatePresence>
        {phase === "won" && (
          <motion.div
            key="won"
            className={styles.layers}
            style={{ zIndex: 5 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div style={{ ...place({ x: 0, y: 0, w: W, h: result.dy }), background: result.fill }} />
            <img
              src={result.screen}
              alt=""
              style={place({ x: 0, y: result.dy, w: W, h: H })}
              role="status"
              aria-label={`ยินดีด้วย คุณได้รับรางวัลจาก${wheel.label}`}
            />
            <button
              type="button"
              className={`${styles.hit} ${styles.pulse}`}
              style={place(wheel.confirm)}
              onClick={() => setPhase("idle")}
              aria-label="ยืนยันรับของรางวัล"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
