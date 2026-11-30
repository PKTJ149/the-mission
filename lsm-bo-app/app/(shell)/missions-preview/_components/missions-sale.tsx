"use client";
/* eslint-disable @next/next/no-img-element -- plain <img> for the logo, like the rest of the app */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./missions.module.css";
import { MissionVideo } from "./mission-video";
import { BannerPopup } from "../../minigames-preview/_components/banner-popup";
import { LiveScreen } from "./live-screen";

// The Missions sale page, SmartPLAY (PK, 24-11-2026). Video first: the phone with the sales film stands in the
// middle of the page, and the mission cards follow the film's "7 days" story around it - days 1 to 3 on the
// left under the heading, days 4 to 7 on the right above the results. A highlight walks through the days in order,
// and a dashed line from each card runs into the phone (the missions arriving on the player's phone).
// Only what players see and what the merchant gets - no settings screens (manager's rule for sales material).
// Mission types and rewards are the real ones (lsm-bo-reference/pages/sale-page/selling-points.md, MS-2 to MS-7).

// The cards follow PK's Figma (PK-secondbrain, Section 7, 30-11-2026): the dark mission card from the player's missions
// page (icon, "ภารกิจวันที่ N", the mission, progress, orange button), one per day. The progress numbers are examples.
type Mission = {
  day: number;
  title: string;
  text: string;
  done: number;
  goal: number;
  // shown as "done/goal unit", e.g. "500/1,000 บาท"
  unit: string;
  button: string;
};

const LEFT: Mission[] = [
  { day: 1, title: "Check in รายวัน", text: "เช็คอิน รายวัน", done: 0, goal: 1, unit: "ครั้ง", button: "เช็คอิน" },
  { day: 2, title: "ฝากสะสมครบยอด", text: "ฝากสะสมครบ", done: 500, goal: 1000, unit: "บาท", button: "ทำภารกิจ" },
  { day: 3, title: "สะสมยอดเทิร์นโอเวอร์", text: "ทำเทิร์นโอเวอร์ครบ", done: 2500, goal: 10000, unit: "บาท", button: "ทำภารกิจ" },
];

const RIGHT: Mission[] = [
  { day: 4, title: "ชวนเพื่อนมาเล่นกับเรา", text: "ชวนเพื่อนมาสมัครครบ", done: 1, goal: 5, unit: "คน", button: "ชวนเพื่อน" },
  { day: 5, title: "เช็คอินต่อเนื่อง 3 วัน", text: "เช็คอินต่อเนื่องครบ", done: 2, goal: 3, unit: "วัน", button: "เช็คอิน" },
  { day: 6, title: "สะสมแต้ม", text: "สะสมแต้มครบ", done: 0, goal: 1000, unit: "แต้ม", button: "ฝากเงิน" },
  // Figma labels this card "ภารกิจวันที่ 6" too; it is day 7 of the week
  { day: 7, title: "ฝากครั้งละ 1,000 บาท", text: "ฝากเงิน", done: 0, goal: 1000, unit: "บาท", button: "ฝากเงิน" },
];

// Measured uplifts after merchants started using missions (PK's figures, as in the film).
const RESULTS = [
  { value: 94, label: "เข้าเว็บทุกวัน" },
  { value: 52, label: "ลูกค้าเก่ากลับมา" },
] as const;

const num = (n: number) => n.toLocaleString("en-US");

export function MissionsSale({ fontClassName }: { fontClassName: string }) {
  const boardRef = useRef<HTMLDivElement>(null);
  // the real missions page in a phone (PK, 24-11-2026); the film waits while it is open
  const [live, setLive] = useState(false);

  // The cards' spotlight glow, as on the Minigames page: each card's border lights up near the pointer.
  // Each card gets the pointer position in its own px (--x, --y); once per frame at most.
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    let frame = 0;
    let px = 0;
    let py = 0;
    const update = () => {
      frame = 0;
      board.querySelectorAll<HTMLElement>("[data-spot]").forEach((card) => {
        const box = card.getBoundingClientRect();
        card.style.setProperty("--x", (px - box.left).toFixed(1));
        card.style.setProperty("--y", (py - box.top).toFixed(1));
      });
    };
    const move = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    };
    document.addEventListener("pointermove", move);
    return () => {
      document.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className={`${styles.page} ${fontClassName}`}>
      <div className={styles.board} ref={boardRef}>
        <div className={styles.aurora} aria-hidden />

        <div className={`${styles.side} ${styles.sideLeft}`}>
          <header className={styles.head}>
            <img src="/missions-preview/smartplay-logo-white.png" alt="SmartPLAY" className={styles.logo} width={1200} height={209} />
            <span className={styles.eyebrow}>
              <EyebrowIcon />
              ภารกิจใหม่ทุกวัน วนรอบให้เองอัตโนมัติ
            </span>
            <h1 className={styles.title}>
              ภารกิจ ที่ทำให้ลูกค้า <span className={styles.accent}>กลับมาทุกวัน</span>
            </h1>
            <p className={styles.lead}>สร้างเหตุผลให้ลูกค้าแวะมาทุกวัน ด้วยภารกิจที่วนรอบเอง และรางวัลที่คุณกำหนดเอง</p>
            <button type="button" className={styles.tryLive} onClick={() => setLive(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="6" y="2.5" width="12" height="19" rx="2.5" />
                <path d="M10.5 18.5h3" />
              </svg>
              ลองกดหน้าภารกิจจริง
              <span className={styles.tryArrow} aria-hidden>
                →
              </span>
            </button>
          </header>
          <ol className={styles.missions} aria-label="ภารกิจวันที่ 1 ถึง 3">
            {LEFT.map((m) => (
              <MissionCard key={m.day} mission={m} side="left" />
            ))}
          </ol>
        </div>

        <div className={styles.center}>
          <span className={styles.halo} aria-hidden />
          <MissionVideo hold={live} />
        </div>

        <div className={`${styles.side} ${styles.sideRight}`}>
          <ol className={styles.missions} start={4} aria-label="ภารกิจวันที่ 4 ถึง 7">
            {RIGHT.map((m) => (
              <MissionCard key={m.day} mission={m} side="right" />
            ))}
          </ol>
          <Results />
        </div>
      </div>
      {/* the promo banners, every time the page is entered, as on the Minigames page (PK, 24-11-2026) */}
      <LiveScreen open={live} onClose={() => setLive(false)} fontClassName={fontClassName} />
      <BannerPopup label="โปรโมชัน SmartPLAY ภารกิจ" hideKey="missions-banner-hidden-on" accent="#f76707" />
    </div>
  );
}

function MissionCard({ mission: m, side }: { mission: Mission; side: "left" | "right" }) {
  // the walking highlight: every card runs the same loop, each one 1.4 s after the one before
  const style = { "--i": m.day - 1, "--p": `${(m.done / m.goal) * 100}%` } as CSSProperties;
  return (
    <li className={`${styles.card} ${side === "left" ? styles.cardLeft : styles.cardRight}`} style={style} data-spot>
      <span className={styles.spotGlow} aria-hidden />
      <span className={styles.spot} aria-hidden />
      <span className={styles.link} aria-hidden />
      <span className={styles.cardHead}>
        <img src="/missions-preview/mission-icon.png" alt="" className={styles.cardIcon} width={78} height={78} />
        <span className={styles.cardDay}>ภารกิจวันที่ {m.day}</span>
        <strong className={styles.cardTitle}>{m.title}</strong>
      </span>
      <span className={styles.cardText}>{m.text}</span>
      <span className={styles.cardCount}>
        {num(m.done)}/{num(m.goal)} {m.unit}
      </span>
      <span className={styles.cardBar} aria-hidden />
      <span className={styles.cardBtn}>{m.button}</span>
    </li>
  );
}

// The results, counting up from 0 when the page opens (straight to the number if motion is reduced).
function Results() {
  const [t, setT] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduce ? 0 : 1400;
    let frame = 0;
    const start = performance.now() + (reduce ? 0 : 600);
    const step = (now: number) => {
      const p = duration ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
      setT(1 - Math.pow(1 - p, 3));
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section className={styles.results} aria-label="ผลลัพธ์หลังเริ่มใช้ภารกิจ">
      <p className={styles.resultsTitle}>ผลลัพธ์วัดได้จริง</p>
      <ul className={styles.resultList}>
        {RESULTS.map((r) => (
          <li key={r.label} className={styles.result}>
            <strong aria-label={`+${r.value}%`}>+{Math.round(r.value * t)}%</strong>
            <span>{r.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function EyebrowIcon() {
  return (
    <svg className={styles.eyebrowIcon} viewBox="0 0 24 24" aria-hidden>
      <defs>
        <linearGradient id="mission-eyebrow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffa94d" />
          <stop offset="1" stopColor="#e8590c" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill="url(#mission-eyebrow)" />
      <circle cx="12" cy="12" r="6" fill="none" stroke="#fff" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="2.2" fill="#fff" />
    </svg>
  );
}
