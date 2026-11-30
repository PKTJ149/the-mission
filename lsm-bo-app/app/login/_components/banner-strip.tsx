"use client";
/* eslint-disable @next/next/no-img-element -- plain <img>, like the rest of the app */

import { animate, motion, useMotionValue, useReducedMotion, type PanInfo } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { BANNER_UI } from "@/components/promo-banners/banners";
import styles from "./banner-strip.module.css";

// 3:1 banners exported from Figma (PK, 22-11-2026). Alt text repeats the copy baked into each image.
// `tone` is the banner's main colour pair; the login page tints its glass wave and background with it.
export const BANNERS = [
  {
    src: "/login-banners/banner-1.webp",
    alt: "Play Engage Repeat — ยอดเล่นเยอะ ยอดฝากน้อย ต่อยอดการตลาดด้วย Minigame",
    tone: { a: "#ffb02e", b: "#ff6a1a" },
  },
  {
    src: "/login-banners/banner-2.webp",
    alt: "Play Engage Repeat — คุณจะทำอะไร เพื่อให้ลูกค้ากลับมาในวันพรุ่งนี้",
    tone: { a: "#7aa2ff", b: "#8b5cf6" },
  },
  {
    src: "/login-banners/banner-3.webp",
    alt: "ยอดเล่นเยอะ ยอดฝากน้อย — Play Engage Repeat ต่อยอดการตลาดด้วย Minigame",
    tone: { a: "#ffc94a", b: "#ff8a3d" },
  },
  {
    src: "/login-banners/banner-4.webp",
    alt: "Play Engage Repeat — สร้างเหตุผลให้ลูกค้ากลับมาด้วย Minigame",
    tone: { a: "#4ade80", b: "#22c7e8" },
  },
  {
    src: "/login-banners/banner-5.webp",
    alt: "Play Engage Repeat — ลูกค้าใหม่หายาก ดึงลูกค้าเก่าให้กลับมาง่ายกว่า",
    tone: { a: "#c084fc", b: "#ec4899" },
  },
];

const INTERVAL_MS = 5500;
// Slow ease-in-out so autoplay glides from one banner to the next (PK: smoother, 22-11-2026)
const SLIDE = { duration: 1.1, ease: [0.65, 0, 0.35, 1] as const };

// Wide banner slider: swipe, arrows, dots, ← → keys. Autoplay pauses on hover, focus, drag
// and while the tab is hidden, and is off under reduced motion. A click opens the sale page.
type BannerStripProps = {
  onOpen: () => void;
  // tells the page which banner is showing (it follows the banner's colour)
  onIndexChange?: (index: number) => void;
};

export function BannerStrip({ onOpen, onIndexChange }: BannerStripProps) {
  const total = BANNERS.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const viewportRef = useRef<HTMLDivElement>(null);
  const width = useRef(0);
  const dragged = useRef(false);
  const x = useMotionValue(0);

  const goTo = useCallback((next: number) => setIndex(((next % total) + total) % total), [total]);

  const indexRef = useRef(0);

  // Glide back to the current banner (e.g. after a drag that didn't change it)
  const snap = useCallback(
    (to: number) => animate(x, -to * width.current, reduce ? { duration: 0 } : SLIDE),
    [reduce, x],
  );

  // Measure the banner width on mount and on resize only. (Re-measuring on every change used to
  // move the track to the new banner instantly, so the slide jumped instead of gliding.)
  useLayoutEffect(() => {
    const measure = () => {
      width.current = viewportRef.current?.offsetWidth ?? 0;
      x.set(-indexRef.current * width.current);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [x]);

  // Slide to the new banner. Last → first keeps moving forward onto a copy of banner 1, then
  // swaps to the real one; first → last does the reverse. So the loop never rewinds across all slides.
  useEffect(() => {
    const prev = indexRef.current;
    indexRef.current = index;
    onIndexChange?.(index);
    if (prev === index) return;
    const w = width.current;
    const t = reduce ? { duration: 0 } : SLIDE;
    if (prev === total - 1 && index === 0) {
      animate(x, -total * w, t).then(() => x.set(0));
    } else if (prev === 0 && index === total - 1) {
      x.set(-total * w);
      animate(x, -index * w, t);
    } else {
      animate(x, -index * w, t);
    }
  }, [index, total, x, reduce, onIndexChange]);

  useEffect(() => {
    if (reduce || paused) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") setIndex((i) => (i + 1) % total);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [reduce, paused, total]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const threshold = width.current * 0.15;
    if (info.offset.x < -threshold || info.velocity.x < -500) goTo(index + 1);
    else if (info.offset.x > threshold || info.velocity.x > 500) goTo(index - 1);
    else snap(index);
    // let the click that ends a drag see `dragged` first, then reset it
    window.setTimeout(() => (dragged.current = false), 0);
    setPaused(false);
  };

  return (
    <div
      className={styles.root}
      role="region"
      aria-roledescription="carousel"
      aria-label={BANNER_UI.carouselLabel}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") goTo(index + 1);
        if (e.key === "ArrowLeft") goTo(index - 1);
      }}
    >
      <div className={styles.viewport} ref={viewportRef}>
        <motion.div
          className={styles.track}
          style={{ x }}
          drag="x"
          dragElastic={0.12}
          dragMomentum={false}
          dragConstraints={viewportRef}
          onDragStart={() => {
            dragged.current = true;
            setPaused(true);
          }}
          onDragEnd={onDragEnd}
        >
          {BANNERS.map((banner, i) => (
            <button
              key={banner.src}
              type="button"
              className={styles.slide}
              aria-roledescription="slide"
              aria-label={`${BANNER_UI.slideLabel(i + 1, total)}: ${banner.alt}`}
              aria-hidden={i !== index}
              tabIndex={i === index ? 0 : -1}
              onClick={() => {
                if (!dragged.current) onOpen();
              }}
            >
              <img
                src={banner.src}
                width={1040}
                height={347}
                alt=""
                draggable={false}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "auto"}
              />
            </button>
          ))}
          <div className={styles.slide} aria-hidden="true">
            <img src={BANNERS[0].src} width={1040} height={347} alt="" draggable={false} loading="lazy" />
          </div>
        </motion.div>
        <button type="button" className={`${styles.arrow} ${styles.prev}`} onClick={() => goTo(index - 1)} aria-label={BANNER_UI.prev}>
          <i className="pi pi-chevron-left" aria-hidden="true" />
        </button>
        <button type="button" className={`${styles.arrow} ${styles.next}`} onClick={() => goTo(index + 1)} aria-label={BANNER_UI.next}>
          <i className="pi pi-chevron-right" aria-hidden="true" />
        </button>
      </div>

      <div className={styles.dots}>
        {BANNERS.map((banner, i) => (
          <button
            key={banner.src}
            type="button"
            className={`${styles.dot}${i === index ? ` ${styles.dotActive}` : ""}`}
            onClick={() => goTo(i)}
            aria-label={BANNER_UI.goTo(i + 1)}
            aria-current={i === index}
          />
        ))}
      </div>
    </div>
  );
}
