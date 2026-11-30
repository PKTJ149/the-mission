"use client";

import { useEffect, useRef } from "react";
import type { Container as GlassContainer, GlassType } from "@/lib/vendor/liquid-glass/container";

// Liquid glass from liquid-glass-js (vendored in lib/vendor/liquid-glass; PK, 23-11-2026).
// The library takes one snapshot of the page and draws each glass panel in its own WebGL canvas,
// bending that snapshot at the edges like real glass.
//
// How to use: put <LiquidGlass /> as the first child of a panel that is position: relative, has its own
// border-radius, and carries data-liquid-glass (so the snapshot leaves the panel and its content out and
// the glass shows what is behind it). Browsers allow only about 16 WebGL canvases on a page, so keep the
// number of panels small.

type Live = { host: HTMLElement; glass: GlassContainer };
const live = new Set<Live>();
let resizeTimer: number | undefined;

const radiusOf = (el: HTMLElement) => parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;

// The layout is fluid, so after a resize every panel takes its new size and the snapshot is retaken
function onResize() {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(async () => {
    const { Container } = await import("@/lib/vendor/liquid-glass/container");
    live.forEach(({ host, glass }) => {
      glass.borderRadius = radiusOf(host);
      glass.updateSizeFromDOM();
    });
    // wait for the size update (it runs on the next frame), then retake the snapshot
    requestAnimationFrame(() => requestAnimationFrame(() => Container.recapture()));
  }, 250);
}

// Call after the layout changes (not a window resize): panels measure again and the snapshot is retaken
export function refreshGlass() {
  onResize();
}

export function LiquidGlass({ type = "rounded", tint = 0.2, className }: { type?: GlassType; tint?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    let entry: Live | null = null;
    let cancelled = false;

    // The library touches the DOM as soon as it loads, so it is only loaded in the browser
    import("@/lib/vendor/liquid-glass/container").then(({ Container }) => {
      if (cancelled) return;
      const glass = new Container({ borderRadius: radiusOf(host), type, tintOpacity: tint, shadow: "none" });
      Object.assign(glass.element.style, { position: "absolute", inset: "0", padding: "0" });
      host.appendChild(glass.element);
      glass.updateSizeFromDOM();
      entry = { host, glass };
      if (live.size === 0) window.addEventListener("resize", onResize);
      live.add(entry);
    });

    return () => {
      cancelled = true;
      if (entry) {
        entry.glass.destroy();
        live.delete(entry);
        if (live.size === 0) window.removeEventListener("resize", onResize);
      }
    };
  }, [type, tint]);

  return <span ref={ref} className={className} aria-hidden />;
}
