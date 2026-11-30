"use client";
/* eslint-disable @next/next/no-img-element -- plain <img> layers placed on the Figma screen */

import { AnimatePresence, motion, useReducedMotion, type TargetAndTransition, type Transition } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BAT_TIMES, BatSwarm, PUMPKIN_BOX } from "./bat-swarm";
import { COUNTDOWN_TIMES, CountdownShow } from "./countdown-show";
import { SPLASH_TIMES, SplashShow } from "./splash-show";
import { FIRECRACKER_TIMES, Firecrackers } from "./firecrackers";
import { SANTA_TIMES, STOCKING_BOX, SantaShow } from "./santa-show";
import styles from "./pick-game.module.css";
import { jingle, reveal, stopAll, unlock, type PickTheme } from "./pick-sound";

// Five "pick one of nine" festival games from PK's Figma (J0Tge7s9rb2vt0BSqAPN5k, node 40:31980; PK, 23-11-2026).
// Each game has three Figma frames:
//   1. the grid of nine items - here every item keeps moving until one is picked
//   2. the screen dimmed with one big picture - here it grows out of the item that was tapped
//   3. the prize screen - here its parts slide up one after another, stacking into the Figma layout
// Every picture is a layer exported from Figma as SVG and drawn at 3x on a clear background (saved at 2x):
//   <theme>-screen  frame 1 without the nine items (from the new phone-mockup screens, without their status bar)
//   <theme>-item    one item (all nine slots show the same picture)
//   <theme>-pick    the big picture of frame 2
//   <theme>-decor / art / title / accent / heading / prizes / button   the parts of frame 3, back to front
//   (accent: art that sits in front of the title - Songkran flags, Christmas stockings, Halloween bats and lanterns,
//   the left-hand CNY lanterns and blossom;
//   PK updated these prize screens in Figma on 23-11-2026)
// Every box below is [x, y, width, height] in Figma px on the 430 x 932 screen.

const W = 430;
const H = 932;
const IMG = (name: string) => `/minigames-preview/pick/${name}.webp`;

type Box = [number, number, number, number];
// How the nine items move while waiting for a tap
type Idle = "hop" | "float" | "swing" | "wiggle" | "bounce";
type PartName = "decor" | "art" | "title" | "accent" | "heading" | "prizes" | "button";

type PickGameData = {
  label: string;
  // PK, 24-11-2026: the new phone-mockup screens (Figma node 45:36563) put an iOS status bar on top and move the whole
  // game page down by this many px (on the 430 x 932 screen); every box below is from the old screens, so it moves too
  dy: number;
  idle: Idle;
  // Figma overlay of frames 2 and 3
  dim: string;
  blur: number;
  items: Box[];
  pick: Box;
  parts: Partial<Record<PartName, Box>>;
  // a special show between frame 2 and frame 3 (PK, 24-11-2026: firecrackers for the red envelope, a pumpkin
  // bursting into bats)
  show?: keyof typeof SHOWS;
  // frame 2 starts as this picture (the box still shut, the bowl still upright) and only becomes <theme>-pick at the
  // show's `open` time, if it has one (PK, 24-11-2026: the New Year box stays shut until the countdown reaches zero;
  // the Songkran bowl stays upright and the show tips it over itself)
  closed?: string;
};

// back to front, which is also the order they slide in
const ORDER: PartName[] = ["decor", "art", "title", "accent", "heading", "prizes", "button"];

// rows of three, left to right
const grid = (x: number[], y: number[], w: number, h: number): Box[] => y.flatMap((yy) => x.map((xx): Box => [xx, yy, w, h]));

export const PICKS: Record<PickTheme, PickGameData> = {
  newyear: {
    label: "กล่องสุ่มรับขวัญปีใหม่",
    dy: 65.8,
    idle: "hop",
    // PK, 24-11-2026: a 3 - 2 - 1 countdown to midnight, then fireworks (countdown-show.tsx); the box that grows
    // is still shut and opens at zero
    show: "countdown",
    closed: "newyear-closed",
    dim: "rgba(0, 0, 0, 0.7)",
    blur: 2,
    items: grid([40, 163, 286], [240.67, 358.67, 476.67], 108.33, 108.67),
    pick: [67, 121, 294.67, 296],
    parts: {
      decor: [0, 0, 427.33, 241],
      art: [85, 82, 261, 247],
      title: [75, 256, 281, 126],
      heading: [150.67, 391, 138, 30.67],
      prizes: [28.33, 444, 399.33, 143],
      button: [138, 615, 173, 42],
    },
  },
  songkran: {
    label: "สาดน้ำลุ้นล้าน",
    dy: 63.8,
    idle: "float",
    // PK, 24-11-2026: the bowl rocks 1 - 2 - 3, throws its water across the sky and it turns into a rainbow
    // (splash-show.tsx); the bowl that grows is the upright one from the nine
    show: "splash",
    closed: "songkran-item",
    dim: "rgba(0, 0, 0, 0.7)",
    blur: 2,
    items: grid([35, 153, 271], [240, 358, 476], 126, 109),
    pick: [32, 85.67, 358, 344],
    parts: {
      art: [73, 67, 294, 220],
      title: [21, 211, 388, 127],
      accent: [0, 0, 430, 134],
      heading: [150.67, 391, 138, 30.67],
      prizes: [15.33, 444, 399.33, 143],
      button: [129, 615, 173, 42],
    },
  },
  christmas: {
    label: "ของขวัญจากซานต้า",
    dy: 63.85,
    idle: "swing",
    show: "santa",
    dim: "rgba(0, 0, 0, 0.7)",
    blur: 2,
    items: grid([36.33, 168.33, 300.33], [237.33, 369.33, 501.33], 87, 111.33),
    // PK, 24-11-2026: the stocking that pops up is the same art as the nine (santa-show.tsx knows where its opening is)
    pick: [STOCKING_BOX.x, STOCKING_BOX.y, STOCKING_BOX.w, STOCKING_BOX.h],
    parts: {
      decor: [0, 0, 430, 236.67],
      art: [100.33, 141, 250, 173],
      title: [69, 269, 292, 98],
      accent: [22.33, 33.33, 407.67, 150],
      heading: [150.67, 391, 138, 30.67],
      prizes: [15.33, 445, 399.33, 143],
      button: [129, 616, 173, 42],
    },
  },
  cny: {
    label: "อั่งเปารับทรัพย์",
    dy: 59.8,
    idle: "wiggle",
    show: "firecrackers",
    dim: "rgba(8, 8, 8, 0.7)",
    blur: 4.05,
    items: grid([47, 171.67, 296.33], [243, 367.67, 492.33], 83.33, 98.67),
    // PK, 24-11-2026: the envelope that pops up is the closed one (the same art as the nine), not the opened one
    pick: [78.15, 96.67, 273.7, 300],
    parts: {
      decor: [79, 0, 346, 367.33],
      art: [92, 140, 245.67, 248],
      title: [65, 297.67, 301.33, 88],
      accent: [0.33, 0, 279, 231.67],
      heading: [138.67, 401, 138, 30.67],
      prizes: [16.33, 454, 399.33, 103],
      button: [126, 580, 173, 42],
    },
  },
  halloween: {
    label: "ฟักทองกุ๊กกู๋",
    dy: 60,
    idle: "bounce",
    show: "bats",
    dim: "rgba(8, 8, 8, 0.7)",
    blur: 4.05,
    items: grid([32.33, 163.33, 294.33], [252.67, 370.67, 488.67], 96.33, 88),
    // PK, 24-11-2026: one pumpkin pops up, the same art as the nine (bat-swarm.tsx knows where its face is)
    pick: [PUMPKIN_BOX.x, PUMPKIN_BOX.y, PUMPKIN_BOX.w, PUMPKIN_BOX.h],
    parts: {
      decor: [0, 0, 430, 448],
      art: [125.67, 146, 243.67, 212.67],
      title: [44, 274, 333, 113],
      accent: [0, 0, 430, 225.33],
      heading: [151.67, 407, 138, 30.67],
      prizes: [29.33, 460, 399.33, 103],
      button: [139, 586, 173, 42],
    },
  },
};

// Each show draws on a canvas over the game; its times say when to hide the frame 2 picture and when the prize comes
const SHOWS = {
  firecrackers: { times: FIRECRACKER_TIMES, View: Firecrackers },
  bats: { times: BAT_TIMES, View: BatSwarm },
  santa: { times: SANTA_TIMES, View: SantaShow },
  countdown: { times: COUNTDOWN_TIMES, View: CountdownShow },
  splash: { times: SPLASH_TIMES, View: SplashShow },
};

const place = ([x, y, w, h]: Box, dy = 0): CSSProperties => ({
  left: `${(x / W) * 100}%`,
  top: `${((y + dy) / H) * 100}%`,
  width: `${(w / W) * 100}%`,
  height: `${(h / H) * 100}%`,
});

// Each festival's items move in their own way; the delay staggers the nine so they never move in step
const IDLE: Record<Idle, { animate: TargetAndTransition; origin: string; duration: number }> = {
  hop: { animate: { y: ["0%", "-7%", "0%", "0%"], rotate: [0, -4, 3, 0] }, origin: "50% 100%", duration: 1.5 },
  float: { animate: { y: ["0%", "-5%", "0%"], rotate: [-2, 2, -2] }, origin: "50% 50%", duration: 2.4 },
  swing: { animate: { rotate: [-6, 6, -6] }, origin: "50% 0%", duration: 1.8 },
  wiggle: { animate: { rotate: [0, -7, 7, -5, 4, 0, 0, 0], scale: [1, 1.04, 1.04, 1.02, 1.02, 1, 1, 1] }, origin: "50% 60%", duration: 2 },
  bounce: { animate: { y: ["0%", "0%", "-9%", "0%"], scaleY: [1, 0.9, 1.05, 1], scaleX: [1, 1.08, 0.97, 1] }, origin: "50% 100%", duration: 1.2 },
};

// On the prize screen the pictures at the top keep moving after they land (PK, 23-11-2026):
// the hanging New Year baubles swing, other backdrops drift, the main picture floats, the title breathes
const LOOP: Partial<Record<PartName, (idle: Idle) => { animate: TargetAndTransition; origin: string; duration: number }>> = {
  decor: (idle) =>
    idle === "hop"
      ? { animate: { rotate: [-1.5, 1.5, -1.5] }, origin: "50% 0%", duration: 3.2 }
      : // these backdrops touch the top edge, so they only breathe from it (moving up would open a gap)
        { animate: { scale: [1, 1.02, 1] }, origin: "50% 0%", duration: 3.4 },
  art: () => ({ animate: { y: ["0%", "-3.5%", "0%"], rotate: [-1.5, 1.5, -1.5] }, origin: "50% 60%", duration: 2.6 }),
  title: () => ({ animate: { scale: [1, 1.05, 1] }, origin: "50% 50%", duration: 1.8 }),
  // flags, stockings and lanterns hang from the top edge, so they sway from there
  accent: () => ({ animate: { rotate: [-1.2, 1.2, -1.2] }, origin: "50% 0%", duration: 2.8 }),
};

type Phase = "idle" | "picked" | "prize";

const FLY = 0.75; // seconds for the item to fly to the middle and turn into the frame 2 picture
const HOLD = 2100; // ms from the tap until the prize screen
const STAGGER = 0.16; // seconds between the prize parts

export function PickGame({ theme }: { theme: PickTheme }) {
  const game = PICKS[theme];
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("idle");
  const [picked, setPicked] = useState<number | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  // the show (firecrackers, bats): when it started (performance.now() clock), and whether its smoke now hides the picture
  const [showAt, setShowAt] = useState<number | null>(null);
  const [covered, setCovered] = useState(false);
  const [opened, setOpened] = useState(false);
  const screenRef = useRef<HTMLDivElement>(null);
  const pickRef = useRef<HTMLImageElement>(null);
  const show = game.show && !reduce ? SHOWS[game.show] : null;

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      stopAll();
    },
    [],
  );

  // at: the tap's event.timeStamp, on the same clock as performance.now() and requestAnimationFrame
  function pick(i: number, at: number) {
    if (phase !== "idle") return;
    unlock();
    reveal(theme);
    setPicked(i);
    setPhase("picked");
    if (show) {
      setShowAt(at);
      timers.current.push(setTimeout(() => setCovered(true), show.times.pickFade * 1000));
      if (game.closed && "open" in show.times) timers.current.push(setTimeout(() => setOpened(true), show.times.open * 1000));
    }
    timers.current.push(
      setTimeout(
        () => {
          setPhase("prize");
          jingle(theme);
        },
        reduce ? 600 : show ? show.times.prize * 1000 : HOLD,
      ),
    );
  }

  function again() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    stopAll();
    setPhase("idle");
    setPicked(null);
    setShowAt(null);
    setCovered(false);
    setOpened(false);
  }

  // How far the tapped item is from the frame 2 picture, as translate % of each element's own size
  const from = picked === null ? null : game.items[picked];
  const [px, py, pw, ph] = game.pick;
  const flight = from && {
    // item centre -> picture centre, in % of the item's size
    itemTo: {
      x: `${((px + pw / 2 - (from[0] + from[2] / 2)) / from[2]) * 100}%`,
      y: `${((py + ph / 2 - (from[1] + from[3] / 2)) / from[3]) * 100}%`,
      scale: (pw / from[2]) * 0.8,
    },
    // picture starts on the item, in % of the picture's size
    pickFrom: {
      x: `${((from[0] + from[2] / 2 - (px + pw / 2)) / pw) * 100}%`,
      y: `${((from[1] + from[3] / 2 - (py + ph / 2)) / ph) * 100}%`,
      scale: from[2] / pw,
    },
  };
  const fly: Transition = reduce ? { duration: 0 } : { duration: FLY, ease: [0.22, 1, 0.36, 1] };
  const idle = IDLE[game.idle];
  const parts = ORDER.filter((n) => game.parts[n]);

  return (
    <div className={styles.screen} ref={screenRef}>
      <img src={IMG(`${theme}-screen`)} alt="" className={styles.fill} />

      {/* Frame 1: nine items, always moving until one is tapped */}
      {game.items.map((box, i) => (
        <motion.button
          key={i}
          type="button"
          className={styles.item}
          style={{ ...place(box, game.dy), transformOrigin: idle.origin, opacity: picked === i ? 0 : 1 }}
          onClick={(e) => pick(i, e.timeStamp)}
          disabled={phase !== "idle"}
          aria-label={`เลือกชิ้นที่ ${i + 1}`}
          animate={reduce || phase !== "idle" ? undefined : idle.animate}
          transition={{ duration: idle.duration, repeat: Infinity, ease: "easeInOut", delay: (i * 0.37) % idle.duration }}
          whileHover={phase === "idle" && !reduce ? { scale: 1.08 } : undefined}
          whileTap={phase === "idle" ? { scale: 0.92 } : undefined}
        >
          <img src={IMG(`${theme}-item`)} alt="" />
        </motion.button>
      ))}

      <AnimatePresence>
        {phase !== "idle" && (
          <motion.div
            key="dim"
            className={styles.dim}
            style={{ background: game.dim, backdropFilter: `blur(${game.blur}px)`, WebkitBackdropFilter: `blur(${game.blur}px)` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.3 }}
          />
        )}
      </AnimatePresence>

      {/* Frame 2: the tapped item flies to the middle and turns into the big picture */}
      <AnimatePresence>
        {phase === "picked" && from && flight && [
          <motion.div
            key="item"
            className={styles.flyer}
            style={place(from, game.dy)}
            initial={{ x: "0%", y: "0%", scale: 1, opacity: 1 }}
            animate={{ ...flight.itemTo, opacity: [1, 1, 0] }}
            transition={{ ...fly, opacity: { ...fly, times: [0, 0.5, 1] } }}
          >
            <img src={IMG(`${theme}-item`)} alt="" />
          </motion.div>,
          <motion.div
            key="pick"
            className={styles.flyer}
            style={place(game.pick, game.dy)}
            initial={{ ...flight.pickFrom, opacity: 0 }}
            animate={{ x: "0%", y: "0%", scale: reduce ? 1 : [flight.pickFrom.scale, 1.08, 1], opacity: [0, 0.6, 1] }}
            exit={{ opacity: 0, scale: 1.12, transition: { duration: reduce ? 0 : 0.3 } }}
            transition={{ ...fly, scale: reduce ? { duration: 0 } : { duration: FLY + 0.25, times: [0, 0.75, 1], ease: "easeOut" } }}
          >
            {/* under the firecracker smoke the envelope fades away */}
            <motion.img
              ref={pickRef}
              src={IMG(game.closed && !opened ? game.closed : `${theme}-pick`)}
              style={game.closed && !opened ? { objectFit: "contain" } : undefined}
              alt=""
              animate={{ opacity: covered ? 0 : 1 }}
              transition={{ duration: 0.45 }}
            />
          </motion.div>,
        ]}
      </AnimatePresence>

      {/* Chinese New Year: firecrackers drop in, go off one by one and smoke out the envelope.
          Halloween: the pumpkin shakes and glows, blows up, and bats fly out everywhere.
          Christmas: night falls, Santa's sleigh crosses the moon and its gold glitter pours into the stocking, which bursts.
          New Year: a clock counts down 3 - 2 - 1 over a night city, then the box shoots up fireworks.
          Songkran: the bowl rocks 1 - 2 - 3 and throws its water across a sunny sky, where it becomes a rainbow.
          Then the prize. */}
      {show && showAt !== null && phase !== "idle" && <show.View dy={game.dy} startedAt={showAt} shake={screenRef} pick={pickRef} />}

      {/* Frame 3: the prize screen builds up, each part sliding up after the one before */}
      {phase === "prize" && (
        <>
          {parts.map((name, i) => {
            const loop = LOOP[name]?.(game.idle);
            return (
              <motion.div
                key={name}
                className={styles.part}
                style={place(game.parts[name]!, game.dy)}
                initial={reduce ? false : { opacity: 0, y: 70, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  delay: reduce ? 0 : i * STAGGER,
                  y: { type: "spring", stiffness: 260, damping: 22, delay: reduce ? 0 : i * STAGGER },
                  opacity: { duration: 0.3, delay: reduce ? 0 : i * STAGGER },
                }}
              >
                {/* PK, 23-11-2026: the pictures at the top keep moving once they have landed */}
                <motion.img
                  src={IMG(`${theme}-${name}`)}
                  alt=""
                  className={styles.fill}
                  style={{ transformOrigin: loop?.origin }}
                  animate={reduce || !loop ? undefined : loop.animate}
                  transition={{ duration: loop?.duration, repeat: Infinity, ease: "easeInOut", delay: i * STAGGER + 0.7 }}
                />
              </motion.div>
            );
          })}
          <motion.button
            type="button"
            className={styles.confirm}
            style={place(game.parts.button!, game.dy)}
            onClick={again}
            aria-label="ยืนยันรับของรางวัล"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reduce ? 0 : parts.length * STAGGER + 0.2 }}
          />
          <span role="status" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
            ยินดีด้วย คุณได้รับรางวัลจาก{game.label}
          </span>
        </>
      )}
    </div>
  );
}
