// Sounds for the wheel demos (PK, 23-11-2026: a sound while the wheel spins, and a prize sound when it stops).
// Made with the Web Audio API, so there are no sound files to load. Browsers only allow sound after a tap,
// so unlock() is called from the spin button's click before anything plays.

let ctx: AudioContext | null = null;

export function unlock() {
  if (typeof window === "undefined") return;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
}

// One short "tick" as a peg passes the pointer: a bright click that dies away in about 50 ms
export function tick() {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(1900, t);
  osc.frequency.exponentialRampToValueAtTime(700, t + 0.05);
  gain.gain.setValueAtTime(0.22, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.06);
}

// Prize sound: a rising four-note chime, then a sparkle of high notes
export function prize() {
  if (!ctx) return;
  const t0 = ctx.currentTime + 0.02;
  const note = (freq: number, start: number, length: number, volume: number, type: OscillatorType) => {
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(ctx!.destination);
    osc.start(start);
    osc.stop(start + length + 0.05);
  };
  // C5 E5 G5 C6, the last one held
  [523.25, 659.25, 783.99].forEach((f, i) => note(f, t0 + i * 0.11, 0.28, 0.2, "triangle"));
  note(1046.5, t0 + 0.33, 0.9, 0.24, "triangle");
  note(523.25, t0 + 0.33, 0.9, 0.08, "sine");
  // sparkle
  [2093, 2637, 3136, 2637, 3520].forEach((f, i) => note(f, t0 + 0.45 + i * 0.07, 0.25, 0.05, "sine"));
}
