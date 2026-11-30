import type { Metadata } from "next";
import { IBM_Plex_Sans_Thai, Kanit } from "next/font/google";
import { SalePreview } from "./_components/sale-preview";

export const metadata: Metadata = { title: "LSM-SYSTEM:" };

// Same font setup as /minigames: the shell only loads Kanit 400.
const kanit = Kanit({
  weight: ["400", "500", "600", "700"],
  subsets: ["thai", "latin"],
  variable: "--mg-font",
  display: "swap",
});

// The Figma sale page is set in IBM Plex Sans Thai
const plexThai = IBM_Plex_Sans_Thai({
  weight: ["500", "600", "700"],
  subsets: ["thai", "latin"],
  variable: "--sale-font",
  display: "swap",
});

// The Minigames sale page: PK's Figma layout in a lighter, calmer style (23-11-2026), one screen, no page scroll.
// The sales film plays in the phone; the three wheel cards open a playable demo.
export default function MinigamesPreviewPage() {
  return <SalePreview fontClassName={`${kanit.variable} ${plexThai.variable}`} />;
}
