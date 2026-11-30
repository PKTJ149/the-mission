"use client";
/* eslint-disable @next/next/no-img-element -- plain <img>, like the rest of the app */

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useMounted } from "@/lib/use-mounted";
import phone from "./mission-video.module.css";
import styles from "./live-screen.module.css";

// "ลองกดหน้าภารกิจจริง" (PK, 30-11-2026, Figma PK-secondbrain "Section 7"): a pop-up with the player's missions page
// in a phone and four festival themes to switch between. Each theme is PK's full "Mission Home Page" design
// (public/missions-preview/themes/page-*.jpg, 430 x 2111 at 2x) that scrolls inside the phone, with its own
// decorations around the phone. Pictures of the page; the earlier version showed the live wallet-app page instead.
// Only sub-mission 1 (Daily Login) can be played (PK, 30-11-2026): real buttons sit on the picture's เช็คอิน and
// รับรางวัล; checking in fills the count and the bar, and claiming opens PK's "Mission Complete" pop-up
// (Figma PK-secondbrain node 128:256028).

type Deco = {
  id: string;
  src: string;
  // box, in phone heights from the phone's top-left corner (from the Figma frames)
  x: number;
  y: number;
  w: number;
  h: number;
  // a turned picture: its own size inside the box, and the turn
  iw?: number;
  ih?: number;
  tf?: string;
  // a picture larger than its box (blurred glows) or a crop of a sheet (the bats)
  img?: CSSProperties;
  front?: boolean;
};

// Daily Login card on the theme's page picture, in Figma px of the 430 px page (measured from the pictures):
// top of the เช็คอิน and รับรางวัล buttons, and the colours to draw its later states with.
type Daily = {
  top: number;
  rewardTop: number;
  // a working button: fill and text (the picture's เช็คอิน), and a used one (the picture's greyed รับรางวัล)
  on: [string, string];
  off: [string, string];
  // card body behind the count, and the empty bar
  card: string;
  // the reward pop-up's button fill / text and its band lines, in the theme's colour (PK, 30-11-2026); Christmas
  // keeps the Figma pop-up's red
  reward?: { btn: string; ink: string; line: string };
};

type Step = "idle" | "checked" | "popup" | "claimed";

type Theme = {
  key: string;
  name: string;
  page: string;
  daily: Daily;
  // the chosen pill: fill, edge and text colour from Figma
  pill: { bg: string; edge: string; edgeWidth: number; ink: string };
  decos: Deco[];
};

const T = "/missions-preview/themes/";
const BAT: CSSProperties = { position: "absolute", height: "690.16%", left: "-69.11%", top: "-236.89%", width: "229.73%", maxWidth: "none" };

const THEMES: Theme[] = [
  {
    key: "xmas",
    // Figma spells it "คริสมาส"
    name: "คริสต์มาส",
    page: T + "page-xmas.jpg",
    daily: { top: 923.5, rewardTop: 988, on: ["#cc0100", "#ffffff"], off: ["#202054", "#495784"], card: "#01265d", reward: { btn: "#ce0000", ink: "#ffffff", line: "#f9141b" } },
    pill: { bg: "#012c6c", edge: "#06ddfe", edgeWidth: 2, ink: "#01eeff" },
    decos: [
      { id: "tree", src: T + "tree.webp", x: 0.3408, y: 0.4166, w: 0.4836, h: 0.5559 },
      { id: "snowman", src: T + "snowman.webp", x: -0.182, y: 0.658, w: 0.2572, h: 0.2768, front: true },
    ],
  },
  {
    key: "cny",
    name: "ตรุษจีน",
    page: T + "page-cny.jpg",
    daily: { top: 919, rewardTop: 984, on: ["#ffcba9", "#360000"], off: ["#520201", "#773a37"], card: "#3a0000" },
    pill: { bg: "#8e0100", edge: "#ff5f5f", edgeWidth: 1, ink: "#ffd0d0" },
    decos: [{ id: "lanterns", src: T + "lanterns.webp", x: 0.4474, y: 0.0062, w: 0.5225, h: 0.6804, tf: "scaleX(-1)", front: true }],
  },
  {
    key: "songkran",
    name: "สงกรานต์",
    page: T + "page-songkran.jpg",
    daily: { top: 922, rewardTop: 987, on: ["#8aeee4", "#0f0100"], off: ["#1c6c6b", "#003234"], card: "#004a4d" },
    pill: { bg: "#02777d", edge: "#7fffe3", edgeWidth: 1, ink: "#1dffe5" },
    decos: [
      { id: "splashA", src: T + "splash.webp", x: 0.2392, y: -0.0054, w: 0.7486, h: 0.75, iw: 0.5957, ih: 0.464, tf: "rotate(45.46deg)" },
      { id: "splashB", src: T + "splash.webp", x: -0.4835, y: 0.3748, w: 0.7656, h: 0.7671, iw: 0.6092, ih: 0.4746, tf: "rotate(134.54deg) scaleY(-1)" },
    ],
  },
  {
    key: "halloween",
    name: "ฮาโลวีน",
    page: T + "page-halloween.jpg",
    daily: { top: 937.5, rewardTop: 1003.5, on: ["#f97101", "#000000"], off: ["#572528", "#2e000a"], card: "#2a1236" },
    pill: { bg: "#42067d", edge: "#c9a6ff", edgeWidth: 1, ink: "#b96dff" },
    decos: [
      { id: "moonGlow", src: T + "moon-glow.svg", x: -0.0507, y: 0.0496, w: 0.9763, h: 0.8533, img: { position: "absolute", left: "-6.58%", top: "-7.53%", width: "113.16%", height: "115.06%", maxWidth: "none" } },
      { id: "moon", src: T + "moon.svg", x: 0.2481, y: 0.0248, w: 0.5825, h: 0.5825, img: { position: "absolute", left: "-1.57%", top: "-1.57%", width: "103.14%", height: "103.14%", maxWidth: "none" } },
      { id: "bat1", src: T + "bats.png", x: 0.4833, y: -0.014, w: 0.4293, h: 0.2017, img: BAT },
      { id: "bat2", src: T + "bats.png", x: 0.7411, y: 0.356, w: 0.1262, h: 0.0593, img: BAT },
      { id: "bat3", src: T + "bats.png", x: 0.4833, y: 0.2697, w: 0.1834, h: 0.0863, img: BAT },
      { id: "pumpkin", src: T + "pumpkin.webp", x: -0.3215, y: 0.6656, w: 0.4369, h: 0.3686, iw: 0.422, ih: 0.3506, tf: "rotate(-2.5deg)", front: true },
    ],
  },
];

// fontClassName: the sale page's font variables; the pop-up is rendered into <body>, outside the page that sets them
export function LiveScreen({ open, onClose, fontClassName }: { open: boolean; onClose: () => void; fontClassName: string }) {
  const mounted = useMounted();
  if (!mounted) return null;
  // rendered into <body>, so it covers the whole window (the sale page is a size container)
  return createPortal(<AnimatePresence>{open && <Dialog key="live" onClose={onClose} fontClassName={fontClassName} />}</AnimatePresence>, document.body);
}

function Dialog({ onClose, fontClassName }: { onClose: () => void; fontClassName: string }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [key, setKey] = useState(THEMES[0].key);
  const theme = THEMES.find((t) => t.key === key) ?? THEMES[0];
  // the Daily Login run-through; starts again on every theme
  const [step, setStep] = useState<Step>("idle");
  const reduce = useReducedMotion();

  // Esc closes; the close button gets the focus, and it goes back to the page afterwards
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

  function choose(next: string) {
    setKey(next);
    setStep("idle");
    scrollRef.current?.scrollTo({ top: 0 });
  }

  const decos = (front: boolean) => (
    <AnimatePresence mode="popLayout">
      {theme.decos
        .filter((d) => !!d.front === front)
        .map((d, i) => (
          <motion.span
            key={theme.key + d.id}
            className={`${styles.deco} ${front ? styles.front : ""} ${d.img === BAT ? styles.crop : ""}`}
            style={{ "--x": d.x, "--y": d.y, "--w": d.w, "--h": d.h } as CSSProperties}
            initial={reduce ? false : { opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.18 } }}
            transition={{ type: "spring", stiffness: 260, damping: 20, delay: reduce ? 0 : i * 0.06 }}
            aria-hidden
          >
            {d.iw ? (
              <span className={styles.turn} style={{ "--iw": d.iw, "--ih": d.ih, transform: d.tf } as CSSProperties}>
                <img src={d.src} alt="" />
              </span>
            ) : (
              <img src={d.src} alt="" style={d.img ?? { transform: d.tf }} />
            )}
          </motion.span>
        ))}
    </AnimatePresence>
  );

  return (
    <motion.div
      className={`${styles.veil} ${fontClassName}`}
      role="dialog"
      aria-modal="true"
      aria-label="ลองกดหน้าภารกิจจริง"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      {/* snow over the pop-up's background on the Christmas theme (PK, 30-11-2026), behind the phone and words */}
      <AnimatePresence>{theme.key === "xmas" && !reduce && <Snow key="snow" />}</AnimatePresence>
      <div className={styles.layout} onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className={styles.side}>
          <div className={styles.pills} role="radiogroup" aria-label="ธีมเทศกาล">
            {THEMES.map((t) => {
              const on = t.key === key;
              const style = on ? ({ background: t.pill.bg, borderColor: t.pill.edge, borderWidth: t.pill.edgeWidth, color: t.pill.ink } as CSSProperties) : undefined;
              return (
                <button key={t.key} type="button" role="radio" aria-checked={on} className={`${styles.pill} ${on ? styles.pillOn : ""}`} style={style} onClick={() => choose(t.key)}>
                  {t.name}
                </button>
              );
            })}
          </div>
          <div className={styles.text}>
            <p className={styles.title}>ลองกดหน้าภารกิจจริง</p>
            <p className={styles.line}>หน้าเดียวกับที่ลูกค้าเห็นบนมือถือ กดดูภารกิจ เปิดรายละเอียด แล้วลองรับรางวัลได้เลย</p>
            <p className={styles.hint}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10" />
                <path d="M12 9.5a1.5 1.5 0 0 1 3 0V11M15 10.5a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1-6 6h-.6a6 6 0 0 1-4.6-2.2L4.2 15.6a1.6 1.6 0 0 1 2.4-2.1L9 15.5" />
              </svg>
              ข้อมูลในหน้านี้เป็นตัวอย่าง
            </p>
          </div>
        </div>

        <motion.div
          className={styles.stand}
          initial={reduce ? false : { opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
        >
          {decos(false)}
          <div className={phone.phone}>
            <div className={`${phone.screen} ${styles.screen}`}>
              {/* the page's own status bar (its top 61 px) stays put while the rest scrolls */}
              <span className={styles.status} style={{ backgroundImage: `url(${theme.page})` }} aria-hidden />
              <div className={styles.scroll} ref={scrollRef} tabIndex={0} aria-label={`หน้าภารกิจ ธีม${theme.name} เลื่อนดูได้`}>
                <div className={styles.pageBox}>
                  <img key={theme.page} src={theme.page} alt={`หน้าภารกิจของผู้เล่น ธีม${theme.name}`} className={styles.page} width={860} height={4222} />
                  <DailyLogin daily={theme.daily} step={step} onCheckIn={() => setStep("checked")} onClaim={() => setStep("popup")} />
                </div>
              </div>
              <AnimatePresence>{step === "popup" && <RewardPopup key="reward" daily={theme.daily} onConfirm={() => setStep("claimed")} />}</AnimatePresence>
            </div>
            <span className={phone.island} aria-hidden />
          </div>
          {decos(true)}
        </motion.div>
      </div>

      <button ref={closeRef} type="button" className={styles.close} onClick={onClose} aria-label="ปิด">
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </button>
    </motion.div>
  );
}

// Live buttons over the picture's Daily Login card. Untouched, they are see-through, so the picture shows; after
// เช็คอิน they draw the card's next states: 1/1, a full bar, a used เช็คอิน and a working รับรางวัล.
function DailyLogin({ daily, step, onCheckIn, onClaim }: { daily: Daily; step: Step; onCheckIn: () => void; onClaim: () => void }) {
  const done = step !== "idle";
  const vars = {
    "--top": daily.top,
    "--rtop": daily.rewardTop,
    "--on": daily.on[0],
    "--on-ink": daily.on[1],
    "--off": daily.off[0],
    "--off-ink": daily.off[1],
    "--card": daily.card,
  } as CSSProperties;
  const claim = step === "claimed" ? styles.off : done ? styles.on : styles.ghost;
  return (
    <div className={styles.daily} style={vars}>
      {done && (
        <>
          <span className={styles.count}>1/1 ครั้ง</span>
          <span className={styles.fill} aria-hidden />
        </>
      )}
      <button type="button" className={`${styles.act} ${styles.checkIn} ${done ? styles.off : styles.ghost}`} disabled={done} onClick={onCheckIn}>
        {done ? "เช็คอินแล้ว" : <span className={styles.hidden}>เช็คอิน</span>}
      </button>
      <button type="button" className={`${styles.act} ${styles.claim} ${claim}`} disabled={step !== "checked"} onClick={onClaim}>
        {step === "claimed" ? "รับแล้ว" : done ? "รับรางวัล" : <span className={styles.hidden}>รับรางวัล</span>}
      </button>
    </div>
  );
}

const ART = "/missions-preview/reward/mission-complete.webp";
const REWARDS = [
  { icon: "/missions-preview/reward/coin-5.svg", text: "+100 ฿" },
  { icon: "/missions-preview/reward/coin-4.png", text: "+100 pt" },
];

// The six trumpets in the picture, cut out of it (public/missions-preview/reward/trumpet-*.webp) so they can be
// blown (PK, 30-11-2026): box in Figma px of the 376 x 440 picture, the pivot at the mouthpiece (% of the box),
// the bell's centre and which way it faces (deg, 0 = right), and a delay so they don't all blow together.
const TRUMPETS = [
  { id: "l-top", x: 78.7, y: 113.3, w: 45.3, h: 43.3, ox: 88.2, oy: 81.5, bx: 92.0, by: 126.0, face: 228, delay: 0 },
  { id: "l-mid", x: 94.0, y: 145.3, w: 58.0, h: 45.3, ox: 90.8, oy: 80.9, bx: 104.7, by: 160.0, face: 200, delay: 0.18 },
  { id: "l-low", x: 58.0, y: 154.0, w: 90.0, h: 52.0, ox: 94.8, oy: 75.6, bx: 69.3, by: 180.0, face: 186, delay: 0.36 },
  { id: "r-top", x: 258.7, y: 113.3, w: 45.3, h: 43.3, ox: 11.8, oy: 81.5, bx: 290.7, by: 126.0, face: 312, delay: 0.09 },
  { id: "r-mid", x: 230.7, y: 145.3, w: 58.0, h: 45.3, ox: 9.2, oy: 80.9, bx: 278.0, by: 160.0, face: 340, delay: 0.27 },
  { id: "r-low", x: 234.7, y: 154.0, w: 90.0, h: 52.0, ox: 5.2, oy: 75.6, bx: 313.3, by: 180.0, face: 354, delay: 0.45 },
];

// Confetti for the burst: the same pieces every time (a small seeded generator, not Math.random), in the
// picture's gold, red and white. x / y in px from the target, fall = how far each drops after it peaks.
// Snowflakes: the same ones every time (seeded, not Math.random). left in % of the window; size in px; fall time and
// delay in s (the first ones start right away, so it begins snowing as the pop-up opens); drift = sideways sway in px.
const FLAKES = (() => {
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: 120 }, (_, i) => {
    const size = 2 + rnd() * 5;
    return {
      left: rnd() * 100,
      size,
      time: 7 + rnd() * 7 - size * 0.4,
      delay: (i / 120) * 6 + rnd() * 0.8,
      drift: (rnd() - 0.5) * 120,
      opacity: 0.45 + rnd() * 0.5,
      blur: size > 5.5 ? 1 : 0,
    };
  });
})();

function Snow() {
  return (
    <motion.div
      className={styles.snow}
      aria-hidden
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.4 } }}
      transition={{ duration: 0.6 }}
    >
      {FLAKES.map((f, i) => (
        <i
          key={i}
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              filter: f.blur ? "blur(1px)" : undefined,
              animationDuration: `${f.time}s`,
              animationDelay: `${f.delay}s`,
              "--drift": `${f.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </motion.div>
  );
}

const CONFETTI = (() => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const colors = ["#ffd66b", "#f5b42a", "#fff3c4", "#e8343a", "#ffffff"];
  return Array.from({ length: 28 }, (_, i) => {
    const angle = (i / 28) * Math.PI * 2 + rnd() * 0.4;
    const dist = 90 + rnd() * 120;
    return {
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist * 0.8 - 30,
      fall: 60 + rnd() * 70,
      spin: (rnd() - 0.5) * 720,
      time: 1.3 + rnd() * 0.6,
      w: 6 + rnd() * 5,
      h: 8 + rnd() * 8,
      round: rnd() < 0.3,
      color: colors[i % colors.length],
    };
  });
})();

// PK's "Mission Complete" pop-up inside the phone (Figma node 128:256028), with Daily Login's two rewards
// (the Figma frame lists the main mission's five).
function RewardPopup({ daily, onConfirm }: { daily: Daily; onConfirm: () => void }) {
  const colours = daily.reward ?? { btn: daily.on[0], ink: daily.on[1], line: daily.on[0] };
  const okRef = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => okRef.current?.focus(), []);
  return (
    <motion.div
      className={styles.reward}
      style={{ "--brand": colours.btn, "--brand-ink": colours.ink, "--brand-line": colours.line } as CSSProperties}
      role="dialog"
      aria-label="ภารกิจสำเร็จ"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      transition={{ duration: 0.25 }}
    >
      {/* the picture (PK, 30-11-2026: "ทำ animation รูป"): light rays turning behind it, a pop-in with a little
          turn, a burst of confetti from the target, a shine sweeping across it, then a slow float */}
      <div className={styles.rewardArt}>
        <motion.span
          className={styles.rays}
          aria-hidden
          initial={reduce ? false : { opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
        />
        <motion.div
          className={styles.artPop}
          initial={reduce ? false : { opacity: 0, scale: 0.3, rotate: -8, y: "-12%" }}
          animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 13, delay: 0.05 }}
        >
          <div className={styles.artFloat}>
            <img src={ART} alt="Mission Complete" className={styles.artImg} />
            {TRUMPETS.map((t) => {
              const vars = { "--x": t.x, "--y": t.y, "--w": t.w, "--h": t.h, "--bx": t.bx, "--by": t.by, "--d": `${t.delay}s` };
              return (
                <span key={t.id} aria-hidden>
                  <span
                    className={styles.trumpet}
                    style={{ ...vars, transformOrigin: `${t.ox}% ${t.oy}%`, "--tilt": t.id.startsWith("l") ? "3deg" : "-3deg" } as CSSProperties}
                  >
                    <img src={`/missions-preview/reward/trumpet-${t.id}.webp`} alt="" />
                  </span>
                  <span className={styles.wave} style={{ ...vars, transform: `rotate(${t.face}deg)` } as CSSProperties}>
                    <i />
                    <i />
                    <i />
                  </span>
                </span>
              );
            })}
            <span className={styles.artShine} style={{ "--art": `url(${ART})` } as CSSProperties} aria-hidden />
          </div>
        </motion.div>
        {!reduce && (
          <span className={styles.burst} aria-hidden>
            {CONFETTI.map((c, i) => (
              <motion.i
                key={i}
                style={{ background: c.color, width: c.w, height: c.h, borderRadius: c.round ? "50%" : 1 }}
                initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 0.4 }}
                animate={{ x: c.x, y: [0, c.y, c.y + c.fall], rotate: c.spin, opacity: [1, 1, 0], scale: 1 }}
                transition={{ duration: c.time, delay: 0.25, ease: "easeOut", times: [0, 0.45, 1] }}
              />
            ))}
          </span>
        )}
      </div>
      <motion.div
        className={styles.rewardBody}
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className={styles.rewardTitle}>รางวัลที่ได้รับ</p>
        <div className={styles.rewardBand}>
          <div className={styles.rewardList}>
            {REWARDS.map((r, i) => (
              <motion.span
                key={r.text}
                className={styles.rewardItem}
                initial={reduce ? false : { opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 380, damping: 15, delay: 0.5 + i * 0.12 }}
              >
                <img src={r.icon} alt="" className={r.icon.endsWith(".svg") ? styles.coin5 : styles.coin4} />
                {r.text}
              </motion.span>
            ))}
          </div>
        </div>
        <button ref={okRef} type="button" className={styles.rewardBtn} onClick={onConfirm}>
          ยืนยันรับของรางวัล
        </button>
      </motion.div>
    </motion.div>
  );
}
