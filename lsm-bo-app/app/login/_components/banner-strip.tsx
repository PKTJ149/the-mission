"use client";
/* eslint-disable @next/next/no-img-element -- plain <img>, like the rest of the app */

import { animate, motion, useMotionValue, useReducedMotion, type PanInfo } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { BANNER_UI, SQUARE_BANNERS } from "@/components/promo-banners/banners";
import styles from "./banner-strip.module.css";

// The shared square banner set (PK, 02-12-2026), with each banner's colour pair for the page tint.
export const BANNERS = SQUARE_BANNERS;

const INTERVAL_MS = 5500;
// Slow ease-in-out so autoplay glides from one banner to the next (PK: smoother, 22-11-2026)
const SLIDE = { duration: 1.1, ease: [0.65, 0, 0.35, 1] as const };

// Square banner slider: swipe, arrows, dots, ← → keys. Autoplay pauses on hover, focus, drag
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

  // Measure the banner width on mount and whenever the banner box changes size, then re-place the
  // track on the current banner. (Re-measuring on every index change used to move the track to the
  // new banner instantly, so the slide jumped instead of gliding.)
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.offsetWidth;
      if (w === width.current) return;
      width.current = w;
      x.stop();
      x.set(-indexRef.current * w);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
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
          // No dragConstraints: on a window resize motion rescales x to fit them, which pushed the
          // track back to 0 while the slider stayed on its banner (PK, 02-12-2026). onDragEnd snaps instead.
          drag="x"
          dragMomentum={false}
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
                height={1040}
                alt=""
                draggable={false}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "auto"}
              />
            </button>
          ))}
          <div className={styles.slide} aria-hidden="true">
            <img src={BANNERS[0].src} width={1040} height={1040} alt="" draggable={false} loading="lazy" />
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
