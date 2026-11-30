import styles from "./glass-wave.module.css";

// Three glassy wave layers along the bottom of the login page, drawn in SVG so they can take the
// colour of the banner on show (--tone-a / --tone-b, set on the page). Replaces the PNG from Figma,
// whose edges were clipped by its mask. The curves rise at both sides and dip in the middle.
const BACK = "M0,70 C220,60 330,250 720,262 C1110,250 1220,60 1440,50";
const MID = "M0,170 C260,165 420,300 720,305 C1020,300 1180,160 1440,150";
const FRONT = "M0,270 C330,268 500,345 720,348 C940,345 1110,268 1440,262";
const close = (top: string) => `${top} V400 H0 Z`;

export function GlassWave() {
  return (
    <div className={styles.root} aria-hidden="true">
      <svg className={styles.svg} viewBox="0 0 1440 400" preserveAspectRatio="none">
        <defs>
          <linearGradient id="gw-back" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className={styles.stopA} stopOpacity="0.42" />
            <stop offset="0.6" className={styles.stopB} stopOpacity="0.16" />
            <stop offset="1" className={styles.stopB} stopOpacity="0.04" />
          </linearGradient>
          <linearGradient id="gw-mid" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" className={styles.stopB} stopOpacity="0.38" />
            <stop offset="0.5" className={styles.stopA} stopOpacity="0.16" />
            <stop offset="1" className={styles.stopB} stopOpacity="0.38" />
          </linearGradient>
          <linearGradient id="gw-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.7" />
            <stop offset="1" stopColor="#fff" stopOpacity="1" />
          </linearGradient>
          <filter id="gw-glow" x="-10%" y="-50%" width="120%" height="200%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <filter id="gw-sheen" x="-5%" y="-50%" width="110%" height="200%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>

        {/* soft coloured glow behind the top edge */}
        <path d={BACK} className={styles.glow} filter="url(#gw-glow)" />

        <path d={close(BACK)} fill="url(#gw-back)" />
        <path d={close(MID)} fill="url(#gw-mid)" />
        <path d={close(FRONT)} fill="url(#gw-front)" />

        {/* glossy sheen just under each edge, then a bright rim on top: light catching glass */}
        <path d={BACK} className={styles.sheen} filter="url(#gw-sheen)" />
        <path d={MID} className={styles.sheen} filter="url(#gw-sheen)" />
        <path d={FRONT} className={styles.sheen} filter="url(#gw-sheen)" />
        <path d={BACK} className={styles.rim} opacity="0.85" />
        <path d={MID} className={styles.rim} opacity="0.7" />
        <path d={FRONT} className={styles.rim} opacity="0.95" />
      </svg>

      <span className={`${styles.bubble} ${styles.bubbleL}`} />
      <span className={`${styles.bubble} ${styles.bubbleR}`} />
    </div>
  );
}
