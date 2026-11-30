"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import styles from "./play-phone.module.css";

// Festival themes of the same "pick one of nine" game (PK, 22-11-2026). Figma only has the grid screen
// for these three, so the reveal and the prize pop-up below are drawn here, not PK's design.
// Swap in the real pick / result screens (like the gold box game in play-phone.tsx) when they are exported.
// Positions are in source px of the 1075 x 2180 screen; all three grids share one layout.
const SRC_W = 1075;
const SRC_H = 2180;
const pctX = (v: number) => `${(v / SRC_W) * 100}%`;
const pctY = (v: number) => `${(v / SRC_H) * 100}%`;
const COLS = [222, 534, 846];
const ROWS = [724, 1032, 1340];
const TILE = { w: 250, h: 250 };
const SHOW = { cx: 538, cy: 760, scale: 2.4 }; // where the picked item ends up, enlarged
// The tile is a square cut from the grid picture; fading its corners hides the square of background around the item
const SOFT_EDGE = { WebkitMaskImage: "radial-gradient(circle, #000 56%, transparent 72%)", maskImage: "radial-gradient(circle, #000 56%, transparent 72%)" };

export type FestivalTheme = "songkran" | "halloween" | "krathong";

// The prize is an example (the wheel's own slices use the same "เครดิต" wording)
const THEMES: Record<FestivalTheme, { accent: string; glow: string }> = {
  songkran: { accent: "#1fb6d9", glow: "rgba(126, 230, 255, 0.9)" },
  halloween: { accent: "#f08a1c", glow: "rgba(255, 170, 70, 0.9)" },
  krathong: { accent: "#e8589c", glow: "rgba(255, 150, 200, 0.9)" },
};

type Phase = "grid" | "shake" | "open" | "result";

export function FestivalPickGame({ theme }: { theme: FestivalTheme }) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("grid");
  const [picked, setPicked] = useState<{ cx: number; cy: number } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const grid = `/minigames-preview/play/${theme}-grid.webp`;
  const { accent, glow } = THEMES[theme];

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, reduce ? 0 : ms));

  function pick(cx: number, cy: number) {
    if (phase !== "grid") return;
    setPicked({ cx, cy });
    setPhase("shake");
    later(750, () => setPhase("open"));
    later(1500, () => setPhase("result"));
  }

  function reset() {
    timers.current.forEach(clearTimeout);
    setPhase("grid");
    setPicked(null);
  }

  // How far the picked tile travels to the centre, in % of its own size
  const fly = picked
    ? { x: `${((SHOW.cx - picked.cx) / TILE.w) * 100}%`, y: `${((SHOW.cy - picked.cy) / TILE.h) * 100}%` }
    : { x: "0%", y: "0%" };
  const opened = phase === "open" || phase === "result";

  return (
    <div className={styles.layers}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={grid} alt="" className={styles.layer} />

      {phase === "grid" &&
        ROWS.flatMap((cy) =>
          COLS.map((cx) => (
            <button
              key={`${cx}-${cy}`}
              type="button"
              aria-label="เลือกชิ้นนี้"
              className={styles.hit}
              style={{ left: pctX(cx - TILE.w / 2), top: pctY(cy - TILE.h / 2), width: pctX(TILE.w), height: pctY(TILE.h) }}
              onClick={() => pick(cx, cy)}
            />
          )),
        )}

      {/* The rest of the screen dims while the picked item is shown */}
      <AnimatePresence>
        {opened && <motion.div key="dim" className={styles.dim} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} />}
      </AnimatePresence>

      <AnimatePresence>
        {opened && (
          <motion.span
            key="burst"
            className={styles.burst}
            style={{ left: pctX(SHOW.cx), top: pctY(SHOW.cy), background: `radial-gradient(circle, #fff 0%, ${glow} 35%, transparent 70%)` }}
            initial={{ opacity: 0.95, scale: 0.2 }}
            animate={{ opacity: 0.55, scale: 2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>

      {/* The picked tile: a copy cut from the grid. It shakes in place, then flies to the centre and grows. */}
      {picked && phase !== "grid" && (
        <motion.div
          className={styles.tile}
          style={{ left: pctX(picked.cx - TILE.w / 2), top: pctY(picked.cy - TILE.h / 2), width: pctX(TILE.w), height: pctY(TILE.h), zIndex: 6, ...SOFT_EDGE }}
          initial={{ rotate: 0, scale: 1, x: "0%", y: "0%" }}
          animate={
            phase === "shake"
              ? { rotate: [0, -9, 9, -7, 7, -4, 4, 0], scale: [1, 1.08, 1.08, 1.1, 1.1, 1.12, 1.12, 1.12] }
              : { ...fly, scale: SHOW.scale, rotate: 0 }
          }
          transition={phase === "shake" ? { duration: 0.7, ease: "easeInOut" } : { type: "spring", stiffness: 220, damping: 20 }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={grid}
            alt=""
            style={{
              position: "absolute",
              width: `${(SRC_W / TILE.w) * 100}%`,
              left: `${(-(picked.cx - TILE.w / 2) / TILE.w) * 100}%`,
              top: `${(-(picked.cy - TILE.h / 2) / TILE.h) * 100}%`,
            }}
          />
        </motion.div>
      )}

      <AnimatePresence>
        {phase === "result" && (
          <motion.div
            key="prize"
            className={styles.prize}
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
          >
            <span className={styles.prizeHead}>ยินดีด้วย!</span>
            <span className={styles.prizeLabel}>รางวัลที่คุณได้รับ</span>
            <strong className={styles.prizeValue} style={{ color: accent }}>
              +100 เครดิต
            </strong>
            <button type="button" className={styles.prizeBtn} style={{ background: accent }} onClick={reset}>
              เล่นอีกครั้ง
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {phase === "grid" && <span className={styles.hint}>แตะเลือก 1 ชิ้น</span>}
    </div>
  );
}
