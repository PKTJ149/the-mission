# SmartPLAY (Missions) sales film: brief and script

For: the editing and production team.
Describes the film as built: draft 3.1 (30-11-2026), the version now on the Missions sale page. Draft 3 rebuilds scenes 1–6, the themes scene (7b) and the end-card week from PK's Figma storyboard (file PK-secondbrain, Section 6); voice, music and timing are the same as draft 2.
Written 26-11-2026, updated 30-11-2026. Source of truth for the words: `../VO-SCRIPT-MISSIONS.md`.

---

## 1. Brief

### What the film is for
A merchant (a web operator) watches the film and ends thinking:
"Missions give my customers a reason to come back every day, and I choose what they do."
Then they contact the team.

### The product in one line
SmartPLAY is the missions system. The site gives players a new mission every day, the system rotates them by itself, and the merchant chooses the rewards.

### Audience
Merchants and web operators. They know mini-games and promotions already. They do not need features explained; they need to see the result for their site.

### Where it plays
- Missions sale page (lsm-bo-app `/missions-preview`), inside a phone frame. It autoplays with sound, loops, and has pause and sound buttons.
- The same vertical file is meant for LINE, Telegram and social posts.

### Format
| Item | Value |
|---|---|
| Aspect | 9:16 vertical |
| Master | 1080 x 1920, 30 fps, H.264 + AAC |
| Length | 70.8 s |
| Web copy | 720 x 1280, H.264 CRF 24, AAC 128 kbps, `faststart` |
| Poster | Last frame (SmartPLAY logo end card) |

### Story: "7 days"
Follow one customer for one week. Day 1 a mission, days 2 to 5 a new one every day, day 6 they almost forget and a reminder brings them back, day 7 the big reward. Then pull back to the whole site, show that the merchant can set missions for any goal and change the missions page's theme for every festival, show the measured results, and close on the logo.

### Look
- Ground: warm dark brown from the storyboard frames. Radial glow `#481300` → `#2b0a00` → `#1d0600` → `#0e0100`.
- Accent: orange. Highlight words `#ff7044` (scenes 1–6, 7b) and `#ff8a3d` (goals and results scenes, kept from draft 2).
- Text: white, IBM Plex Sans Thai Bold. The storyboard frames (430 x 932) are mapped to the film with one scale: film = 56.25 + 2.25 × figma x, −30 + 2.25 × figma y; type sizes × 2.25.
- Recurring element: seven calendar chips (red top, "วันที่", day number in Impact) at the bottom. Today's chip grows; a finished day turns into an orange `#ff7044` tick.
- The phone shows the new missions home page from PK's Figma (a screenshot about 440 px wide, so it is a little softer than the other pieces).

### Voice
- ElevenLabs Eleven v4, voice "Raccoon - Friendly", stability 50.
- Similarity: the Minigames lines used 80; PK's later exports (vo-07b for SmartGAME and ms-07b-themes here) used 75. **Still open:** pick one for any re-record.
- Recording used: PK's take 3 (22-11-2026), cut into nine files `film/assets/voice/ms-01-problem.mp3` … `ms-09-end.mp3`, plus PK's separate line for the themes scene (29-11-2026), `ms-07b-themes.mp3`.
- Same voice as the SmartGAME film, so the two films sound like one family. Line 9 is the same words as SmartGAME's last line.

### Music and sound
- Music: HeyGen catalog, PK's pick "A", at volume 0.3, about 15 dB under the voice (measured on draft 1). Draft 2 uses `film/assets/music/bgm-missions-A-71s.m4a`: the 61 s cut with its 36.8–46.6 s section played twice (0.5 s crossfade at 46.6 s), so the music runs under the new scene.
- Sound effects sit on visible actions only: pops on text and cards, a ding on each tick, whooshes on big moves, a sting on the reward and the logo. Files in `film/assets/sfx/`.

### Rules (non-negotiable)
1. **No back office or settings screen, and no "how it is built".** Show only what players see and what the merchant gets. (Manager's rule.)
2. The name "AUTO FAST" never appears. Say "เรา" or "ระบบ".
3. SmartPLAY = missions, SmartGAME = mini-games. Never mix the two names in one film.
4. On-screen text never repeats a spoken sentence word for word, so the film works with the sound off. One keyword may appear in both.
5. No ครับ / ค่ะ at the end of voice lines.
6. Keep text out of the top 170 px and the bottom 250 px (player controls in LINE / Telegram). For TikTok / Reels, keep text above 1330 px.

---

## 2. Script, shot by shot

Times are film seconds. "VO" is the spoken line; the start time is when the voice file begins.

| # | Time | Picture | On-screen text | VO (start) | Sound effects |
|---|---|---|---|---|---|
| 1 Problem | 0 – 8 | Customer card (ฝาก ฿500, เล่น 12 เกม) with a green Online dot, over a tilted phone showing the new missions home page. Then the card drops, the status turns red "offline 20 hrs" and the phone turns grey. Then the card goes, the phone rises dim behind a giant orange "?" and the seven calendar chips appear. | "ลูกค้าฝาก  เล่นเกม" · "แล้วก็**หายไป**" · card status "Online" → "offline 20 hrs" · "พรุ่งนี้...เขาจะกลับมาไหม ?" · "?" | 0.5 · ลูกค้าเข้ามาฝาก... เล่นจบ... แล้วก็เงียบไปเลย พรุ่งนี้จะเจอกันอีกไหมนะ | pop 0.7, pop 2.75, whoosh-out 4.1 |
| 2 Day 1 | 8 – 13.6 | Phone with the missions page; day 1's calendar chip grows. The "Check in รายวัน" mission card (0/1 ครั้ง, orange เชคอิน button) slides over the phone, the "ทำภารกิจสำเร็จแล้ว !" stamp lands on it, and day 1 turns into an orange tick. | "วันที่ 1" · card "ภารกิจย่อย 1 Check in รายวัน / เช็คอิน รายวัน / 0/1 ครั้ง / เชคอิน" · stamp "ทำภารกิจสำเร็จแล้ว !" | 8.4 · แต่ถ้าเว็บคุณมีภารกิจ... แค่เปิดเข้ามา ก็มีอะไรให้ทำ มีของให้รับ | whoosh-in 8.0, pop 10.15, ding 12.4 |
| 3 Days 2–5 | 13.6 – 20.4 | One card a day, stacked like a pile coming towards us (each a little bigger). Each card first shows unfinished (0/1 ครั้ง, orange ทำภารกิจ button), its button is tapped, then the stamp lands; that day's chip grows, then ticks. The unfinished cards for days 3–5 are drawn from the Figma card component (Figma has only the stamped ones). | "วันที่ 2-5" · "ภารกิจ**ใหม่ทุกวัน**" · four stamped mission cards | 13.9 · วันต่อไปก็มีเรื่องใหม่... วันถัดไปก็มีอีก... ลูกค้าเลยมีเหตุผลให้แวะมาทุกวัน | pop + ding for each card: 14 / 14.55, 14.95 / 15.5, 15.85 / 16.4, 16.75 / 17.3 |
| 4 Day 6 reminder | 20.4 – 27.6 | Day 6's chip grows and shakes. The MISSION ALERT sheet pops up (weekly mission, countdown, sub-missions). A big gold bell drops in and rings, the countdown block comes forward, the caption lands; at the end day 6 ticks. | "วันที่ 6" · "ลูกค้าเกือบ**ลืม**" · "แจ้งเตือนภารกิจ MISSION ALERT!" · countdown "เหลือเวลาอีก 2 - 23 : 45 : 23" · "แจ้งเตือนเอง **นับถอยหลังให้**" | 20.8 · แล้วถ้าลูกค้าลืมล่ะ... ระบบจะเด้งเตือนให้ แล้วบอกด้วยว่าเหลือเวลาอีกเท่าไหร่ | pop 22.45, pop 25.9, ding 26.7 |
| 5 Day 7 reward | 27.6 – 34 | Day 7 ticks and all seven chips hop. The Mission Complete badge pops in, moves up, and the reward panel rises under it. Then both go and a big black-and-gold gift box pops in. | "วันที่ 7" · "ครบทุกภารกิจ" · panel "รางวัลที่ได้รับ +100 ฿, +100 pt, +2 สิทธิ์ ×3 / ยืนยันรับของรางวัล" · "**รับรางวัลใหญ่**ทันที" | 28 · พอทำครบ... ของชิ้นใหญ่ที่รออยู่ ก็เป็นของลูกค้าทันที | ding 28.1, whoosh-in 29.7, sting 30.2 |
| 6 Everyone | 34 – 39 | Seven ticks in a row. They shrink into one row of a grid of day cells (every customer); orange dots light up one at a time, spreading out from that row, while the camera pulls right back, until the whole grid is lit. A dark panel holds the headline. | "ไม่ใช่แค่คนเดียว" · "ทั้งเว็บ **กลับมาทุกวัน**" | 34.5 · คูณด้วยลูกค้าทุกคนของคุณ... เว็บก็คึกคักได้ทุกวัน | wall whoosh 34.1 |
| 7 Goals | 39 – 46.6 | Four goal → mission pairs slide in one by one (dark goal chip, arrow, white mission card). | "ตั้งภารกิจได้ **ตามเป้าหมายของคุณ**" · อยากให้ลูกค้าฝากเพิ่ม → ฝากสะสมครบยอด · อยากดันค่ายเกมที่เลือก → เล่นค่ายนี้ให้ครบเทิร์น · อยากได้ลูกค้าใหม่ → ชวนเพื่อนที่ฝากจริง · อยากดึงลูกค้าเก่ากลับมา → ต้อนรับกลับ เฉพาะกลุ่ม · "ระบบเดียว ตั้งได้ทุกแบบ" | 39.4 · อยากให้ฝากเพิ่ม... อยากดันเกมไหน... หรืออยากได้ลูกค้าใหม่... เลือกภารกิจให้ตรงใจได้เลย | pop on each pair: 39.85, 41.1, 42.3, 43.3 |
| 7b Themes | 46.6 – 56.4 | PK's four theme pages in a phone, one after another, each with its name pill and decorations: Chinese New Year (lanterns), Christmas (Santa's sleigh, tree, snowman), Songkran (water bowls splashing), Halloween (moon, haunted house, bats, jack-o'-lantern). Then all four phones together with their names; they hop one after another. | "ธีมภารกิจ" · "**เปลี่ยนได้ทุกเทศกาล**" · pills "ตรุษจีน", "คริสต์มาส", "สงกรานต์", "ฮาโลวีน" · "เว็บคุณ **สดใหม่ตลอดปี**" | 46.75 · ปรับธีมภารกิจได้ตามใจ... ไม่ว่าเทศกาลไหนก็ไม่พลาด... ต่อยอดโอกาสทางธุรกิจ... ให้สมาชิกตื่นตาตื่นใจทุกครั้งที่เข้ามาเล่น | whoosh-in on each theme 47.85, 48.85, 49.65, 50.45 · wall whoosh 51.3 · name pops 51.85–52.3 · ding 53.1 |
| 8 Results | 56.4 – 63.8 | A rising line; the big number counts up to +94%, then a second card with +52%. Footnote at the bottom. | "หลังเริ่มใช้ภารกิจ" · "ผลลัพธ์ **ที่วัดได้จริง**" · "เข้าเว็บทุกวัน +94%" · "+52% ลูกค้าเก่ากลับมา" · "* เทียบกับช่วงก่อนใช้งาน" | 56.8 · แล้วผลที่ได้... คนเข้าเว็บทุกวันเพิ่มขึ้นเกือบเท่าตัว... ลูกค้าที่หายไปก็กลับมา | ding 60.2, pop 60.9 |
| 9 End card | 63.8 – 70.8 | SmartPLAY logo animation over orange rays. The seven calendar chips drop in at the top (day 1 ticked) and the rest tick one by one; then the button. Holds to the end. | SmartPLAY logo · "ภารกิจ ที่ทำให้ลูกค้า **กลับมาทุกวัน**" · button "ติดต่อเปิดใช้งาน" · "สนใจ ทักทีมงานได้เลย" | 67.4 · สนใจ... ทักทีมงานได้เลย | whoosh-in 63.85, pop 64.4, pop 64.92, sting 65.25 |

**Bold** in the on-screen column = the orange highlight word.

---

## 3. Voice lines, ready to paste into ElevenLabs

One file per line, same voice and settings. Audio tags are only ones already tested with this voice.

| File | Text |
|---|---|
| `ms-01-problem.mp3` | `[curious] ลูกค้าเข้ามาฝาก... เล่นจบ... [sighs] แล้วก็เงียบไปเลย [tired] พรุ่งนี้จะเจอกันอีกไหมนะ` |
| `ms-02-day1.mp3` | `[excited] แต่ถ้าเว็บคุณมีภารกิจ... [happily] แค่เปิดเข้ามา ก็มีอะไรให้ทำ มีของให้รับ` |
| `ms-03-days.mp3` | `[happily] วันต่อไปก็มีเรื่องใหม่... วันถัดไปก็มีอีก... ลูกค้าเลยมีเหตุผลให้แวะมาทุกวัน` |
| `ms-04-reminder.mp3` | `[curious] แล้วถ้าลูกค้าลืมล่ะ... [excited] ระบบจะเด้งเตือนให้ แล้วบอกด้วยว่าเหลือเวลาอีกเท่าไหร่` |
| `ms-05-reward.mp3` | `[excited] พอทำครบ... [happily] ของชิ้นใหญ่ที่รออยู่ ก็เป็นของลูกค้าทันที` |
| `ms-06-everyone.mp3` | `คูณด้วยลูกค้าทุกคนของคุณ... เว็บก็คึกคักได้ทุกวัน` (no tag on purpose: a calm line between two lively ones) |
| `ms-07-goals.mp3` | `[happily] อยากให้ฝากเพิ่ม... อยากดันเกมไหน... หรืออยากได้ลูกค้าใหม่... [excited] เลือกภารกิจให้ตรงใจได้เลย` |
| `ms-07b-themes.mp3` | PK's own ElevenLabs file (29-11-2026, stability 50, similarity 75, no tags). Words: ปรับธีมภารกิจได้ตามใจ ไม่ว่าเทศกาลไหนก็ไม่พลาด ต่อยอดโอกาสทางธุรกิจ ให้สมาชิกตื่นตาตื่นใจทุกครั้งที่เข้ามาเล่น |
| `ms-08-results.mp3` | `[excited] แล้วผลที่ได้... คนเข้าเว็บทุกวันเพิ่มขึ้นเกือบเท่าตัว... [happily] ลูกค้าที่หายไปก็กลับมา` |
| `ms-09-end.mp3` | `[happily] สนใจ... ทักทีมงานได้เลย` (same words as SmartGAME `vo-09-end.mp3`; either file works) |

Listen for: ภารกิจ (พา-ระ-กิด), คึกคัก (คึก-คัก), เท่าตัว (เท่า-ตัว). Check that no tag is read aloud.

---

## 4. Claims: what is real and what is illustration

| Item | Status |
|---|---|
| +94% daily visits, +52% old customers returning | PK's measured figures (22-11-2026), on sites using missions. Keep the footnote "* เทียบกับช่วงก่อนใช้งาน". |
| "เกือบเท่าตัว" (VO 8) | True only for +94%. Do not reuse for another number. |
| Reminder pop-up, floating button, countdown | Real selling points (pop-up on login, floating button, countdown shown to the player). |
| Mission conditions and rewards on the cards ("ฝากครบ 500 บาท", "+1 สิทธิ์", "02:14:36") | Illustrations, not real mission data. |
| The reminder pop-up (MISSION ALERT) | PK's design from the Figma storyboard (draft 3). The countdown digits and mission data on it are illustrations. |
| Customer card status (shot 1) | The card is PK's; its own printed status ("หายไป 20 ชม.") was painted out so the film's "Online" / "offline 20 hrs" reads cleanly. |
| Crowd grid (shot 6) | Drawn by us after the look of PK's frames 14–15; it is not data. |
| The curve shape in shot 8 | Illustration. Only the percentages are measured. |
| The four festival theme pages in shot 7b | PK's theme designs from Figma (draft 3). Draft 2 used re-colours made by us. |

---

## 5. Files

| What | Where |
|---|---|
| Storyboard stills (approved) | `sale-video/storyboard/missions-v1/stills/shot-01.png` … `shot-07.png` |
| Film project (HyperFrames) | `sale-video/film-missions/` (`index.html` + `compositions/m1-problem.html` … `m9-end.html`, `m7b-themes.html`, `logo.html`) |
| Master render | `sale-video/film-missions/renders/missions-draft-3.1.mp4` (drafts 1, 2 and 3 kept) |
| Storyboard pieces from Figma | `sale-video/film/assets/missions-v3/` (cards, alert sheet, badge, reward panel, theme pages, decorations; grid images drawn by us) |
| Draft 3 vs Figma, every frame | `sale-video/storyboard/missions-v3/draft3-vs-figma-1.png`, `-2.png` |
| Draft 2 scene files | `sale-video/film-missions-draft2-src/` |
| Logo animation alone | `sale-video/film-missions/renders/smartplay-logo-animation.mp4` |
| Web copy + poster | `lsm-bo-app/public/missions-preview/video/smartplay-missions.mp4`, `smartplay-missions-poster.jpg` |
| Voice files | `sale-video/film/assets/voice/ms-01-problem.mp3` … `ms-09-end.mp3` (raw takes in `sale-video/voice/missions-export/`) |
| Music | `sale-video/film/assets/music/bgm-missions-A-71s.m4a` (draft 1: `bgm-missions-A-61s.m4a`; other candidates in `film-missions/music-candidates/`) |
| Sound effects | `sale-video/film/assets/sfx/` |
| Fonts | `sale-video/film/assets/fonts/` (IBM Plex Sans Thai) |

---

## 6. Still open

1. The phone screenshots from Figma are about 440 px wide: replace them with higher-resolution exports if available.
2. Voice similarity setting: 75 or 80. Use one value for every re-recorded line.
3. Who "ทีมงาน" is on the end card (sales team, account manager, LINE OA). The card may need a real contact.
4. If the film is re-cut: re-encode the web copy with the settings above and replace the poster.
