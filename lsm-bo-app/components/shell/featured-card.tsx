"use client";

import type { ComponentPropsWithoutRef, PointerEvent } from "react";
import styles from "./featured-card.module.css";

// The chrome-and-glass card round our featured menu rows (Minigames, ภารกิจ) in the sidebar; the look is all in
// featured-card.module.css. It is an <li> because the sidebar lists its items in <li>s; the rows go inside.
export function FeaturedCard({ children, className, onPointerMove, ...rest }: ComponentPropsWithoutRef<"li">) {
  // the sheen follows the pointer: move a CSS variable, so React does not re-render on every mouse move
  function track(e: PointerEvent<HTMLLIElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - box.top}px`);
    onPointerMove?.(e);
  }

  return (
    <li {...rest} className={className ? `${styles.card} ${className}` : styles.card} onPointerMove={track}>
      <span aria-hidden className={styles.halo}>
        <span className={`${styles.orbit} ${styles.haloLight}`} />
      </span>
      <span aria-hidden className={styles.shadow} />
      <span aria-hidden className={styles.rim}>
        <span className={`${styles.orbit} ${styles.rimLight}`} />
        <span className={styles.bezel}>
          <span className={`${styles.orbit} ${styles.bezelLight}`} />
          <span className={styles.veil} />
          <span className={styles.seam}>
            <span className={styles.face} />
          </span>
        </span>
      </span>
      {children}
    </li>
  );
}
