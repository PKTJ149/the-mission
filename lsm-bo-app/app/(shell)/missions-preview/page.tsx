import type { Metadata } from "next";
import { IBM_Plex_Sans_Thai, Kanit } from "next/font/google";
import { MissionsSale } from "./_components/missions-sale";

export const metadata: Metadata = { title: "LSM-SYSTEM:" };

// Same font setup as the Minigames sale page: the shell only loads Kanit 400.
const kanit = Kanit({
  weight: ["400", "500", "600", "700"],
  subsets: ["thai", "latin"],
  variable: "--mg-font",
  display: "swap",
});

// The mission cards and results are set in IBM Plex Sans Thai, as in PK's Figma (Section 7, 30-11-2026)
const plexThai = IBM_Plex_Sans_Thai({
  weight: ["400", "700"],
  subsets: ["thai", "latin"],
  variable: "--card-font",
  display: "swap",
});

// The Missions sale page (SmartPLAY), opened from the orange "ภารกิจ" menu item. One screen, no page scroll.
// Our own page, not in the original LSM-SYSTEM. PK, 24-11-2026: video first - the film in a phone in the middle,
// the 7-day mission cards around it.
export default function MissionsPreviewPage() {
  return <MissionsSale fontClassName={`${kanit.variable} ${plexThai.variable}`} />;
}
