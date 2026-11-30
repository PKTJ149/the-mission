// Types for the vendored liquid-glass-js Container (see container.js and LICENSE in this folder).
export type GlassType = "rounded" | "circle" | "pill";

export class Container {
  constructor(options?: { borderRadius?: number; type?: GlassType; tintOpacity?: number; shadow?: string });
  element: HTMLDivElement;
  canvas: HTMLCanvasElement;
  borderRadius: number;
  updateSizeFromDOM(): void;
  destroy(): void;
  static recapture(): void;
}
