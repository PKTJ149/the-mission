"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useMounted } from "@/lib/use-mounted";
import styles from "./banner-popup.module.css";

// The promo banner pop-up on the Minigames sale page (PK, 24-11-2026): it opens every time the page is entered
// from the menu, showing PK's four "Play Engage Repeat" banners, which change on their own every few seconds
// (paused while the pointer is over them). Close with the X, a click outside, or Esc. A "don't show again today"
// tick box keeps it shut until midnight, in this browser only (localStorage, a viewer's own convenience).
// The Missions sale page shows the same banners (PK, 24-11-2026) in its own orange, with its own "hidden today".
const BANNERS = [
  { src: "/minigames-preview/banners/banner-1.webp", alt: "Play Engage Repeat: คุณจะทำอะไร เพื่อให้ลูกค้ากลับมาในวันพรุ่งนี้" },
  { src: "/minigames-preview/banners/banner-2.webp", alt: "Play Engage Repeat: ยอดเล่นเยอะ ยอดฝากน้อย ต่อยอดการตลาดด้วย Minigame" },
  { src: "/minigames-preview/banners/banner-3.webp", alt: "Play Engage Repeat: สร้างเหตุผลให้ลูกค้ากลับมาด้วย Minigame ที่ปรับแต่งได้" },
  { src: "/minigames-preview/banners/banner-4.webp", alt: "Play Engage Repeat: ลูกค้าใหม่หายาก ดึงลูกค้าเก่าให้กลับมาง่ายกว่า" },
];
const EVERY = 4500; // ms per banner
const MINIGAMES_HIDE_KEY = "minigames-banner-hidden-on";

// today's date in the viewer's own time zone, e.g. "2026-11-24"
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function hiddenToday(hideKey: string) {
  try {
    return typeof window !== "undefined" && window.localStorage.getItem(hideKey) === today();
  } catch {
    return false; // storage blocked (private window, blocked site data): just show it
  }
}

type Props = {
  // the dialog's name for screen readers
  label?: string;
  // where "don't show again today" is remembered, so each page has its own
  hideKey?: string;
  // the colour of the ticked box and the hovered buttons
  accent?: string;
};

export function BannerPopup({ label = "โปรโมชัน Minigames", hideKey = MINIGAMES_HIDE_KEY, accent = "#7c3aed" }: Props) {
  const [open, setOpen] = useState(() => !hiddenToday(hideKey));
  const [hide, setHide] = useState(false);
  const hideRef = useRef(false);
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [hover, setHover] = useState(false);
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const mounted = useMounted();

  // every way of closing goes through here, so the tick box is honoured however it is closed
  const close = useCallback(() => {
    if (hideRef.current) {
      try {
        window.localStorage.setItem(hideKey, today());
      } catch {
        // storage blocked: it simply shows again next time
      }
    }
    setOpen(false);
  }, [hideKey]);

  const go = useCallback((step: number) => {
    setDir(step);
    setIndex((i) => (i + step + BANNERS.length) % BANNERS.length);
  }, []);

  // change on its own, unless the pointer is resting on it
  useEffect(() => {
    if (!open || hover) return;
    const timer = setTimeout(() => go(1), EVERY);
    return () => clearTimeout(timer);
  }, [open, hover, index, go]);

  // Esc closes, the arrow keys page through; the close button gets the focus when it opens
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go, close]);

  const slide = reduce ? 0 : 40;
  // rendered straight into <body>, so it covers the whole window (the sale page is a size container, which would
  // otherwise keep a fixed box inside it)
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className={styles.veil}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          // the cards' liquid glass takes its snapshot of the page while this is open; this keeps the dark veil
          // out of it, or the glass edges would show it (dark grey card rims) after the pop-up closes
          data-liquid-glass
          onClick={close}
          style={{ "--accent": accent } as CSSProperties}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <motion.div
            className={styles.box}
            onClick={(e) => e.stopPropagation()}
            onPointerEnter={() => setHover(true)}
            onPointerLeave={() => setHover(false)}
            initial={reduce ? false : { opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
          >
            <div className={styles.frame}>
              <AnimatePresence initial={false} custom={dir}>
                <motion.img
                  key={index}
                  src={BANNERS[index].src}
                  alt={BANNERS[index].alt}
                  className={styles.banner}
                  custom={dir}
                  initial={{ opacity: 0, x: dir * slide }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -dir * slide }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  draggable={false}
                />
              </AnimatePresence>
              <button type="button" className={`${styles.arrow} ${styles.prev}`} onClick={() => go(-1)} aria-label="แบนเนอร์ก่อนหน้า">
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d="M14.5 6 8.5 12l6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button type="button" className={`${styles.arrow} ${styles.next}`} onClick={() => go(1)} aria-label="แบนเนอร์ถัดไป">
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d="m9.5 6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
            <div className={styles.dots}>
              {BANNERS.map((b, i) => (
                <button
                  key={b.src}
                  type="button"
                  className={i === index ? `${styles.dot} ${styles.dotOn}` : styles.dot}
                  onClick={() => go(i - index)}
                  aria-label={`แบนเนอร์ที่ ${i + 1}`}
                  aria-current={i === index ? "true" : undefined}
                />
              ))}
            </div>
            <label className={styles.hide}>
              <input
                type="checkbox"
                checked={hide}
                onChange={(e) => {
                  hideRef.current = e.target.checked;
                  setHide(e.target.checked);
                }}
              />
              <span className={styles.tick} aria-hidden>
                <svg viewBox="0 0 24 24">
                  <path d="m6 12.5 4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              ไม่ต้องแสดงอีกในวันนี้
            </label>
            <button ref={closeRef} type="button" className={styles.close} onClick={close} aria-label="ปิด">
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M6.5 6.5l11 11m0-11-11 11" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
