# Missions sales film: voiceover script (draft 1)

Status: recorded by PK 22-11-2026 as one long file, four takes (`voice/missions-export/`, unpacked from PK's ZIP). Film draft 1 uses take 3 (the 22:41:35 export), cut at the pauses into nine files `film/assets/voice/ms-01-problem.mp3` … `ms-09-end.mp3`; each cut was checked by transcription. Takes 1 and 2 say "บอกเลยว่า" where the script has "บอกด้วยว่า"; takes 3 and 4 match the script. Claude cannot hear: the choice of take 3 over take 4 is not a quality judgement.
Storyline A, "7 days": follow one customer for a week. Stills: `storyboard/missions-v1/stills/` (9 shots).
Film project: `film-missions/`. Draft 1 (22-11-2026): 61 s, render `film-missions/renders/missions-draft-1.mp4`. Scene cuts 0 / 8 / 13.6 / 20.4 / 27.6 / 34 / 39 / 46.6 / 54 s; voice lines start at 0.5 / 8.4 / 13.9 / 20.8 / 28 / 34.5 / 39.4 / 47 / 57.6 s. Music at volume 0.3, about 15 dB under the voice (measured).
Voice: the same as the Minigames film, ElevenLabs Eleven v4, "Raccoon - Friendly", stability 50.
Similarity: the Minigames script says 80, but PK's latest export (vo-07b, 22-11-2026) was made at 75. PK to pick one and use it for all nine lines.

## Rules this script follows
Same rules as `VO-SCRIPT.md`:
- The name "AUTO FAST" never appears. The script says "เรา" or "ระบบ".
- No settings screen and no "how it is built" (manager's rule). Only what players see and what the merchant gets.
- On-screen text never repeats a spoken sentence word for word, so the film still works with the sound off. A single keyword may appear in both.
- No ครับ / ค่ะ at the end of lines.
- Only audio tags already tested with this voice: `[curious]` `[sighs]` `[tired]` `[excited]` `[pause]` `[happily]`.

## The script

| VO | Shot | On screen (from the stills) | Voice | Est. length |
|---|---|---|---|---|
| 1 | 1 problem | "ลูกค้าฝาก เล่น แล้วก็หายไป" / "พรุ่งนี้… เขาจะกลับมาไหม?" | ลูกค้าเข้ามาฝาก... เล่นจบ... แล้วก็เงียบไปเลย พรุ่งนี้จะเจอกันอีกไหมนะ | 5.5 s |
| 2 | 2 day 1 | "วันที่ 1" / card "เช็กอินเข้าเว็บ +1 สิทธิ์" | แต่ถ้าเว็บคุณมีภารกิจ... แค่เปิดเข้ามา ก็มีอะไรให้ทำ มีของให้รับ | 5 s |
| 3 | 3 days 2-5 | "วันที่ 2 → 6 · ภารกิจใหม่ทุกวัน" / four mission cards | วันต่อไปก็มีเรื่องใหม่... วันถัดไปก็มีอีก... ลูกค้าเลยมีเหตุผลให้แวะมาทุกวัน | 5.5 s |
| 4 | 3b day 6 | "วันที่ 6 · ลูกค้าเกือบลืม" / pop-up, countdown / "แจ้งเตือนเอง นับถอยหลังให้" | แล้วถ้าลูกค้าลืมล่ะ... ระบบจะเด้งเตือนให้ แล้วบอกด้วยว่าเหลือเวลาอีกเท่าไหร่ | 5.5 s |
| 5 | 4 day 7 | "วันที่ 7" / "ครบทุกภารกิจ รับรางวัลใหญ่" | พอทำครบ... ของชิ้นใหญ่ที่รออยู่ ก็เป็นของลูกค้าทันที | 4 s |
| 6 | 5 pull back | "ไม่ใช่แค่คนเดียว ทั้งเว็บ กลับมาทุกวัน" | คูณด้วยลูกค้าทุกคนของคุณ... เว็บก็คึกคักได้ทุกวัน | 4 s |
| 7 | 5b goals | "ตั้งภารกิจได้ ตามเป้าหมายของคุณ" / four goal → mission pairs / "ระบบเดียว ตั้งได้ทุกแบบ" | อยากให้ฝากเพิ่ม... อยากดันเกมไหน... หรืออยากได้ลูกค้าใหม่... เลือกภารกิจให้ตรงใจได้เลย | 7 s |
| 8 | 6 results | "ผลลัพธ์ที่วัดได้จริง" / "เข้าเว็บทุกวัน +94%" / "ลูกค้าเก่ากลับมา +52%" | แล้วผลที่ได้... คนเข้าเว็บทุกวันเพิ่มขึ้นเกือบเท่าตัว... ลูกค้าที่หายไปก็กลับมา | 6 s |
| 9 | 7 ending | SmartPLAY logo / "ภารกิจ ที่ทำให้ลูกค้า กลับมาทุกวัน" / button | สนใจ... ทักทีมงานได้เลย | 2.7 s |

Total speech about 45 s. With picture-only moments (the countdown ticking, the reward burst, the pull-back, the logo animation) the film comes to about 62 to 65 s.
Lengths are estimates from the Minigames recordings (about 3.5 to 5 Thai syllables a second, plus about 0.4 s for each `...`). The real lengths come from the generated files; each scene is then re-timed to its voice, as in the Minigames film.

## Paste into ElevenLabs (one file per line)
Make each line a separate file, all with the same voice and settings, so one line can be redone without the others. Save them in `sale-video/voice/` with the names below.

`ms-01-problem.mp3`
```text
[curious] ลูกค้าเข้ามาฝาก... เล่นจบ... [sighs] แล้วก็เงียบไปเลย [tired] พรุ่งนี้จะเจอกันอีกไหมนะ
```

`ms-02-day1.mp3`
```text
[excited] แต่ถ้าเว็บคุณมีภารกิจ... [happily] แค่เปิดเข้ามา ก็มีอะไรให้ทำ มีของให้รับ
```

`ms-03-days.mp3`
```text
[happily] วันต่อไปก็มีเรื่องใหม่... วันถัดไปก็มีอีก... ลูกค้าเลยมีเหตุผลให้แวะมาทุกวัน
```

`ms-04-reminder.mp3`
```text
[curious] แล้วถ้าลูกค้าลืมล่ะ... [excited] ระบบจะเด้งเตือนให้ แล้วบอกด้วยว่าเหลือเวลาอีกเท่าไหร่
```

`ms-05-reward.mp3`
```text
[excited] พอทำครบ... [happily] ของชิ้นใหญ่ที่รออยู่ ก็เป็นของลูกค้าทันที
```

`ms-06-everyone.mp3`
```text
คูณด้วยลูกค้าทุกคนของคุณ... เว็บก็คึกคักได้ทุกวัน
```

`ms-07-goals.mp3`
```text
[happily] อยากให้ฝากเพิ่ม... อยากดันเกมไหน... หรืออยากได้ลูกค้าใหม่... [excited] เลือกภารกิจให้ตรงใจได้เลย
```

`ms-08-results.mp3`
```text
[excited] แล้วผลที่ได้... คนเข้าเว็บทุกวันเพิ่มขึ้นเกือบเท่าตัว... [happily] ลูกค้าที่หายไปก็กลับมา
```

`ms-09-end.mp3` (the same words as the Minigames film's `vo-09-end.mp3`; that file can be reused instead of recording again)
```text
[happily] สนใจ... ทักทีมงานได้เลย
```

Line 6 has no tag on purpose: a calm, sure line between two lively ones, the same choice as line 6 of the Minigames script.

## Why the lines are written this way
- Every line says something different from the words on its shot, so sound-off viewers and listeners get the same story from two sides. Three first drafts repeated the screen ("ไม่ใช่แค่คนเดียว", "ตั้งภารกิจได้ตามเป้าหมายของคุณ", "แจ้งเตือนเอง นับถอยหลัง") and were reworded.
- Line 1 is a question the merchant already asks themselves; the film answers it shot by shot and line 9 closes on the same contact line as the Minigames film, so the two films sound like one family.
- Line 8 says "เกือบเท่าตัว" for +94% and gives no number for +52%: the exact numbers are on screen.

## Listen for these when generating
Words Thai text-to-speech often gets wrong. If one sounds off, retype it the way it is said and generate that line again:
- ภารกิจ (พา-ระ-กิด)
- คึกคัก (คึก-คัก)
- เท่าตัว (เท่า-ตัว)

Also check that no tag is read aloud as a word.

## Claims to keep an eye on
- "+94%" (daily visits) and "+52%" (old customers returning) are PK's measured figures (22-11-2026). PK confirmed (22-11-2026) they were measured on sites using missions, so shot 6's "หลังเริ่มใช้ภารกิจ" stands.
- "เกือบเท่าตัว" is true for +94%. Do not use it for any other figure.
- "ระบบจะเด้งเตือนให้" and "บอกว่าเหลือเวลาอีกเท่าไหร่" come from the selling points (MS-7: login pop-up, floating button, countdown shown to the player).
- "เลือกภารกิจให้ตรงใจ" covers MS-2 (deposit, turnover by game provider, friend-referral conditions) and MS-6 (target groups). No settings screen is shown.
- The day cards' conditions and rewards in shots 2, 3 and 3b ("ฝากครบ 500 บาท", "+1 สิทธิ์", the 02:14:36 timer) are illustrations, not real mission data.

## Still open
- The pop-up in shot 3b is drawn by Claude; the six real pop-up designs are still waiting on Figma.

## Settled
- Brand (PK, 22-11-2026): each product keeps its own name. Missions = SmartPLAY, mini-games = SmartGAME. Never mix the two in one film or page.
- Music (PK, 22-11-2026): candidate A from the HeyGen catalog, 63 s, saved as `film/assets/music/bgm-missions-A-63s.mp3`. Trim or extend to the final film length once the voice is in. The other two candidates stay in `film-missions/music-candidates/`.

## Draft 2: themes line (29-11-2026)
PK asked for a scene about changing the missions page's theme and supplied the line as one ElevenLabs file (Raccoon - Friendly, stability 50, similarity 75, v4, 9.48 s), copied unchanged to `film/assets/voice/ms-07b-themes.mp3`.
Words (checked by transcription): "ปรับธีมภารกิจได้ตามใจ... ไม่ว่าเทศกาลไหนก็ไม่พลาด... ต่อยอดโอกาสทางธุรกิจ... ให้สมาชิกตื่นตาตื่นใจทุกครั้งที่เข้ามาเล่น". Phrases start at about 0.05 / 2.0 / 4.62 / 6.25 s in the file. Loudness -16.2 LUFS, the same as its neighbours (-16.4), so it plays at volume 1.
Placed as scene 7b after the goals scene (film 46.6 to 56.4 s, voice from 46.75 s); scenes 8 and 9 moved 9.8 s later; film 70.8 s. On screen: "ธีมภารกิจ เปลี่ยนได้ทุกเทศกาล", four festival pills, and "เว็บคุณ สดใหม่ตลอดปี" (does not repeat the spoken line).
The themed pages are re-colours of the real missions page (illustrations, `film/assets/missions/theme-*.png`), not real theme designs.
