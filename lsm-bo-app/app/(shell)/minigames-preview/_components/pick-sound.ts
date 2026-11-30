// Sounds for the five "pick one of nine" festival games (PK, 23-11-2026):
//   reveal(theme) - a short effect when the picked item flies to the middle (frame 2)
//   crackerPop / fuseHiss - the Chinese New Year firecracker show, driven by firecrackers.tsx
//   pumpkinRumble / pumpkinBurst / batSwarm - the Halloween bat show, driven by bat-swarm.tsx
//   giftSpill / santaPop / hoHoHo / sleighAway - the Christmas Santa show, driven by santa-show.tsx
//   jingle(theme) - a short tune in the festival's mood on the prize screen (frame 3), played once
// Everything is made with the Web Audio API, so there are no sound files. The tunes are public-domain melodies
// (Auld Lang Syne, Jingle Bells, Bach's Toccata in D minor) or short original pentatonic phrases.
// Browsers only allow sound after a tap, so unlock() runs in the tap handler before anything plays.

export type PickTheme = "newyear" | "songkran" | "christmas" | "cny" | "halloween";

type Ctx = BaseAudioContext;

let ctx: AudioContext | null = null;
// Every sound goes through the current bus, so stopAll() can silence what is still scheduled
let bus: GainNode | null = null;

export function unlock() {
  if (typeof window === "undefined") return;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
}

export function stopAll() {
  if (!ctx || !bus) return;
  const t = ctx.currentTime;
  bus.gain.setTargetAtTime(0, t, 0.03);
  const old = bus;
  setTimeout(() => old.disconnect(), 300);
  bus = null;
}

function output(): { c: AudioContext; out: AudioNode } | null {
  if (!ctx) return null;
  if (!bus) {
    bus = ctx.createGain();
    // a gentle limiter, so stacked notes never clip
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -10;
    limit.ratio.value = 8;
    bus.connect(limit).connect(ctx.destination);
  }
  return { c: ctx, out: bus };
}

export function reveal(theme: PickTheme) {
  const o = output();
  if (o) REVEAL[theme](o.c, o.out, o.c.currentTime + 0.02);
}

export function jingle(theme: PickTheme) {
  const o = output();
  if (o) JINGLE[theme](o.c, o.out, o.c.currentTime + 0.05);
}

/* ---------- firecrackers (Chinese New Year game, firecrackers.tsx; PK, 24-11-2026: sound like real ones) ---------- */

// A short room echo, shared by every pop, so the bangs sound like they happen outside rather than in a box
const reverbs = new WeakMap<Ctx, ConvolverNode>();
function reverb(c: Ctx, out: AudioNode) {
  let r = reverbs.get(c);
  if (!r) {
    r = c.createConvolver();
    const len = Math.round(c.sampleRate * 1.3);
    const ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2;
    }
    r.buffer = ir;
    const wet = c.createGain();
    wet.gain.value = 0.28;
    r.connect(wet).connect(out);
    reverbs.set(c, r);
  }
  return r;
}

// One firecracker: a hard broadband crack with a low thump under it and a few paper crackles after it.
// strength ~0.35 for the small pops between, 1 for a cracker, up to ~2 for the last big burst; pan -1 (left) to 1 (right).
export function crackerPop(strength = 1, pan = 0) {
  const o = output();
  if (!o) return;
  const { c, out } = o;
  const t = c.currentTime + 0.005;
  const p = c.createStereoPanner();
  p.pan.value = Math.max(-1, Math.min(1, pan * 0.8 + (Math.random() - 0.5) * 0.3));
  p.connect(out);
  p.connect(reverb(c, out));
  const v = Math.min(1, 0.32 * strength) * (0.75 + Math.random() * 0.5);
  const decay = (0.045 + Math.random() * 0.04) * (0.7 + strength * 0.35);
  // the crack
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 350 + Math.random() * 250;
  const body = c.createBiquadFilter();
  body.type = "peaking";
  body.frequency.value = 900 + Math.random() * 900;
  body.gain.value = 8;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.0015);
  g.gain.exponentialRampToValueAtTime(v * 0.25, t + decay * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay * 2.2);
  src.connect(hp).connect(body).connect(g).connect(p);
  src.start(t, Math.random());
  src.stop(t + decay * 2.4);
  // the thump
  const osc = c.createOscillator();
  const og = c.createGain();
  osc.frequency.setValueAtTime(110 + Math.random() * 40, t);
  osc.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  og.gain.setValueAtTime(0.0001, t);
  og.gain.exponentialRampToValueAtTime(v * 0.9 * Math.min(1.5, strength), t + 0.004);
  og.gain.exponentialRampToValueAtTime(0.0001, t + 0.13 + strength * 0.05);
  osc.connect(og).connect(p);
  osc.start(t);
  osc.stop(t + 0.25);
  // paper crackle right after
  for (let i = 0; i < 2 + Math.round(strength * 2); i++) {
    const at = t + 0.02 + Math.random() * 0.07;
    noise(c, p, { t: at, dur: 0.012 + Math.random() * 0.02, vol: v * 0.35, type: "bandpass", from: 2500 + Math.random() * 3500, q: 1.2 });
  }
}

/* ---------- the bursting pumpkin and its bats (Halloween game, bat-swarm.tsx; PK, 24-11-2026) ---------- */

// A swarm of bats: a fluttering whirr of wings that swells and passes, with high squeaks flying left and right
export function batSwarm(duration = 2.2) {
  const o = output();
  if (!o) return;
  const { c, out } = o;
  const t = c.currentTime + 0.01;
  // the wings: band-passed noise chopped on and off fast, like many small wings beating
  for (const [rate, pan, f] of [[13, -0.5, 900], [16, 0.5, 1300], [11, 0, 650]] as const) {
    const src = c.createBufferSource();
    src.buffer = noiseBuffer(c);
    src.loop = true;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = f;
    bp.Q.value = 0.9;
    const chop = c.createGain();
    chop.gain.value = 0.5;
    const lfo = c.createOscillator();
    lfo.type = "square";
    lfo.frequency.value = rate;
    const depth = c.createGain();
    depth.gain.value = 0.5;
    lfo.connect(depth).connect(chop.gain);
    const env = c.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.16, t + 0.25);
    env.gain.setValueAtTime(0.16, t + duration * 0.45);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    const p = c.createStereoPanner();
    p.pan.setValueAtTime(pan, t);
    p.pan.linearRampToValueAtTime(-pan, t + duration);
    src.connect(bp).connect(chop).connect(env).connect(p).connect(out);
    src.start(t, Math.random());
    lfo.start(t);
    src.stop(t + duration + 0.05);
    lfo.stop(t + duration + 0.05);
  }
  // squeaks: tiny high chirps that rise and fall
  for (let i = 0; i < 16; i++) {
    const at = t + 0.05 + Math.random() * duration * 0.8;
    const f = 3800 + Math.random() * 2600;
    const osc = c.createOscillator();
    const g = c.createGain();
    const p = c.createStereoPanner();
    p.pan.value = Math.random() * 2 - 1;
    osc.frequency.setValueAtTime(f, at);
    osc.frequency.exponentialRampToValueAtTime(f * 1.35, at + 0.025);
    osc.frequency.exponentialRampToValueAtTime(f * 0.8, at + 0.06);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.045, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.065);
    osc.connect(g).connect(p).connect(out);
    osc.start(at);
    osc.stop(at + 0.08);
  }
}

// The pumpkin about to burst: a low rumble that shakes harder and a rising whine, over `duration` seconds
export function pumpkinRumble(duration = 1.2) {
  const o = output();
  if (!o) return;
  const { c, out } = o;
  const t = c.currentTime + 0.01;
  // rumble: low noise, amplitude wobbling faster and faster
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  src.loop = true;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(140, t);
  lp.frequency.exponentialRampToValueAtTime(420, t + duration);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.35, t + duration * 0.9);
  const wob = c.createGain();
  wob.gain.value = 0.6;
  const lfo = c.createOscillator();
  lfo.frequency.setValueAtTime(7, t);
  lfo.frequency.exponentialRampToValueAtTime(26, t + duration);
  const depth = c.createGain();
  depth.gain.value = 0.4;
  lfo.connect(depth).connect(wob.gain);
  src.connect(lp).connect(wob).connect(g).connect(out);
  src.start(t, Math.random());
  lfo.start(t);
  src.stop(t + duration + 0.05);
  lfo.stop(t + duration + 0.05);
  // whine: an eerie tone gliding up as the light grows
  tone(c, out, { f: 180, t, dur: duration, vol: 0.05, type: "sawtooth", attack: duration * 0.8, glide: 720 });
  tone(c, out, { f: 270, t, dur: duration, vol: 0.03, type: "triangle", attack: duration * 0.8, glide: 1080 });
}

// The pumpkin blowing up: a big deep boom with a crack on top, a rush of air and a long rumbling echo
export function pumpkinBurst() {
  const o = output();
  if (!o) return;
  const { c, out } = o;
  const t = c.currentTime + 0.01;
  const room = reverb(c, out);
  const hit = c.createGain();
  hit.gain.value = 1;
  hit.connect(out);
  hit.connect(room);
  tone(c, hit, { f: 95, t, dur: 0.9, vol: 0.55, glide: 28 }); // the boom
  tone(c, hit, { f: 160, t, dur: 0.25, vol: 0.25, glide: 60 });
  noise(c, hit, { t, dur: 0.12, vol: 0.5, type: "highpass", from: 900, attack: 0.001 }); // the crack
  noise(c, hit, { t: t + 0.01, dur: 0.9, vol: 0.35, type: "lowpass", from: 2200, to: 150, q: 0.6, attack: 0.008 }); // the blast of air
  noise(c, hit, { t: t + 0.15, dur: 1.4, vol: 0.12, type: "lowpass", from: 300, to: 80, q: 0.7, attack: 0.2 }); // rumble after
}

/* ---------- Moonlight sleigh (Christmas game, santa-show.tsx; PK, 24-11-2026) ---------- */

// PK, 24-11-2026: "a magical music box". The whole show is one short piece of music in D major that keeps time
// with the picture, instead of separate sound effects: music box and warm strings, sleigh bells on the beat while
// the sleigh crosses the moon, a harp sweep falling with the glitter, a swell as the stocking fills, and a big
// shining D chord on the burst. The tap sound (REVEAL) and the prize tune (JINGLE) are in D too, so it all joins up.

// The times of the show (santa-show.tsx SANTA_TIMES), in seconds from the tap
type ScoreTimes = { glow: number; night: number; moon: number; sleigh: number; flyEnd: number; pour: number; pourEnd: number; charge: number; burst: number };

// `elapsed`: seconds since the tap when this is called, so every note still lands on its moment in the picture
export function moonlightScore(at: ScoreTimes, elapsed: number) {
  const o = output();
  if (!o) return;
  const { c, out } = o;
  const t0 = c.currentTime + 0.03 - elapsed;
  const T = (s: number) => Math.max(c.currentTime + 0.01, t0 + s);
  const hall = reverb(c, out);
  const both = c.createGain(); // dry and echo together, for the music box and harp
  both.connect(out);
  both.connect(hall);

  // the stocking starts to glow: a little rising sparkle
  [86, 90, 93, 98].forEach((m, i) => musicBox(c, both, hz(m), T(at.glow + i * 0.06), 0.035));

  // night falls: a harp opens the chord, warm strings come in under it
  [50, 57, 62, 66, 69].forEach((m, i) => pluck(c, both, hz(m), T(at.night + i * 0.07), 0.05));
  const chords: [number, number, number[]][] = [
    [at.night, 0.9, [50, 57, 66, 69]], // D
    [1.9, 0.7, [47, 54, 62, 66]], // B minor
    [2.6, 0.8, [43, 50, 59, 66]], // G major 7
  ];
  for (const [from, len, notes] of chords) notes.forEach((m) => strings(c, hall, hz(m), T(from), len + 0.15, 0.016, 0.5));

  // the music box lullaby over the moon
  const tune: [number, number, number][] = [
    [1.15, 81, 0.07],
    [1.4, 78, 0.06],
    [1.65, 81, 0.06],
    [1.9, 86, 0.07],
    [2.4, 85, 0.06],
    [2.65, 83, 0.06],
    [2.9, 81, 0.065],
  ];
  for (const [when, m, vol] of tune) musicBox(c, both, hz(m), T(when), vol);

  // sleigh bells on every eighth note while the sleigh crosses, following it from left to right, loudest at the moon
  const pan = c.createStereoPanner();
  const swell = c.createGain();
  pan.pan.setValueAtTime(-0.8, T(at.sleigh));
  pan.pan.linearRampToValueAtTime(0.8, T(at.flyEnd));
  swell.gain.setValueAtTime(0.25, T(at.sleigh));
  swell.gain.linearRampToValueAtTime(1, T((at.sleigh + at.flyEnd) / 2));
  swell.gain.linearRampToValueAtTime(0.2, T(at.flyEnd));
  swell.connect(pan).connect(out);
  for (let s = at.sleigh, i = 0; s < at.flyEnd; s += 0.125, i++) jingleShake(c, swell, T(s), i % 2 ? 0.022 : 0.04);

  // the glitter falls: a harp sweep down the D major scale, an echo of it, then little tings as it lands
  const sweep = [98, 95, 93, 90, 88, 86, 85, 83, 81, 78, 76, 74];
  const step = (at.pourEnd - at.pour) / sweep.length;
  sweep.forEach((m, i) => {
    pluck(c, both, hz(m), T(at.pour + i * step), 0.045);
    pluck(c, hall, hz(m), T(at.pour + 0.09 + i * step), 0.02);
  });
  const tings = [86, 88, 90, 93, 95, 98];
  for (let s = at.pour + 0.15; s < at.burst - 0.1; s += 0.06 + Math.random() * 0.05) musicBox(c, both, hz(tings[Math.floor(Math.random() * tings.length)]), T(s), 0.018);

  // the stocking fills and shakes: strings swell on A, a soft timpani roll, a quickening climb to the top
  [45, 52, 61, 64, 69].forEach((m) => strings(c, hall, hz(m), T(3.4), at.burst - 3.4 + 0.05, 0.02, at.burst - 3.4));
  timpaniRoll(c, out, hz(33), T(at.charge), at.burst - at.charge);
  [81, 85, 88, 93].forEach((m, i) => musicBox(c, both, hz(m), T(at.burst - 0.42 + i * (0.12 - i * 0.015)), 0.05));

  // the burst: a deep soft boom and the full D chord shining out, with a cascade of music box notes
  const b = T(at.burst);
  tone(c, out, { f: 73, t: b, dur: 0.8, vol: 0.22, glide: 40 });
  noise(c, out, { t: b, dur: 0.7, vol: 0.1, type: "lowpass", from: 2400, to: 300, q: 0.6, attack: 0.01 });
  [38, 50, 57, 66, 74].forEach((m) => strings(c, hall, hz(m), b, 1.4, 0.022, 0.03));
  [86, 90, 93, 98].forEach((m, i) => bell(c, both, hz(m), b + i * 0.015, 0.05, 2.2));
  [86, 90, 93, 98, 102, 105].forEach((m, i) => musicBox(c, both, hz(m), b + 0.06 + i * 0.045, 0.04));
  crackle(c, hall, b + 0.1, 1, 24, 0.02);
}

/* ---------- Countdown to midnight (New Year game, countdown-show.tsx; PK, 24-11-2026) ---------- */

// One piece in F major, like the Christmas one: a clock ticking on the eighth notes, a deep chime on each number of
// the countdown (rising C - D - E, with the strings climbing Dm - Bb - C), a riser into zero, a cork pop and a
// brass fanfare as the light shoots out, a boom and a bell note for every firework, and a full F chord on the
// finale. The prize tune ("Auld Lang Syne", JINGLE) is in F too, so it carries straight on.
type CountdownTimes = {
  glow: number;
  night: number;
  clock: number;
  counts: number[];
  zero: number;
  finale: number;
  shells: { at: number; x: number; kind: string; from: number; flight: number }[];
};

export function countdownScore(at: CountdownTimes, elapsed: number) {
  const o = output();
  if (!o) return;
  const { c, out } = o;
  const t0 = c.currentTime + 0.03 - elapsed;
  const T = (s: number) => Math.max(c.currentTime + 0.01, t0 + s);
  const hall = reverb(c, out);
  const both = c.createGain();
  both.connect(out);
  both.connect(hall);
  const panned = (x: number) => {
    const p = c.createStereoPanner();
    p.pan.value = Math.max(-0.85, Math.min(0.85, ((x - 215) / 215) * 0.85));
    p.connect(out);
    p.connect(hall);
    return p;
  };

  // the box starts to glow: a rising sparkle; night falls with a soft F chord
  [84, 89, 93, 96].forEach((m, i) => musicBox(c, both, hz(m), T(at.glow + i * 0.06), 0.035));
  [53, 60, 69].forEach((m) => strings(c, hall, hz(m), T(at.night), at.counts[0] - at.night + 0.1, 0.014, 0.45));

  // the clock: tick - tock on every eighth note until zero
  const eighth = (at.counts[1] - at.counts[0]) / 2;
  for (let s = at.clock, i = 0; s < at.zero - 0.01; s += eighth, i++) {
    const tick = i % 2 === 0;
    noise(c, out, { t: T(s), dur: 0.018, vol: tick ? 0.05 : 0.035, type: "highpass", from: tick ? 4200 : 2600 });
    tone(c, out, { f: tick ? 2600 : 1500, t: T(s), dur: 0.03, vol: 0.02, attack: 0.001 });
  }

  // each number: a deep clock chime, a timpani stroke, and the strings move up a chord; short string notes on every
  // eighth keep it moving, getting louder towards zero
  const chime = [60, 62, 64];
  const chords = [
    [50, 57, 65],
    [46, 53, 62],
    [48, 55, 64],
  ];
  at.counts.forEach((ct, i) => {
    const end = at.counts[i + 1] ?? at.zero;
    bell(c, both, hz(chime[i]), T(ct), 0.1, 2.2);
    tone(c, out, { f: hz(chime[i] - 12), t: T(ct), dur: 0.9, vol: 0.08 });
    tone(c, out, { f: hz(chords[i][0] - 12), t: T(ct), dur: 0.5, vol: 0.14, glide: hz(chords[i][0] - 12) * 0.8 });
    chords[i].forEach((m) => strings(c, hall, hz(m), T(ct), end - ct + 0.05, 0.015 + i * 0.004, 0.12));
    for (let s = ct, n = 0; s < end - 0.01; s += eighth, n++) strings(c, out, hz(chords[i][0] + 12), T(s), 0.12, 0.012 + i * 0.006 + n * 0.002, 0.015);
  });

  // the riser into zero
  const last = at.counts[at.counts.length - 1];
  noise(c, out, { t: T(last), dur: at.zero - last, vol: 0.09, type: "highpass", from: 800, to: 8000, attack: at.zero - last - 0.02 });
  tone(c, out, { f: 300, t: T(last), dur: at.zero - last, vol: 0.035, type: "triangle", attack: at.zero - last - 0.05, glide: 1200 });
  timpaniRoll(c, out, hz(36), T(last + 0.2), at.zero - last - 0.2);

  // zero: a cork pop, the light shooting up, a big F chord and a brass fanfare
  const z = T(at.zero);
  tone(c, out, { f: 480, t: z, dur: 0.07, vol: 0.2, glide: 1500 });
  noise(c, out, { t: z, dur: 0.06, vol: 0.2, type: "bandpass", from: 2200, q: 1.2 });
  noise(c, out, { t: z + 0.02, dur: 0.3, vol: 0.1, type: "bandpass", from: 500, to: 3200, q: 0.8, attack: 0.2 });
  tone(c, out, { f: 900, t: z + 0.02, dur: 0.28, vol: 0.025, glide: 2600 });
  [41, 53, 60, 69, 77].forEach((m) => strings(c, hall, hz(m), z, 0.45, 0.02, 0.03));
  [65, 69, 72, 77].forEach((m, i) => brass(c, both, hz(m), z + i * 0.07, 0.5 - i * 0.07, 0.035));
  noise(c, hall, { t: z, dur: 1.4, vol: 0.05, type: "highpass", from: 6000, attack: 0.01 });

  // the chords under the fireworks: Bb, then C, then F on the finale
  [46, 53, 62, 65].forEach((m) => strings(c, hall, hz(m), T(at.shells[1].at), 0.35, 0.018, 0.08));
  [48, 55, 64, 67].forEach((m) => strings(c, hall, hz(m), T(at.shells[3].at), at.finale - at.shells[3].at, 0.02, 0.1));

  // every firework: a whistle as the rocket climbs, a boom and a bell note when it bursts, a sizzle after
  const notes = [84, 81, 89, 86, 93, 89];
  at.shells.forEach((sh, i) => {
    const p = panned(sh.x);
    const b = T(sh.at);
    if (sh.from !== 0) {
      tone(c, p, { f: 1100, t: T(sh.at - sh.flight), dur: sh.flight, vol: 0.018, glide: 2300 });
      noise(c, p, { t: T(sh.at - sh.flight), dur: sh.flight, vol: 0.03, type: "bandpass", from: 1500, to: 4000, attack: sh.flight * 0.8 });
    }
    const big = sh.kind === "finale" ? 1.6 : 1;
    tone(c, p, { f: 85, t: b, dur: 0.55, vol: 0.18 * big, glide: 38 });
    noise(c, p, { t: b, dur: 0.7, vol: 0.15 * big, type: "lowpass", from: 1600, to: 180, q: 0.6, attack: 0.008 });
    bell(c, p, hz(notes[i]), b + 0.02, 0.05, 1.6);
    if (sh.kind === "willow") noise(c, p, { t: b + 0.15, dur: 1.6, vol: 0.03, type: "highpass", from: 5000, attack: 0.3 });
    else crackle(c, p, b + 0.35, sh.kind === "finale" ? 1.4 : 0.6, sh.kind === "finale" ? 45 : 18, 0.03);
  });

  // the finale: the full F chord with brass, bells climbing, and a long shimmer
  const f = T(at.finale);
  [29, 41, 53, 57, 60, 65, 69, 72, 77].forEach((m) => strings(c, hall, hz(m), f, 1.3, 0.016, 0.03));
  [53, 60, 65, 69, 72].forEach((m) => brass(c, both, hz(m), f, 1.1, 0.03));
  [89, 93, 96, 101, 105].forEach((m, i) => bell(c, both, hz(m), f + 0.05 + i * 0.05, 0.045, 2));
  noise(c, hall, { t: f, dur: 2, vol: 0.07, type: "highpass", from: 5500, attack: 0.02 });
}

// Brass: two saw waves with a filter that opens bright at the start of the note and settles, and a little scoop up
// into the pitch, like a horn section
function brass(c: Ctx, out: AudioNode, f: number, t: number, dur: number, vol = 0.04) {
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.Q.value = 0.7;
  lp.frequency.setValueAtTime(f * 1.5, t);
  lp.frequency.exponentialRampToValueAtTime(f * 7, t + 0.06);
  lp.frequency.exponentialRampToValueAtTime(f * 3.5, t + 0.35);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.035);
  g.gain.setValueAtTime(vol * 0.85, t + Math.max(0.05, dur));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.3);
  lp.connect(g).connect(out);
  for (const m of [1, 1.004]) {
    const osc = c.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(f * m * 0.97, t);
    osc.frequency.exponentialRampToValueAtTime(f * m, t + 0.04);
    osc.connect(lp);
    osc.start(t);
    osc.stop(t + dur + 0.35);
  }
}

/* ---------- Splash into a rainbow (Songkran game, splash-show.tsx; PK, 24-11-2026) ---------- */

// One Thai-style piece in C pentatonic (C D E G A), like the Christmas and New Year ones: a khim shimmer as the bowl
// glows, a gentle groove on the long drum (glong yao) and small cymbals (ching) with water sloshing as the bowl
// sways, a quick climb on the ranat into the throw, a whoosh, then a wet smack and patter of drops as the water hits
// the screen with a deep gong, a ranat run up the rainbow, and a happy ranat phrase that lands on C just as the
// prize tune (JINGLE, same key and instruments) takes over. (PK, 24-11-2026: no 1 - 2 - 3 count; water splashes in
// from the left, then the right, while the bowl sways.)
type SplashTimes = { glow: number; day: number; sway: number; sideL: number; sideR: number; windup: number; throw: number; hit: number; rainbow: number; finale: number };

export function splashScore(at: SplashTimes, elapsed: number) {
  const o = output();
  if (!o) return;
  const { c, out } = o;
  const t0 = c.currentTime + 0.03 - elapsed;
  const T = (s: number) => Math.max(c.currentTime + 0.01, t0 + s);
  const hall = reverb(c, out);
  const both = c.createGain();
  both.connect(out);
  both.connect(hall);

  // the bowl glows: a khim shimmer up the scale, a couple of drops; a soft held khim roll as the day opens
  [72, 74, 76, 79, 81, 84].forEach((m, i) => khimRoll(c, both, hz(m), T(at.glow + i * 0.05), 0.18, 0.025));
  drop(c, out, T(at.glow + 0.1), 0.05);
  drop(c, out, T(at.glow + 0.32), 0.04);
  [67, 72].forEach((m) => khimRoll(c, hall, hz(m), T(at.day), at.windup - at.day, 0.011));

  // the sway: a light groove, a ranat line rocking with the bowl, water sloshing at each end of the swing
  const swing = (at.windup - at.sway) / 4;
  for (let s = at.sway; s < at.windup - 0.01; s += swing / 2) {
    const on = Math.round((s - at.sway) / (swing / 2)) % 2 === 0;
    if (on) glong(c, out, T(s), 0.18);
    else ching(c, out, T(s), true);
  }
  const rock = [76, 79, 81, 79, 76, 79, 84, 81];
  rock.forEach((m, n) => ranat(c, both, hz(m), T(at.sway + n * (swing / 2)), 0.07));
  for (let n = 0; n < 4; n++) {
    const s = at.sway + (n + 1) * swing - 0.05;
    noise(c, out, { t: T(s), dur: 0.3, vol: 0.08, type: "bandpass", from: 450, to: 1300, q: 0.8, attack: 0.05 });
    drop(c, out, T(s + 0.1), 0.045);
  }

  // water thrown in from one side, then the other: a splash from that side, a patter of drops, a ranat flick
  for (const [when, pan] of [
    [at.sideL, -0.8],
    [at.sideR, 0.8],
  ]) {
    const p = c.createStereoPanner();
    p.pan.value = pan;
    p.connect(out);
    p.connect(hall);
    const s = T(when);
    noise(c, p, { t: s, dur: 0.5, vol: 0.24, type: "bandpass", from: 2400, to: 500, q: 0.7, attack: 0.015 });
    noise(c, p, { t: s + 0.03, dur: 0.4, vol: 0.09, type: "highpass", from: 4800, attack: 0.03 });
    for (let n = 0; n < 7; n++) drop(c, p, s + 0.08 + Math.random() * 0.45, 0.03 + Math.random() * 0.03);
    [84, 88, 91].forEach((m, n) => ranat(c, p, hz(m), s + 0.05 + n * 0.05, 0.06));
  }

  // the wind-up: a quick ranat climb and a short drum roll
  [79, 81, 84, 86, 88].forEach((m, n) => ranat(c, both, hz(m), T(at.windup + n * ((at.throw - at.windup) / 5)), 0.07));
  timpaniRoll(c, out, hz(43), T(at.windup), at.throw - at.windup);

  // the throw: a rush of water towards us
  const th = T(at.throw);
  noise(c, out, { t: th, dur: at.hit - at.throw + 0.05, vol: 0.16, type: "bandpass", from: 500, to: 3000, q: 0.6, attack: at.hit - at.throw - 0.02 });
  glong(c, out, th, 0.35);

  // the hit: a wet smack on the glass, a patter of drops, a deep gong and a khim chord
  const h = T(at.hit);
  noise(c, out, { t: h, dur: 0.6, vol: 0.34, type: "bandpass", from: 1800, to: 400, q: 0.6, attack: 0.008 });
  noise(c, out, { t: h, dur: 0.12, vol: 0.2, type: "lowpass", from: 900, attack: 0.004 });
  noise(c, out, { t: h + 0.03, dur: 0.6, vol: 0.12, type: "highpass", from: 4500, attack: 0.03 });
  for (let n = 0; n < 16; n++) drop(c, out, h + 0.04 + Math.random() * 0.8, 0.03 + Math.random() * 0.035);
  gong(c, hall, h, 0.12, 98);
  [60, 64, 67, 72].forEach((m) => khimRoll(c, hall, hz(m), h, 0.9, 0.02));

  // the rainbow: a ranat run up two octaves with a shimmer of bells
  const run = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96];
  run.forEach((m, n) => ranat(c, both, hz(m), T(at.rainbow + 0.05 + n * 0.05), 0.07));
  [84, 88, 91, 96].forEach((m, n) => bell(c, hall, hz(m), T(at.rainbow + 0.6 + n * 0.05), 0.03, 1.4));

  // the happy phrase that lands on C as the water dries, with the groove back underneath
  const phrase: [number, number][] = [
    [84, 0],
    [81, 0.12],
    [79, 0.24],
    [81, 0.36],
    [84, 0.48],
    [88, 0.6],
  ];
  const ph = at.finale - 0.6;
  for (const [m, d] of phrase) ranat(c, both, hz(m), T(ph + d), 0.1);
  for (let s = ph; s <= at.finale + 0.01; s += 0.24) {
    glong(c, out, T(s), 0.18);
    ching(c, out, T(s + 0.12), true);
  }
  const fin = T(at.finale);
  ranat(c, both, hz(84), fin, 0.11);
  gong(c, hall, fin, 0.08, 131);
  [60, 64, 67, 72, 76].forEach((m) => khimRoll(c, hall, hz(m), fin, 0.6, 0.016));
  ching(c, out, fin, false);
}

// Ranat ek (Thai xylophone): a wooden bar - a hollow knock with a bright overtone and a tap
function ranat(c: Ctx, out: AudioNode, f: number, t: number, vol = 0.1) {
  tone(c, out, { f, t, dur: 0.38, vol, type: "triangle", attack: 0.002 });
  tone(c, out, { f: f * 3.93, t, dur: 0.07, vol: vol * 0.35, attack: 0.001 });
  noise(c, out, { t, dur: 0.012, vol: vol * 0.4, type: "highpass", from: 3000, attack: 0.001 });
}

// Khim (Thai hammered dulcimer) played as a soft tremolo: quick light strikes of one string for `dur` seconds
function khimRoll(c: Ctx, out: AudioNode, f: number, t: number, dur: number, vol = 0.02) {
  for (let s = 0; s < dur; s += 0.055) {
    const v = vol * (0.75 + Math.random() * 0.25);
    tone(c, out, { f: f * (1 + (Math.random() - 0.5) * 0.002), t: t + s, dur: 0.25, vol: v, attack: 0.002 });
    tone(c, out, { f: f * 2, t: t + s, dur: 0.12, vol: v * 0.3, attack: 0.002 });
  }
}

// Ching (small Thai cymbals): "ching" rings when open, "chap" is the short damped stroke
function ching(c: Ctx, out: AudioNode, t: number, open = true) {
  const dur = open ? 0.35 : 0.07;
  tone(c, out, { f: 6200, t, dur, vol: 0.025, attack: 0.001 });
  tone(c, out, { f: 8350, t, dur: dur * 0.8, vol: 0.016, attack: 0.001 });
  noise(c, out, { t, dur: open ? 0.08 : 0.04, vol: 0.03, type: "highpass", from: 7000, attack: 0.001 });
}

// Glong yao (Thai long drum): a deep, round thump with a little slap on top
function glong(c: Ctx, out: AudioNode, t: number, vol = 0.3) {
  tone(c, out, { f: 96, t, dur: 0.38, vol, glide: 58 });
  tone(c, out, { f: 210, t, dur: 0.06, vol: vol * 0.3, attack: 0.002 });
  noise(c, out, { t, dur: 0.06, vol: vol * 0.25, type: "lowpass", from: 500, attack: 0.002 });
}

// Music box: a metal tine plucked by a pin - a pure note with a little brightness on top and a tiny click,
// ringing for a while (each note very slightly out of tune, like a real comb)
function musicBox(c: Ctx, out: AudioNode, f: number, t: number, vol = 0.06) {
  const d = f * (1 + (Math.random() - 0.5) * 0.002);
  tone(c, out, { f: d, t, dur: 1.6, vol, attack: 0.002 });
  tone(c, out, { f: d * 2, t, dur: 0.6, vol: vol * 0.3, attack: 0.002 });
  tone(c, out, { f: d * 5.4, t, dur: 0.12, vol: vol * 0.12, attack: 0.001 });
  noise(c, out, { t, dur: 0.012, vol: vol * 0.35, type: "highpass", from: 5000, attack: 0.001 });
}

// Warm strings: two slightly detuned saw waves through a soft filter, swelling in over `attack` and fading out
function strings(c: Ctx, out: AudioNode, f: number, t: number, dur: number, vol = 0.02, attack = 0.5) {
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = Math.min(2400, f * 5);
  lp.Q.value = 0.4;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + Math.max(0.02, attack));
  g.gain.setValueAtTime(vol, t + Math.max(attack + 0.01, dur));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.7);
  const vib = c.createOscillator();
  const depth = c.createGain();
  vib.frequency.value = 5;
  depth.gain.value = f * 0.003;
  vib.connect(depth);
  lp.connect(g).connect(out);
  for (const cents of [-7, 7]) {
    const osc = c.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = f;
    osc.detune.value = cents;
    depth.connect(osc.frequency);
    osc.connect(lp);
    osc.start(t);
    osc.stop(t + dur + 0.8);
  }
  vib.start(t);
  vib.stop(t + dur + 0.8);
}

// One shake of sleigh bells: a few tiny metal hits close together
function jingleShake(c: Ctx, out: AudioNode, t: number, vol = 0.04) {
  for (let i = 0; i < 3; i++) {
    const at = t + i * 0.012 + Math.random() * 0.006;
    noise(c, out, { t: at, dur: 0.05, vol, type: "highpass", from: 6500 });
    tone(c, out, { f: 5200 + Math.random() * 2600, t: at, dur: 0.06, vol: vol * 0.35 });
  }
}

// A soft timpani roll that grows over `dur` seconds
function timpaniRoll(c: Ctx, out: AudioNode, f: number, t: number, dur: number) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(1, t + dur);
  g.gain.setTargetAtTime(0.0001, t + dur, 0.05);
  g.connect(out);
  for (let s = 0; s < dur; s += 0.045) {
    tone(c, g, { f: f * (1 + Math.random() * 0.02), t: t + s, dur: 0.18, vol: 0.12, attack: 0.004 });
    noise(c, g, { t: t + s, dur: 0.06, vol: 0.04, type: "lowpass", from: 260 });
  }
}

// The lit fuse: a quiet fizz that flutters, until the returned function is called
export function fuseHiss() {
  const o = output();
  if (!o) return () => {};
  const { c, out } = o;
  const t = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  src.loop = true;
  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 3800;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.035, t + 0.08);
  const lfo = c.createOscillator();
  const depth = c.createGain();
  lfo.frequency.value = 17;
  depth.gain.value = 0.015;
  lfo.connect(depth).connect(g.gain);
  src.connect(hp).connect(g).connect(out);
  src.start(t);
  lfo.start(t);
  return () => {
    const n = c.currentTime;
    g.gain.cancelScheduledValues(n);
    g.gain.setTargetAtTime(0.0001, n, 0.04);
    src.stop(n + 0.3);
    lfo.stop(n + 0.3);
  };
}

/* ---------- building blocks ---------- */

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

// One oscillator with an attack / exponential decay envelope
function tone(
  c: Ctx,
  out: AudioNode,
  { f, t, dur, vol, type = "sine", attack = 0.005, glide }: { f: number; t: number; dur: number; vol: number; type?: OscillatorType; attack?: number; glide?: number },
) {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f, t);
  if (glide) osc.frequency.exponentialRampToValueAtTime(glide, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

const noiseCache = new WeakMap<Ctx, AudioBuffer>();
function noiseBuffer(c: Ctx) {
  let b = noiseCache.get(c);
  if (!b) {
    b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noiseCache.set(c, b);
  }
  return b;
}

// Filtered noise with a filter sweep: splashes, whooshes, pops, wind
function noise(
  c: Ctx,
  out: AudioNode,
  { t, dur, vol, type = "bandpass", from, to = from, q = 1, attack = 0.005 }: { t: number; dur: number; vol: number; type?: BiquadFilterType; from: number; to?: number; q?: number; attack?: number },
) {
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  const filt = c.createBiquadFilter();
  filt.type = type;
  filt.Q.value = q;
  filt.frequency.setValueAtTime(from, t);
  filt.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filt).connect(g).connect(out);
  src.start(t, Math.random());
  src.stop(t + dur + 0.05);
}

// Bell / celesta: a few partials that die away
function bell(c: Ctx, out: AudioNode, f: number, t: number, vol = 0.12, dur = 1.2) {
  [1, 2, 3.01, 4.2].forEach((m, i) => tone(c, out, { f: f * m, t, dur: dur / (1 + i * 0.6), vol: vol / (1 + i * 1.6) }));
}

// Plucked string (guzheng-like when bend is set): bright attack, quick decay
function pluck(c: Ctx, out: AudioNode, f: number, t: number, vol = 0.14, bend = false) {
  const osc = c.createOscillator();
  const lp = c.createBiquadFilter();
  const g = c.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(bend ? f * 0.97 : f, t);
  if (bend) osc.frequency.exponentialRampToValueAtTime(f, t + 0.06);
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(f * 6, t);
  lp.frequency.exponentialRampToValueAtTime(f * 1.2, t + 0.5);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
  osc.connect(lp).connect(g).connect(out);
  osc.start(t);
  osc.stop(t + 1);
}

// Wooden bar (ranat / xylophone): a short, hollow knock
function xylo(c: Ctx, out: AudioNode, f: number, t: number, vol = 0.16) {
  tone(c, out, { f, t, dur: 0.35, vol });
  tone(c, out, { f: f * 3.93, t, dur: 0.08, vol: vol * 0.35 });
}

// Pipe organ: two detuned square waves through a soft filter, held for dur
function organ(c: Ctx, out: AudioNode, f: number, t: number, dur: number, vol = 0.05) {
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 2200;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.03);
  g.gain.setValueAtTime(vol, t + Math.max(0.04, dur - 0.08));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.25);
  lp.connect(g).connect(out);
  [f, f * 2, f * 1.003].forEach((fr) => {
    const osc = c.createOscillator();
    osc.type = "square";
    osc.frequency.value = fr;
    osc.connect(lp);
    osc.start(t);
    osc.stop(t + dur + 0.3);
  });
}

// Gong: low inharmonic partials with a long ring
function gong(c: Ctx, out: AudioNode, t: number, vol = 0.2, f0 = 98) {
  [1, 1.48, 1.93, 2.47, 2.9, 3.7, 4.4].forEach((m, i) => tone(c, out, { f: f0 * m, t, dur: 2.6 - i * 0.2, vol: vol / (1 + i * 0.8), attack: 0.01 }));
  noise(c, out, { t, dur: 0.25, vol: vol * 0.6, type: "lowpass", from: 900, to: 200 });
}

// Fireworks / firecracker crackle: many tiny pops
function crackle(c: Ctx, out: AudioNode, t: number, dur: number, perSecond: number, vol = 0.12) {
  const n = Math.round(dur * perSecond);
  for (let i = 0; i < n; i++) {
    noise(c, out, { t: t + Math.random() * dur, dur: 0.03 + Math.random() * 0.03, vol: vol * (0.4 + Math.random() * 0.6), type: "bandpass", from: 1500 + Math.random() * 3500, q: 0.8 });
  }
}

// A water drop: a little sine "bloop" that slides up
function drop(c: Ctx, out: AudioNode, t: number, vol = 0.12) {
  const f = 700 + Math.random() * 500;
  tone(c, out, { f, t, dur: 0.12, vol, glide: f * 2.2 });
}

function drum(c: Ctx, out: AudioNode, t: number, vol = 0.3, f = 110) {
  tone(c, out, { f, t, dur: 0.3, vol, glide: f * 0.5 });
}

// Notes as [midi, beats]; 0 = rest
function melody(notes: [number, number][], t: number, beat: number, play: (f: number, at: number, len: number) => void) {
  let at = t;
  for (const [m, b] of notes) {
    if (m) play(hz(m), at, b * beat);
    at += b * beat;
  }
  return at;
}

/* ---------- frame 2: the reveal effect per festival ---------- */

const REVEAL: Record<PickTheme, (c: Ctx, out: AudioNode, t: number) => void> = {
  // New Year gift box: the lid pops, a magic shimmer rises, then fireworks crackle
  // New Year gift box: a soft thump, a sparkle climbing an F major chord (the key of the countdown piece) and a
  // little fizz
  newyear(c, out, t) {
    noise(c, out, { t, dur: 0.12, vol: 0.3, type: "lowpass", from: 1800, to: 300 });
    [84, 89, 93, 96, 101, 105].forEach((m, i) => bell(c, out, hz(m), t + 0.08 + i * 0.06, 0.055, 0.6));
    crackle(c, out, t + 0.45, 0.6, 24, 0.05);
  },
  // Songkran water bowl: a splash, then drops of water
  songkran(c, out, t) {
    noise(c, out, { t, dur: 0.55, vol: 0.32, type: "bandpass", from: 2600, to: 500, q: 0.7, attack: 0.02 });
    noise(c, out, { t: t + 0.05, dur: 0.35, vol: 0.14, type: "highpass", from: 5000 });
    [0.25, 0.38, 0.47, 0.6].forEach((d) => drop(c, out, t + d, 0.07));
    // two ranat notes in C pentatonic, the start of the splash piece
    ranat(c, out, hz(79), t + 0.3, 0.09);
    ranat(c, out, hz(84), t + 0.45, 0.09);
  },
  // Christmas stocking: sleigh bells and a bright bell
  // Christmas stocking: a shake of sleigh bells and two music box notes in D, the start of the moonlight piece
  christmas(c, out, t) {
    for (let i = 0; i < 4; i++) jingleShake(c, out, t + i * 0.1, 0.035 - i * 0.006);
    noise(c, out, { t, dur: 0.35, vol: 0.06, type: "bandpass", from: 900, to: 2600, attack: 0.12 });
    musicBox(c, out, hz(86), t + 0.3, 0.07);
    musicBox(c, out, hz(93), t + 0.45, 0.06);
  },
  // Chinese New Year red envelope: firecrackers, then a gong
  // Chinese New Year red envelope: a paper swish and a bright chime as it opens out; the firecrackers that follow
  // have their own sounds (crackerPop, fuseHiss) so they keep time with the picture
  cny(c, out, t) {
    noise(c, out, { t, dur: 0.35, vol: 0.18, type: "bandpass", from: 900, to: 3800, q: 0.9, attack: 0.06 });
    [84, 88, 91, 96].forEach((m, i) => bell(c, out, hz(m), t + 0.12 + i * 0.07, 0.07, 0.8));
  },
  // Halloween pumpkins: a ghostly whoosh, a low thud and a wobbling ghost voice
  // Halloween pumpkins: a dark whoosh and a low thud, with a short eerie chord; the bat show that follows has its
  // own sounds (pumpkinRumble, pumpkinBurst, batSwarm) so they keep time with the picture
  halloween(c, out, t) {
    noise(c, out, { t, dur: 0.6, vol: 0.2, type: "bandpass", from: 300, to: 1800, q: 1.6, attack: 0.2 });
    drum(c, out, t + 0.3, 0.35, 70);
    [50, 53, 56].forEach((m) => tone(c, out, { f: hz(m + 12), t: t + 0.35, dur: 1.1, vol: 0.035, type: "triangle", attack: 0.08 }));
  },
};

/* ---------- frame 3: the prize tune per festival ---------- */

const JINGLE: Record<PickTheme, (c: Ctx, out: AudioNode, t: number) => void> = {
  // Auld Lang Syne, last phrase ("...for auld lang syne"), on bells over soft chords, with fireworks
  newyear(c, out, t) {
    const beat = 0.3;
    const end = melody(
      [[72, 1], [77, 1.5], [77, 0.5], [77, 1], [81, 1], [79, 1.5], [77, 0.5], [79, 1], [81, 1], [77, 1.5], [74, 0.5], [74, 1], [72, 1], [77, 3]],
      t,
      beat,
      (f, at) => bell(c, out, f, at, 0.11, 1.4),
    );
    // chords under it: F, C, F, Bb-C, F
    [[t + beat, [53, 57, 60]], [t + beat * 5, [48, 55, 64]], [t + beat * 9, [53, 57, 60]], [t + beat * 11, [46, 50, 58]], [t + beat * 13, [53, 57, 60]]].forEach(([at, ch]) =>
      (ch as number[]).forEach((m) => tone(c, out, { f: hz(m), t: at as number, dur: beat * 4, vol: 0.035, type: "triangle", attack: 0.08 })),
    );
    crackle(c, out, end - beat * 2, 1.4, 20, 0.06);
  },
  // Original pentatonic tune on a wooden xylophone (ranat), with a long drum and small cymbals, plus water drops
  songkran(c, out, t) {
    const beat = 0.2;
    melody(
      [[79, 1], [81, 1], [79, 1], [76, 1], [74, 1], [76, 1], [79, 2], [81, 1], [84, 1], [81, 1], [79, 1], [76, 1], [74, 1], [72, 3]],
      t,
      beat,
      (f, at) => xylo(c, out, f, at, 0.15),
    );
    for (let i = 0; i < 16; i += 2) {
      drum(c, out, t + i * beat, 0.22, 120);
      tone(c, out, { f: 6200, t: t + (i + 1) * beat, dur: 0.18, vol: 0.03 }); // ching
    }
    [0.4, 1.3, 2.2, 3.1].forEach((d) => drop(c, out, t + d, 0.06));
  },
  // Jingle Bells chorus with sleigh bells and a bass line
  // "Jingle Bells" (public domain), moved up to D to follow the moonlight piece, on music box with plucked bass and
  // sleigh bells on the beat
  christmas(c, out, t) {
    const beat = 0.2;
    const wet = reverb(c, out);
    melody(
      [[78, 1], [78, 1], [78, 2], [78, 1], [78, 1], [78, 2], [78, 1], [81, 1], [74, 1.5], [76, 0.5], [78, 4],
       [79, 1], [79, 1], [79, 1.5], [79, 0.5], [79, 1], [78, 1], [78, 1], [78, 1], [81, 1], [81, 1], [79, 1], [76, 1], [74, 4]],
      t,
      beat,
      (f, at) => {
        musicBox(c, out, f, at, 0.075);
        musicBox(c, wet, f * 2, at, 0.02);
      },
    );
    [50, 45, 50, 45, 50, 45, 50, 50, 55, 50, 55, 50, 57, 57, 50, 50].forEach((m, i) => pluck(c, out, hz(m), t + i * beat * 2, 0.07));
    for (let i = 0; i < 32; i++) jingleShake(c, out, t + i * beat, i % 2 ? 0.012 : 0.022);
  },
  // Original pentatonic tune on a plucked zither, between two gongs, with a woodblock
  cny(c, out, t) {
    gong(c, out, t, 0.13);
    const beat = 0.22;
    const start = t + 0.35;
    const end = melody(
      [[76, 1], [79, 1], [81, 2], [79, 1], [76, 1], [74, 2], [72, 1], [74, 1], [76, 1], [79, 1], [81, 4]],
      start,
      beat,
      (f, at) => pluck(c, out, f, at, 0.13, true),
    );
    for (let i = 0; i < 14; i++) tone(c, out, { f: 1250, t: start + i * beat, dur: 0.06, vol: i % 2 ? 0.05 : 0.09 }); // woodblock
    gong(c, out, end - beat * 2, 0.15, 87);
  },
  // Bach's Toccata in D minor, opening flourish, on organ with a low pedal note and a cold wind
  halloween(c, out, t) {
    const beat = 0.16;
    melody(
      [[69, 0.5], [67, 0.5], [69, 4], [0, 1], [67, 0.5], [65, 0.5], [64, 0.5], [62, 0.5], [61, 3], [62, 6]],
      t,
      beat,
      (f, at, len) => organ(c, out, f, at, len, 0.045),
    );
    organ(c, out, hz(38), t + beat * 10, beat * 10, 0.04);
    noise(c, out, { t, dur: 3.2, vol: 0.06, type: "bandpass", from: 400, to: 900, q: 4, attack: 0.8 });
  },
};

// For checks only: render a theme's sounds offline and return the peak level and length
export async function measure(theme: PickTheme, which: "reveal" | "jingle") {
  const off = new OfflineAudioContext(1, 44100 * 8, 44100);
  const limit = off.createDynamicsCompressor();
  limit.threshold.value = -10;
  limit.ratio.value = 8;
  limit.connect(off.destination);
  (which === "reveal" ? REVEAL : JINGLE)[theme](off, limit, 0.05);
  const buf = await off.startRendering();
  const d = buf.getChannelData(0);
  let peak = 0;
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    const a = Math.abs(d[i]);
    if (a > peak) peak = a;
    if (a > 0.003) last = i;
  }
  return { peak: Math.round(peak * 1000) / 1000, seconds: Math.round((last / 44100) * 100) / 100 };
}
