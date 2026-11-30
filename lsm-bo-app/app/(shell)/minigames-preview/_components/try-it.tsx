"use client";
/* eslint-disable @next/next/no-img-element -- plain <img> layers exported from the Figma pop-up */

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, type CSSProperties } from "react";
import styles from "./game-dialog.module.css";
import { PICKS, PickGame } from "./pick-game";
import type { PickTheme } from "./pick-sound";
import { WHEELS, WheelGame, type WheelKey } from "./wheel-game";

// "ทดลองเล่น" pop-up over the sale page (PK's Figma J0Tge7s9rb2vt0BSqAPN5k, node 41:31222; PK, 24-11-2026).
// One Figma screen per game, 1440 x 900 with the shell's sidebar on the left. Each has: a dark veil, a glow in the
// game's colour, "ทดลองเล่น" and a line about the game, the phone with the game in it, festive art around the phone
// (some behind it, some in front) and, on the right, the list of all eight games with the open one in its colour.
// The art and glows are the Figma layers exported as SVG and drawn on a clear background (public/minigames-preview/popup).
// Every box below is [x, y, width, height] in Figma px on that 1440 x 900 screen; the CSS scales one Figma px to --u.

export type GameKey = WheelKey | PickTheme;
export const isWheel = (g: GameKey): g is WheelKey => g in WHEELS;

type Box = [number, number, number, number];

type PopupData = {
  // the line under "ทดลองเล่น"
  line: string;
  // colour of the game's pill (and its festival tag) in the list
  color: string;
  tagColor?: string;
  // festival tag after the pill (the wheels have none); spelled as in the Figma
  tag?: string;
  glow: Box;
  back?: Box;
  front?: Box;
};

const IMG = (name: string) => `/minigames-preview/popup/${name}.webp`;
const FESTIVE = "ปรับรูปแบบเกมตามเทศกาลได้อย่างไร้จำกัด";
const GLOW: Box = [174, 0, 1266, 900];

// In the Figma's list order
export const GAMES: GameKey[] = ["forest", "space", "vip", "newyear", "christmas", "cny", "halloween", "songkran"];

const POPUP: Record<GameKey, PopupData> = {
  forest: { line: "รูปแบบวงล้อปรับเปลี่ยนหน้าตาได้ ตามความต้องการ", color: "#047005", glow: GLOW, back: [433, 546.5, 333.5, 239.5], front: [546.5, 260, 660.5, 504] },
  space: { line: "เลือกจ่ายรางวัลให้ผู้เล่นได้มากกว่าแค่เครดิต", color: "#5959fe", glow: GLOW, back: [505, 266.5, 781, 546], front: [476, 564, 209, 124] },
  vip: { line: "กำหนดวงล้อให้เฉพาะกลุ่มสมาชิกได้", color: "#ab6003", glow: GLOW, back: [466, 404.5, 649.5, 403] },
  newyear: { line: FESTIVE, color: "#cd8a05", tag: "เทศกาลปีใหม่", glow: [170, 0, 1270, 900], back: [436.5, 623, 841, 230], front: [468, 721, 246, 121.5] },
  christmas: { line: FESTIVE, color: "#52d4ff", tag: "คริสมาส", glow: [171, 0, 1269, 900], back: [425.5, 471, 813.5, 365] },
  cny: { line: FESTIVE, color: "#ca0000", tagColor: "#ff2525", tag: "ตรุษจีน", glow: GLOW, back: [503, 215, 229, 356], front: [991.5, 576, 145, 224] },
  halloween: { line: FESTIVE, color: "#fa7102", tag: "ฮาโลวีน", glow: GLOW, back: [499.5, 257, 721, 429.5] },
  songkran: { line: FESTIVE, color: "#39c2fa", tag: "สงกรานต์", glow: GLOW, back: [312.5, 347.5, 875, 488.5] },
};

const labelOf = (g: GameKey) => (isWheel(g) ? WHEELS[g].label : PICKS[g].label);

const place = ([x, y, w, h]: Box): CSSProperties => ({
  left: `calc(var(--u) * ${x})`,
  top: `calc(var(--u) * ${y})`,
  width: `calc(var(--u) * ${w})`,
  height: `calc(var(--u) * ${h})`,
});

// The phone in the Figma: 303.95 x 622.11 at (686.7, 220). The game fills the frame's clear screen area, with the
// game's iOS status bar on top (PK, 24-11-2026, new screens from Figma node 45:36563); see .screen in game-dialog.module.css.
const PHONE: Box = [686.7, 220, 303.95, 622.11];

type GameDialogProps = {
  game: GameKey | null;
  onSelect: (game: GameKey) => void;
  onClose: () => void;
};

export function GameDialog({ game, ...rest }: GameDialogProps) {
  return <AnimatePresence>{game && <DialogBody key="dialog" game={game} {...rest} />}</AnimatePresence>;
}

function DialogBody({ game, onSelect, onClose }: GameDialogProps & { game: GameKey }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const data = POPUP[game];

  // Escape closes; focus goes to the close button and back to the page afterwards
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [onClose]);

  return (
    <motion.div
      className={styles.veil}
      role="dialog"
      aria-modal="true"
      aria-label={`ทดลองเล่น ${labelOf(game)}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      // a click on the dark area (not on the phone or the list) closes, as before
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={styles.canvas} onClick={(e) => e.target === e.currentTarget && onClose()}>
        {/* glow and art change with the game; they cross-fade when another game is picked from the list */}
        <AnimatePresence initial={false}>
          <motion.div key={game} className={styles.layer} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <img src={IMG(`${game}-glow`)} alt="" className={`${styles.art} ${styles.glow}`} style={place(data.glow)} />
            {data.back && <img src={IMG(`${game}-back`)} alt="" className={styles.art} style={place(data.back)} />}
          </motion.div>
        </AnimatePresence>

        <p className={styles.title}>ทดลองเล่น</p>
        <p className={styles.line}>{data.line}</p>

        <motion.div
          className={styles.phone}
          style={place(PHONE)}
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
        >
          <div className={styles.screen}>
            <div className={styles.game}>
              {isWheel(game) ? <WheelGame key={game} wheel={game} /> : <PickGame key={game} theme={game} />}
            </div>
            <img src={IMG(`${game}-status`)} alt="" className={styles.status} />
          </div>
          <img src={IMG("phone-frame")} alt="" className={styles.frame} />
        </motion.div>

        <AnimatePresence initial={false}>
          {data.front && (
            <motion.img
              key={game}
              src={IMG(`${game}-front`)}
              alt=""
              className={`${styles.art} ${styles.front}`}
              style={place(data.front)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            />
          )}
        </AnimatePresence>

        {/* every game, in the Figma's order; the open one is filled with its colour */}
        <nav className={styles.list} aria-label="เลือกเกมที่จะทดลองเล่น">
          {GAMES.map((g) => {
            const p = POPUP[g];
            const active = g === game;
            return (
              <div key={g} className={styles.row}>
                <button
                  type="button"
                  className={styles.pill}
                  style={active ? { background: p.color } : undefined}
                  aria-pressed={active}
                  onClick={() => onSelect(g)}
                >
                  {labelOf(g)}
                </button>
                {p.tag && (
                  <span className={styles.tag} style={active ? { color: p.tagColor ?? p.color } : undefined}>
                    {p.tag}
                  </span>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Not in the Figma: a close button, so it is clear how to leave (Escape and a click outside also close) */}
      <button ref={closeRef} type="button" className={styles.close} onClick={onClose} aria-label="ปิด">
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </button>
    </motion.div>
  );
}
