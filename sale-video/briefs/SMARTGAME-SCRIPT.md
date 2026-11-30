# SmartGAME (Mini-games) sales film: script

For: the editing and production team.
Describes the film as built: v3 draft 5 (22-11-2026), with the music swapped to the gap-free cut on 24-11-2026. This is the version now on the Minigames sale page.
Written 26-11-2026. Voice lines 1–3 below are the words actually recorded (checked by transcription), which differ from the first draft in `../VO-SCRIPT.md`.

---

## 1. Quick brief

| Item | Value |
|---|---|
| Goal | A merchant ends the film thinking "one system gives me a new game for every festival, and I don't have to buy another system", then contacts the team. |
| Product | SmartGAME, the mini-game system: one system, the look of the game changes for any festival. |
| Audience | Merchants and web operators who already run mini-games. |
| Where it plays | Minigames sale page (lsm-bo-app `/minigames-preview`) in a phone frame, autoplay with sound, loop; also LINE, Telegram and social posts. |
| Format | 9:16, master 1080 x 1920, 30 fps, H.264 + AAC, **60 s**. Web copy 720 x 1280, CRF 24, AAC 128 kbps, `faststart`. |
| Story | Hook (can your games change this much?) → problem (every site has the same 3 games; a new one means buying another system) → reveal (our one system) → re-skin → a year of festivals → wall of games → three extra features → measured results → claim and end card. |
| Look | Deep purple ground (`#06031a`, radial `#5a2bd0` → `#2a1178` → `#120836`). Gradient headline words cyan `#7df3ff` → lilac `#b9a2ff`. White pills, glass panels, flat phone frames with a violet glow. CTA: violet-to-magenta pill. IBM Plex Sans Thai Medium / SemiBold / Bold. |
| Voice | ElevenLabs Eleven v4, "Raccoon - Friendly", stability 50, similarity 80. Lines 1–3 are one re-timed file, the rest one file per line. |
| Music | HeyGen catalog bgm_003, cut to 60 s without a gap (`film/assets/music/bgm-003-60s-nogap.m4a`), volume 0.5, about 13 dB under the voice. |
| Sound effects | On visible actions only: pops, dings, whooshes, a sting on the logo moments. Files in `film/assets/sfx/`. |

### Rules (non-negotiable)
1. **No back office or settings screen, and no "how it is built"** (no "upload 3 images", no build steps). Show only what players see and what the merchant gets. (Manager's rule.)
2. The name "AUTO FAST" never appears. Say "เรา" or "ระบบ".
3. SmartGAME = mini-games, SmartPLAY = missions. Never mix the two names in one film.
4. No festival names in the voice. Festival names go on screen only.
5. On-screen text never repeats a spoken sentence word for word. One keyword ("ระบบเดียว") may appear in both.
6. Show only pick-and-reveal games and the wheel. Never slot machines or scratch cards.
7. Keep text out of the top 170 px and the bottom 250 px (player controls in LINE / Telegram). For TikTok / Reels, keep text above 1330 px.

---

## 2. Script, shot by shot

Times are film seconds. VO times are when each phrase starts.

| # | Time | Picture | On-screen text | VO (start) | Sound effects |
|---|---|---|---|---|---|
| 1 Hook | 0 – 3 | Opens straight on game art: three diagonal bands, each cutting through three festival themes (heart boxes, Songkran bowls, lucky cards). In the last quarter second the colour drains into the grey problem scene. | "มินิเกมบนเว็บคุณ" · "เปลี่ยนได้ **ขนาดนี้ไหม?**" | 1.15 · ยังใช้มินิเกมเดิม ๆ อยู่หรือเปล่า | whoosh-in 0, pop 1.0, pop 1.9, whoosh-out 2.7 |
| 2 Problem | 3 – 12.2 | Each game is a hero for one word, using PK's own pictures: a gift box bursts open with coins, then a Lucky Cards card, then a neon wheel that spins and stops on 1,500. The three are copied until the colour is gone (six plain sites, A to F). Then a tower of systems stacks up, each with a red "+ ซื้อเพิ่ม" tag, and falls. | "กล่องสุ่ม" → "เปิดไพ่" → "วงล้อ" · prize "คุณได้รับ 1,500 เครดิต" · "เว็บ A … เว็บ F" · "กล่องสุ่ม · เปิดไพ่ · วงล้อ / เว็บไหนก็มี" · "อยากได้เกมใหม่? **ต้องซื้ออีกระบบ**" · tower "ระบบ 1 / 2 / 3", "+ ซื้อเพิ่ม" | 3.05 กล่องสุ่ม · 4.6 เปิดไพ่ · 5.9 วงล้อ · 7.3 เว็บไหนก็มี · 8.75 อยากจะเปลี่ยนก็ต้องซื้อเพิ่ม · 10.4 น่าเบื่อใช่ไหมล่ะ | pop 3.3, whoosh 3.42, whoosh 4.55, ding 5.45, wheel whoosh 5.85, ding 6.95, whoosh 7.25, pops 9 / 9.5 / 10 / 10.5 (tower), whoosh-out 11.8 |
| 3 Reveal | 12.2 – 15.4 | Colour comes back. Light rays, the SmartGAME logo, then the one-system line. | SmartGAME logo · "ของเรา · **ระบบเดียว**" · "เปลี่ยนหน้าตาเกมได้ทุกเทศกาล" | 12.4 แต่ระบบของเรา · 14.2 จ่ายครั้งเดียว | sting 12.4, pop 14.2 |
| 4 Re-skin | 15.4 – 19.6 | One game page in a phone changes in three numbered steps (PK's Figma frames): new background → new game items (nine pouches pop in) → new colours on the whole page. Ends on the Chinese New Year page. | "เกมเดิม" · "**เปลี่ยนได้ทั้งหน้า**" · step tags "1 พื้นหลัง", "2 ตัวเกม", "3 สีทั้งหน้า" | 16.0 · สร้างสรรค์มินิเกมได้ไม่จำกัด | whoosh 15.35, ding 16.1, ding 16.9, ding 17.9, wall whoosh 19.2 |
| 5 Festivals | 19.6 – 30.6 | Six festivals in calendar order, about 1.83 s each. Each one wipes in behind a glowing edge, first shows its whole game page, then zooms into the nine items, which rock side to side. Festival name, month, a tint and decorations come in with the zoom. A festival bar at the bottom highlights the current one. | Per stop: name + month. ตรุษจีน (มกราคม – กุมภาพันธ์) · วาเลนไทน์ (กุมภาพันธ์) · สงกรานต์ (เมษายน) · ฮาโลวีน (ตุลาคม) · ลอยกระทง (พฤศจิกายน) · คริสต์มาส (ธันวาคม) | 19.9 · ถึงหน้าเทศกาลเมื่อไหร่... ก็ปล่อยเกมใหม่ได้เลย<br>24.4 · ลูกค้าได้เล่นของใหม่... ไม่มีเบื่อ | whoosh-in on each change: 21.25, 23.08, 24.91, 26.74, 28.57 |
| 6 Wall of games | 30.6 – 36.6 | Three upright columns of real game screens scroll in opposite directions, then the camera pulls back to seven columns while real game names pop out one after another. | "สร้างสรรค์เกม" · "ได้**หลากหลาย** ดั่งใจนึก" · game name cards | 31.0 · ทั้งปี... ไม่ต้องซื้อระบบใหม่สักครั้ง | wall whoosh 30.4, name pops every 0.3 s from 32.8 to 34.9 |
| 7 Features | 36.6 – 43.2 | One feature per screen, each with its own small animation. 01: a deposit lands and the play-rights counter ticks 10 → 11. 02: a budget bar fills and stops at its cap. 03: a mission card ticks done and drops a play right. | "01 / 03 แจกสิทธิ์ **อัตโนมัติ** · ฝากปุ๊บ ได้สิทธิ์เล่นปั๊บ" (ลูกค้าฝากเงิน ฿500 → สิทธิ์เล่นเกม 10 → 11, +1)<br>"02 / 03 คุมงบได้ **อยู่มือ** · ตั้งเพดานงบแจกรางวัลเองได้" (งบรางวัลที่ใช้ไป / เพดานงบ / ✓ ไม่เกินงบที่ตั้งไว้)<br>"03 / 03 ผูกกับ **ภารกิจ** · ทำภารกิจสำเร็จ ได้สิทธิ์เล่น" (ภารกิจวันนี้ / ทำสำเร็จแล้ว / ได้รับ สิทธิ์เล่นเกม +1) | 36.8 แจกสิทธิ์ให้ลูกค้าอัตโนมัติ · 39.0 คุมงบได้อยู่มือ · 40.7 แถมผูกกับภารกิจได้อีก | ding 37.5, ding 39.7, ding 41.5 |
| 8 Results | 43.2 – 51.2 | One metric at a time on a rising line from a "เริ่มใช้" (start) marker. The line, the number and the colour wash change with each topic; tabs at the top tick off as each is shown. | "หลังเริ่มใช้ SmartGame" · "ผลลัพธ์ **ที่วัดได้จริง**" · tabs "เล่นซ้ำ / ฝากบ่อยขึ้น / ยอดฝาก" · "ลูกค้าเล่นซ้ำ +82%" · "ฝากบ่อยขึ้น +65%" · "ยอดฝาก +87%" · "* เทียบกับช่วงก่อนใช้งาน" | 43.5 แล้วผลที่ได้ · 44.85 ลูกค้ากลับมาเล่นซ้ำ · 46.8 ฝากบ่อยขึ้น · 48.0 ยอดฝากของเว็บ ก็โตตาม | pop 44.85, pop 46.8, pop 48 |
| 9 Claim + end card | 51.2 – 60 | Three phones side by side keep changing game every 1.15 s until the last frame (eight screens each, none repeated). The SmartGAME logo builds, then the button. | "**ระบบเดียว**" · "เกมไม่ซ้ำ ทุกเทศกาล" · SmartGAME logo · "มินิเกม สำหรับ**ทุกเทศกาล**" · button "ติดต่อเปิดใช้งาน" | 51.4 · ระบบเดียว... เปลี่ยนเป็นเกมไหนก็ได้ ทุกเทศกาล!<br>56.0 · สนใจ... ทักทีมงานได้เลย | whoosh-in 55.4, sting 55.8, pop 56.6 |

**Bold** in the on-screen column = the gradient highlight word.
Features VO times (shot 7) are from the scene notes, rounded to 0.1 s.

---

## 3. Voice lines

### As recorded (used in the film)
| File | Start | Words |
|---|---|---|
| `vo-01-03-v3-timed.wav` (one file, lines 1–3, placed at 1.0 s) | 1.0 | ยังใช้มินิเกมเดิม ๆ อยู่หรือเปล่า · กล่องสุ่ม · เปิดไพ่ · วงล้อ · เว็บไหนก็มี · อยากจะเปลี่ยนก็ต้องซื้อเพิ่ม · น่าเบื่อใช่ไหมล่ะ · แต่ระบบของเรา · จ่ายครั้งเดียว · สร้างสรรค์มินิเกมได้ไม่จำกัด |
| `vo-04-festival.mp3` | 19.9 | ถึงหน้าเทศกาลเมื่อไหร่... ก็ปล่อยเกมใหม่ได้เลย |
| `vo-05-festival.mp3` | 24.4 | ลูกค้าได้เล่นของใหม่... ไม่มีเบื่อ |
| `vo-06-payoff.mp3` | 31.0 | ทั้งปี... ไม่ต้องซื้อระบบใหม่สักครั้ง |
| `vo-07-also.mp3` | 36.8 | แจกสิทธิ์ให้ลูกค้าอัตโนมัติ... คุมงบได้อยู่มือ... แถมผูกกับภารกิจได้อีก |
| `vo-07b-results.mp3` (plays at volume 1.3, it is about 2 dB quieter) | 43.5 | แล้วผลที่ได้... ลูกค้ากลับมาเล่นซ้ำ... ฝากบ่อยขึ้น... ยอดฝากของเว็บ ก็โตตาม |
| `vo-08-claim.mp3` | 51.4 | ระบบเดียว... เปลี่ยนเป็นเกมไหนก็ได้ ทุกเทศกาล! |
| `vo-09-end.mp3` | 56.0 | สนใจ... ทักทีมงานได้เลย |

### Ready to paste into ElevenLabs (for re-records of lines 4–9)
```text
vo-04  [excited] ถึงหน้าเทศกาลเมื่อไหร่... ก็ปล่อยเกมใหม่ได้เลย
vo-05  [happily] ลูกค้าได้เล่นของใหม่... ไม่มีเบื่อ
vo-06  ทั้งปี... ไม่ต้องซื้อระบบใหม่สักครั้ง
vo-07  [happily] แจกสิทธิ์ให้ลูกค้าอัตโนมัติ... คุมงบได้อยู่มือ... แถมผูกกับภารกิจได้อีก
vo-07b [excited] แล้วผลที่ได้... ลูกค้ากลับมาเล่นซ้ำ... ฝากบ่อยขึ้น... [happily] ยอดฝากของเว็บ ก็โตตาม
vo-08  [excited] ระบบเดียว... [happily] เปลี่ยนเป็นเกมไหนก็ได้ ทุกเทศกาล!
vo-09  [happily] สนใจ... ทักทีมงานได้เลย
```
Lines 1–3 were recorded by PK as one take and re-timed to the picture; there is no paste-ready tagged version of the recorded words. If they are re-recorded, keep each phrase landing on its picture (times in the shot table).

Listen for: อัตโนมัติ (อัด-ตะ-โน-มัด), ภารกิจ (พา-ระ-กิด), เทศกาล (เทด-สะ-กาน). Check that no tag is read aloud.

---

## 4. Claims: what is real and what is illustration

| Item | Status |
|---|---|
| +82% repeat play, +65% deposit frequency, +87% deposits | PK's measured figures (22-11-2026). Not yet recorded: which sites, how many, over what period. Keep the footnote "* เทียบกับช่วงก่อนใช้งาน". |
| The curve shapes in shot 8 | Illustration. Only the percentages are measured. |
| "ต้องซื้ออีกระบบ", "อยากจะเปลี่ยนก็ต้องซื้อเพิ่ม" | PK's market knowledge, not checked. No competitor is named or shown. |
| "เปลี่ยนเป็นเกมไหนก็ได้" | True for the look of the game. Show only pick-and-reveal games and the wheel. |
| "ฝากปุ๊บ ได้สิทธิ์เล่นปั๊บ", "ตั้งเพดานงบ" | Real selling points (automatic rights from deposits, budget caps). |
| ฿500 deposit, 10 → 11 rights count, crate labels, "เว็บ A–F" | Illustrations. |
| 1,500 เครดิต prize | Matches the wheel's real top segment. |

---

## 5. Files

| What | Where |
|---|---|
| Storyboard stills (approved) | `sale-video/storyboard/v3/stills/` (`shot-01.png` … `shot-08.png`, plus festival and results variants) |
| Film project (HyperFrames) | `sale-video/film-v3/` (`index.html` + `compositions/s1-hook.html` … `s8-end.html`) |
| Last full render | `sale-video/film-v3/renders/smartgame-v3-draft-5.mp4` (before the music swap) |
| Web copy + poster (current) | `lsm-bo-app/public/minigames-preview/video/smartgame.mp4`, `smartgame-poster.jpg` |
| Festival and re-skin pages | `sale-video/film/assets/fest/` (from PK's Figma, "Section 6" and "Section 7") |
| Voice files | `sale-video/film/assets/voice/` (raw takes in `sale-video/voice/`) |
| Music | `sale-video/film/assets/music/bgm-003-60s-nogap.m4a` |
| Sound effects | `sale-video/film/assets/sfx/` |
| Fonts | `sale-video/film/assets/fonts/` (IBM Plex Sans Thai) |

---

## 6. Still open

1. The hook (shot 1) still uses the older festival screenshots, not PK's new Figma pages.
2. Results figures: confirm which sites and what period, so the footnote can say more.
3. Who "ทีมงาน" is on the end card (sales team, account manager, LINE OA). The card may need a real contact.
4. The full-quality master after the music swap: `film-v3/renders/` has no render newer than draft 5. Re-render from `film-v3/` before handing a master to anyone.
