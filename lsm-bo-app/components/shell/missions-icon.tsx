import styles from "./missions-icon.module.css";

// Featured "ภารกิจ" menu icon (our own addition, PK 22-11-2026; not in the original LSM-SYSTEM):
// a white mission card whose three tasks get ticked one by one, then a star pops, on a 6 s loop.
// Pure SVG + CSS (see missions-icon.module.css). Sits right under the Minigames row, in orange and white.
export function MissionsIcon() {
  return (
    <span className={styles.icon} aria-hidden="true">
      <svg className={styles.layer} viewBox="0 0 26 26">
        <defs>
          <linearGradient id="msx-card" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#ffe9d2" />
          </linearGradient>
          <linearGradient id="msx-clip" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffb14a" />
            <stop offset="1" stopColor="#e85d04" />
          </linearGradient>
        </defs>
        {/* the whole board hops as each task is ticked and does a happy wiggle when the star pops (PK, 24-11-2026) */}
        <g className={styles.board}>
        {/* card and its clip */}
        <rect x="4" y="3.5" width="18" height="20.5" rx="3" fill="url(#msx-card)" stroke="#c2410c" strokeWidth="0.8" />
        <rect x="9" y="1.6" width="8" height="4.2" rx="1.6" fill="url(#msx-clip)" stroke="#9a3412" strokeWidth="0.6" />
        {/* three tasks: a box, a line, and a tick that draws itself */}
        {[9.6, 14.4, 19.2].map((y, i) => (
          <g key={y}>
            <rect x="6.6" y={y - 1.7} width="3.4" height="3.4" rx="0.9" fill="#fff" stroke="#f97316" strokeWidth="0.7" />
            <rect x="11.6" y={y - 0.7} width={i === 1 ? 6 : 8} height="1.4" rx="0.7" fill="#fdba74" />
            <path className={`${styles.tick} ${styles[`tick${i + 1}`]}`} d={`M7.2 ${y} l1 1 l1.8 -2`} fill="none" stroke="#ea580c" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />
          </g>
        ))}
        {/* reward star when all three are done */}
        <g transform="translate(20.5 5.5)">
          <path className={styles.star} d="M0 -4 L1.1 -1.2 L4 -1.1 L1.7 0.7 L2.5 3.6 L0 2 L-2.5 3.6 L-1.7 0.7 L-4 -1.1 L-1.1 -1.2 Z" fill="#ffd60a" stroke="#b45309" strokeWidth="0.6" strokeLinejoin="round" />
        </g>
        </g>
      </svg>
    </span>
  );
}

export function MissionsBadge() {
  return <span className={styles.badge}>NEW</span>;
}

export const missionsRowClass = styles.row;
export const missionsActiveClass = styles.rowActive;
