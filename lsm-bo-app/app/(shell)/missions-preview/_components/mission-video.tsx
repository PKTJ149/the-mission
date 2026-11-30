"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./mission-video.module.css";

// The Missions sales film in an iPhone, the star of the Missions sale page (PK, 24-11-2026). It works like the
// film on the Minigames sale page (minigames-preview/_components/sale-preview.tsx, SaleVideo): it starts on its
// own with sound, has pause and sound buttons, a contact badge on the film, and fills the bands above and below
// the 9:16 film with the film's own edge colours. Kept as a copy so either page can change without the other.

// Film draft 3.1 (sale-video/film-missions/renders/missions-draft-3.1.mp4, 70.8 s, built from PK's Figma storyboard),
// 720 x 1280 web copy. The poster is its last frame (the SmartPLAY logo). Re-encode from the final render when one is made.
const VIDEO_SRC = "/missions-preview/video/smartplay-missions.mp4";
const VIDEO_POSTER = "/missions-preview/video/smartplay-missions-poster.jpg";
// Edge bands: how many colour samples across, and how many pixel rows of the film they are read from.
const EDGE_SAMPLES = 12;
const EDGE_ROWS = 6;

// hold: pause while something else needs the visitor (the live missions page), then carry on if it was playing
export function MissionVideo({ hold = false }: { hold?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const resumeRef = useRef(false);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const topRef = useRef<HTMLCanvasElement>(null);
  const bottomRef = useRef<HTMLCanvasElement>(null);

  // the film's top (and bottom) few pixel rows, squeezed into a tiny canvas on every frame; CSS stretches it
  // over the band above (and below) the film, which also blurs it into a soft wash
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

  // Always start on its own, with sound. Browsers allow sound only after the visitor has clicked, tapped or
  // pressed a key on the site, so: try with sound (works when they came in from the menu); if refused, play
  // without sound and turn it on at their first click, tap or key press.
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

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (hold) {
      resumeRef.current = !video.paused;
      video.pause();
    } else if (resumeRef.current) {
      resumeRef.current = false;
      void video.play().catch(() => {});
    }
  }, [hold]);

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
    <div className={styles.phone}>
      <div className={styles.screen}>
        <canvas ref={topRef} className={`${styles.edge} ${styles.edgeTop}`} width={EDGE_SAMPLES} height={1} aria-hidden />
        <canvas ref={bottomRef} className={`${styles.edge} ${styles.edgeBottom}`} width={EDGE_SAMPLES} height={1} aria-hidden />
        <video
          ref={ref}
          className={styles.film}
          src={VIDEO_SRC}
          poster={VIDEO_POSTER}
          loop
          playsInline
          preload="auto"
          aria-label="วิดีโอแนะนำระบบภารกิจ SmartPLAY"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
        <span className={styles.badge}>
          <svg className={styles.badgeIcon} viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M4 13v-1a8 8 0 0 1 16 0v1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <rect x="2.5" y="12" width="4.5" height="7" rx="2" fill="currentColor" />
            <rect x="17" y="12" width="4.5" height="7" rx="2" fill="currentColor" />
            <path d="M19.25 19v.5a3 3 0 0 1-3 3H13.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="10.5" y="21" width="3.5" height="2.4" rx="1.2" fill="currentColor" />
          </svg>
          สนใจติดต่อฝ่ายบริการลูกค้า
        </span>
        <div className={styles.controls}>
          <button type="button" className={styles.btn} onClick={togglePlay} aria-label={playing ? "หยุดวิดีโอ" : "เล่นวิดีโอ"}>
            {playing ? (
              <svg viewBox="0 0 24 24" aria-hidden><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" fill="currentColor" /></svg>
            )}
          </button>
          <button type="button" className={styles.btn} onClick={toggleSound} aria-label={muted ? "เปิดเสียง" : "ปิดเสียง"} data-sound-button>
            {muted ? (
              <svg viewBox="0 0 24 24" aria-hidden><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" /><path d="m16 9.5 5 5m0-5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" /></svg>
            )}
          </button>
        </div>
      </div>
      <span className={styles.island} aria-hidden />
    </div>
  );
}
