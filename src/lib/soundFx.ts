"use client";

// Small sound effects made with the Web Audio API: no audio files needed.
const KEY = "sound-fx-v1";
let ctx: AudioContext | null = null;

export function soundEnabled(): boolean {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundEnabled(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    /* storage unavailable */
  }
}

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    ctx ??= new (window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function note(freq: number, at: number, dur: number, type: OscillatorType, peak: number) {
  const c = audio();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  const t = c.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(peak, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

/** Bright two-note chime. */
export function playCorrect() {
  if (!soundEnabled()) return;
  note(659.25, 0, 0.18, "sine", 0.22);
  note(987.77, 0.1, 0.32, "sine", 0.22);
}

/** Soft, low, falling tone. */
export function playWrong() {
  if (!soundEnabled()) return;
  note(247, 0, 0.22, "triangle", 0.2);
  note(185, 0.14, 0.3, "triangle", 0.2);
}

/** Short victory run. */
export function playWin() {
  if (!soundEnabled()) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, i * 0.13, 0.28, "square", 0.12));
  note(1046.5, 0.56, 0.5, "sine", 0.2);
}
