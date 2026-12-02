// Content for the Mini Games promo banners (square, 1:1).
// Used by every promo banner spot (see SQUARE_BANNERS below), so everything a banner needs lives here. PK can swap a designed banner for a finished image at any time: change its
// entry to `kind: "image"` (file in public/promo-banners/).
//
// Font: designed banners use `var(--mg-font)` (Kanit 400–700, see app/minigames/page.tsx). A page
// that shows them must load Kanit with that CSS variable on an ancestor (or the portal root).

export type DesignedScene = "mission";

// One dark colour + gold per banner (PK's pattern: 1 = navy, 2 = emerald)
export type BannerTheme = {
  // Deepest colour (edges, frame behind the slide)
  base: string;
  // Lighter centre glow
  glow: string;
  // Light streaks
  streak: string;
};

// A finished bitmap from PK (it already contains its own copy and CTA graphic)
export type ImageBanner = {
  kind: "image";
  id: string;
  src: string;
  width: number;
  height: number;
  // Thai alt text: the banner's headline
  alt: string;
};

// A banner built in code: copy + an animated illustration, in the same navy-and-gold style
export type DesignedBanner = {
  kind: "designed";
  id: string;
  scene: DesignedScene;
  // One entry per line. The last line gets the metallic gold gradient.
  headline: string[];
  // "Mini Games" inside the body is highlighted in gold
  body: string;
  // Black gift box next to the CTA (off when the scene already has one)
  ctaGift: boolean;
  theme: BannerTheme;
};

export type PromoBanner = ImageBanner | DesignedBanner;

// Same on every designed banner
export const BANNER_EYEBROW = "Play. Engage. Repeat.";
export const BANNER_CTA = { lead: "ดูข้อมูลเพิ่มเติม", main: "ลุ้นรับสิทธิ์ใช้งานฟรี" };
// Accessible name of the CTA (image banners have it baked into the picture)
export const BANNER_CTA_LABEL = `${BANNER_CTA.lead} ${BANNER_CTA.main}`;

// The square banner set shown everywhere a promo banner appears: the Minigames and Missions sale-page
// pop-up, the login slider and the /minigames pop-up (PK, 02-12-2026: one set for every spot).
// Files are PK's 1254 px exports resized to 1040 px. Alt text repeats the copy baked into each image.
// `tone` is the banner's main colour pair; the login page tints its background and glass wave with it.
export const SQUARE_BANNERS = [
  {
    src: "/minigames-preview/banners/promo-1.webp",
    alt: "ยอดเล่นเยอะ แต่ยอดฝากน้อย ต่อยอดการตลาดด้วย Minigame: กระตุ้นยอดฝากเงินผ่านกิจกรรมและภารกิจ",
    tone: { a: "#f5b040", b: "#d7691e" },
  },
  {
    src: "/minigames-preview/banners/promo-2.webp",
    alt: "ยอดเล่นเยอะ แต่ยอดฝากน้อย ต่อยอดการตลาดด้วย Minigame: เล่นสนุกได้รางวัล ฝากน้อยแต่ได้มาก เพิ่มยอดฝากได้จริง",
    tone: { a: "#dd993a", b: "#a4391a" },
  },
  {
    src: "/minigames-preview/banners/promo-3.webp",
    alt: "ลูกค้าใหม่หายาก ดึงลูกค้าเก่าให้กลับมาง่ายกว่า: สร้างเหตุผลให้ลูกค้ากลับมาใช้งานเว็บด้วย Mission & Minigame",
    tone: { a: "#b45fd0", b: "#691692" },
  },
  {
    src: "/minigames-preview/banners/promo-4.webp",
    alt: "คุณจะทำอะไร เพื่อให้ลูกค้ากลับมาในวันพรุ่งนี้: สร้างเหตุผลให้ลูกค้ากลับมาด้วย Mission และ Minigame ปรับแต่งได้ตามใจ ให้ตรงตามเป้าหมายทางการตลาดของคุณ",
    tone: { a: "#27c8d5", b: "#0a5f8f" },
  },
  {
    src: "/minigames-preview/banners/promo-5.webp",
    alt: "คุณจะทำอะไร เพื่อให้ลูกค้ากลับมาในวันพรุ่งนี้: ปรับแต่งเกมและภารกิจให้ตรงความต้องการด้วย Mission และ Minigame",
    tone: { a: "#6fb0ef", b: "#1d4fb0" },
  },
];

// The /minigames pop-up carousel. It can also show banners built in code (`kind: "designed"`);
// for now it shows the same square set as everywhere else.
export const PROMO_BANNERS: PromoBanner[] = SQUARE_BANNERS.map((banner, i) => ({
  kind: "image" as const,
  id: `promo-${i + 1}`,
  src: banner.src,
  width: 1040,
  height: 1040,
  alt: banner.alt,
}));

// Words drawn inside the illustrations (illustrative only)
export const SCENE_TEXT = {
  mission: {
    title: "ภารกิจฝากเงิน",
    sub: "ฝากสะสมครบ 3 ครั้ง",
    steps: ["ครั้งที่ 1", "ครั้งที่ 2", "ครั้งที่ 3"],
  },
};

// Labels for the slider and the popup (screen readers + visible)
export const BANNER_UI = {
  carouselLabel: "แนะนำ Mini Games",
  prev: "แบนเนอร์ก่อนหน้า",
  next: "แบนเนอร์ถัดไป",
  goTo: (n: number) => `ไปที่แบนเนอร์ที่ ${n}`,
  slideLabel: (n: number, total: number) => `${n} จาก ${total}`,
  close: "ปิด",
  skipToday: "ไม่แสดงอีกในวันนี้",
};
