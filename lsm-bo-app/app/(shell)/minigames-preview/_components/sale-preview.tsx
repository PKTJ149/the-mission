"use client";
/* eslint-disable @next/next/no-img-element -- plain <img> for the logo and card art, like the rest of the app */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./sale-preview.module.css";
import { BannerPopup } from "./banner-popup";
import { LiquidGlass } from "./liquid-glass";
import { GameDialog, type GameKey } from "./try-it";

// Minigames sale page, light liquid-glass version (PK, 23-11-2026): the same content and layout as PK's Figma
// (J0Tge7s9rb2vt0BSqAPN5k, node 26:319971), on a light page: soft pastel colour fields behind clear glass
// cards, labels and buttons (no purple background, no glow). The cards use real
// refracting glass from liquid-glass-js (the contact line is a plain badge on the film, PK 24-11-2026) (see liquid-glass.tsx); the labels and chips use CSS glass. The card art is the Figma art with the glass,
// glow, title and play button layers taken out. The layout is fluid (PK, 23-11-2026: fit every desktop screen).
// PK chose layout "B" (23-11-2026): the heading and all eight cards on the left, the phone with the film on the
// far right, always as tall as the page. (The earlier layout "A" - card groups either side of the phone - was removed;
// it is in git history.)

// The v3 sales film (sale-video/film-v3, HyperFrames render; 720 x 1280 web copy in public/).
// Currently draft 5 (60 s, draft-quality render): re-encode from the final render when one is made.
const VIDEO_SRC = "/minigames-preview/video/smartgame.mp4";
const VIDEO_POSTER = "/minigames-preview/video/smartgame-poster.jpg";
// Edge bands above and below the film: how many colour samples across, and how many pixel rows of the film they are read from.
const EDGE_SAMPLES = 12;
const EDGE_ROWS = 6;

type Card = {
  name: string;
  art: string;
  // soft tile colour picked from the art
  tint: string;
  // every card opens a playable demo (PK, 23-11-2026): the three wheels, and the five festival pick games
  play?: Game;
};

type Game = GameKey;

// The cards in Figma order (the Figma's left group, then its right group). Each row is one label and its card(s);
// a label with two cards spans both (the left group's top row).
// "เทศดาล คริสมาส" is spelled as in the Figma (PK has not confirmed a fix yet).
type Row = { label: string; cards: Card[] }[];

const LEFT: Row = [
  {
    label: "จ่ายรางวัลให้ลูกค้าได้หลากหลาย",
    cards: [
      { name: "วงล้อป่ามหัศจรรย์นำโชค", art: "forest", tint: "#eef5ea", play: "forest" },
      { name: "วงล้อขุมทรัพย์อวกาศ", art: "space", tint: "#eceffa", play: "space" },
    ],
  },
  { label: "แยกตามระดับลูกค้า", cards: [{ name: "วงล้อ VIP", art: "vip", tint: "#f8f2e4", play: "vip" }] },
  { label: "เทศกาลขึ้นปีใหม่", cards: [{ name: "กล่องสุ่มรับขวัญปีใหม่", art: "newyear", tint: "#edf1fa", play: "newyear" }] },
];

const RIGHT: Row = [
  { label: "เทศดาล คริสมาส", cards: [{ name: "ของขวัญจากซานต้า", art: "christmas", tint: "#f9eeee", play: "christmas" }] },
  { label: "เทศกาลตรุษจีน", cards: [{ name: "อั่งเปารับทรัพย์", art: "cny", tint: "#faeeec", play: "cny" }] },
  { label: "เทศกาลฮาโลวีน", cards: [{ name: "ฟักทองกุ๊กกู๋", art: "halloween", tint: "#f8f0e6", play: "halloween" }] },
  { label: "เทศกาลสงกรานต์", cards: [{ name: "สาดน้ำลุ้นล้าน", art: "songkran", tint: "#e9f4f8", play: "songkran" }] },
];

export function SalePreview({ fontClassName }: { fontClassName: string }) {
  const [open, setOpen] = useState<Game | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // The cards' spotlight glow (PK, 24-11-2026, from a "spotlight card" component): the borders light up near the
  // pointer, in a colour that goes green - red - sky blue as it moves from the left of the cards to the right.
  // Each card gets the pointer position in its own px (--x, --y); the stage gets how far across the cards it is
  // (--xp, 0 - 1). Once per frame at most.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let frame = 0;
    let px = 0;
    let py = 0;
    const update = () => {
      frame = 0;
      const area = stage.getBoundingClientRect();
      stage.style.setProperty("--xp", Math.min(1, Math.max(0, (px - area.left) / area.width)).toFixed(3));
      stage.querySelectorAll<HTMLElement>("[data-spot]").forEach((card) => {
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

  const card = (c: Card) => {
    const inner = (
      <>
        <LiquidGlass className={styles.glassLayer} />
        <span className={styles.spotGlow} aria-hidden />
        <img src={`/minigames-preview/sale/cards/${c.art}.webp`} alt="" className={styles.art} />
        <span className={styles.spot} aria-hidden />
        <span className={styles.name}>{c.name}</span>
        {/* every card shows the play button, as in the Figma (PK, 23-11-2026) */}
        <span className={styles.play} aria-hidden>
          <svg viewBox="0 0 24 24">
            <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" fill="currentColor" />
          </svg>
        </span>
      </>
    );
    const style = { "--tint": c.tint } as CSSProperties;
    return c.play ? (
      <button
        key={c.name}
        type="button"
        className={`${styles.card} ${styles.playable}`}
        style={style}
        data-liquid-glass
        data-spot
        onClick={() => setOpen(c.play!)}
        aria-label={`ทดลองเล่น ${c.name}`}
      >
        {inner}
      </button>
    ) : (
      <div key={c.name} className={styles.card} style={style} data-liquid-glass data-spot>
        {inner}
      </div>
    );
  };

  const header = (
    <header className={styles.head}>
      <div>
        <img src="/minigames-preview/smartgame-logo.png" alt="SmartGAME" className={styles.logo} width={1387} height={240} />
        {/* the eyebrow over the title: a white liquid-glass badge with a game icon (PK, 24-11-2026) */}
        <span className={styles.eyebrow}>
          <svg className={styles.eyebrowIcon} viewBox="0 0 24 24" aria-hidden>
            <defs>
              <linearGradient id="eyebrow-pad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#a855f7" />
                <stop offset="1" stopColor="#6d28d9" />
              </linearGradient>
            </defs>
            <path
              d="M7 6.5h10a5 5 0 0 1 4.9 6l-1 4.9a2.8 2.8 0 0 1-4.9 1.2L14.3 16H9.7L8 18.6a2.8 2.8 0 0 1-4.9-1.2l-1-4.9A5 5 0 0 1 7 6.5Z"
              fill="url(#eyebrow-pad)"
            />
            <path d="M7.5 9.6v3.8M5.6 11.5h3.8" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="16.4" cy="10.4" r="1.15" fill="#fde68a" />
            <circle cx="18.4" cy="12.6" r="1.15" fill="#fff" />
          </svg>
          ระบบเดียวที่สร้างมินิเกมได้อย่างไม่จำกัด
        </span>
        <h1 className={styles.title}>ปฏิวัติทุกอย่างที่คุณเคยรู้เกี่ยวกับมินิเกม</h1>
        <p className={styles.subtitle}>ระบบเดียว จ่ายครั้งเดียว ได้มินิเกมไม่อั้น</p>
        <p className={styles.lead}>พุ่งชนทุกเป้าหมายทางการตลาด สร้างโอกาส เพิ่มรายได้ รักษาสมาชิก และเติบโตอย่างยั่งยืน</p>
      </div>
    </header>
  );

  const phone = (
    <div className={styles.phone}>
      <SaleVideo />
    </div>
  );

  return (
    <div className={`${styles.page} ${fontClassName}`}>
      <div className={styles.board}>
        {/* soft colour fields that the glass panels blur (liquid glass, PK 23-11-2026) */}
        <div className={styles.aurora} aria-hidden />
        <div className={styles.leftCol}>
          {header}
          {/* all eight cards in one 4 x 2 grid; the first label spans its two wheel cards */}
          <div className={styles.stage} ref={stageRef}>
            <div className={styles.stageRow}>
              <div className={styles.group}>
                {[...LEFT, ...RIGHT].map((r) => (
                  <div key={r.label} className={r.cards.length > 1 ? `${styles.slot} ${styles.slotWide}` : styles.slot}>
                    <span className={styles.label}>{r.label}</span>
                    <div className={styles.slotCards}>{r.cards.map(card)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className={styles.phoneCol}>{phone}</div>
      </div>

      <GameDialog game={open} onSelect={setOpen} onClose={() => setOpen(null)} />
      {/* the promo banners, every time the page is entered (PK, 24-11-2026) */}
      <BannerPopup />
    </div>
  );
}

// PK, 20-11-2026: the video plays as soon as the page opens, with a button to pause it.
// Browsers only autoplay muted video, so it starts muted and a second button turns the sound on.
function SaleVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const topRef = useRef<HTMLCanvasElement>(null);
  const bottomRef = useRef<HTMLCanvasElement>(null);

  // The film is 9:16 and the phone screen is taller, so a band is left above and below it.
  // PK, 22-11-2026: no black bands. Each band takes the colours of the film's own edge:
  // on every frame the film's top (or bottom) few pixel rows are squeezed into a tiny canvas,
  // and CSS stretches that canvas over the band, which also blurs it into a soft wash.
  useEffect(() => {
    const video = ref.current;
    const top = topRef.current?.getContext("2d");
    const bottom = bottomRef.current?.getContext("2d");
    if (!video || !top || !bottom) return;
    let frame = 0;
    const draw = () => {
      frame = requestAnimationFrame(draw);
      const { videoWidth: w, videoHeight: h } = video;
      if (video.readyState < 2 || !w) return;
      top.drawImage(video, 0, 0, w, EDGE_ROWS, 0, 0, EDGE_SAMPLES, 1);
      bottom.drawImage(video, 0, h - EDGE_ROWS, w, EDGE_ROWS, 0, 0, EDGE_SAMPLES, 1);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  // PK, 24-11-2026: the film always starts on its own, with sound. Browsers only allow sound before the visitor
  // has clicked, tapped or pressed a key on the site, so: try with sound first (this works when they came in from
  // the menu); if the browser refuses, play without sound and turn it on at their first click, tap or key press.
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const events = ["pointerdown", "keydown", "touchend"] as const;
    const unmute = (e: Event) => {
      // the sound button handles its own click
      if (e.target instanceof Element && e.target.closest("[data-sound-button]")) return stop();
      video.muted = false;
      setMuted(false);
      if (video.paused) void video.play().catch(() => {});
      stop();
    };
    const stop = () => events.forEach((name) => window.removeEventListener(name, unmute, true));
    video.muted = false;
    video
      .play()
      .then(() => setMuted(false))
      .catch(() => {
        video.muted = true;
        setMuted(true);
        void video.play().catch(() => {});
        events.forEach((name) => window.addEventListener(name, unmute, true));
      });
    return stop;
  }, []);

  function togglePlay() {
    const video = ref.current;
    if (!video) return;
    if (video.paused) void video.play();
    else video.pause();
  }

  function toggleSound() {
    const video = ref.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    if (!video.muted && video.paused) void video.play();
  }

  return (
    <>
      <div className={styles.screen}>
        <canvas ref={topRef} className={`${styles.edge} ${styles.edgeTop}`} width={EDGE_SAMPLES} height={1} aria-hidden />
        <canvas ref={bottomRef} className={`${styles.edge} ${styles.edgeBottom}`} width={EDGE_SAMPLES} height={1} aria-hidden />
        <video
          ref={ref}
          className={styles.still}
          src={VIDEO_SRC}
          poster={VIDEO_POSTER}
          loop
          playsInline
          preload="auto"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
        {/* "สนใจติดต่อฝ่ายบริการลูกค้า": a plain badge on the film, in line with the video buttons (PK, 24-11-2026) */}
        <span className={styles.videoBadge}>
          <svg className={styles.contactIcon} viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M4 13v-1a8 8 0 0 1 16 0v1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <rect x="2.5" y="12" width="4.5" height="7" rx="2" fill="currentColor" />
            <rect x="17" y="12" width="4.5" height="7" rx="2" fill="currentColor" />
            <path d="M19.25 19v.5a3 3 0 0 1-3 3H13.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="10.5" y="21" width="3.5" height="2.4" rx="1.2" fill="currentColor" />
          </svg>
          สนใจติดต่อฝ่ายบริการลูกค้า
        </span>
        <div className={styles.videoControls}>
          <button type="button" className={styles.videoBtn} onClick={togglePlay} aria-label={playing ? "หยุดวิดีโอ" : "เล่นวิดีโอ"}>
            {playing ? (
              <svg viewBox="0 0 24 24" aria-hidden><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" fill="currentColor" /></svg>
            )}
          </button>
          <button type="button" className={styles.videoBtn} onClick={toggleSound} aria-label={muted ? "เปิดเสียง" : "ปิดเสียง"} data-sound-button>
            {muted ? (
              <svg viewBox="0 0 24 24" aria-hidden><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" /><path d="m16 9.5 5 5m0-5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" /></svg>
            )}
          </button>
        </div>
      </div>
      <span className={styles.island} aria-hidden />
    </>
  );
}
