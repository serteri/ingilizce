import { useSyncExternalStore } from "react";

/** Thin wrapper around the browser speech synthesis (en-US). */

// What the app is doing with sound right now; drives waves and the mascot.
type Activity = { speaking: string | null; listening: boolean };
let activity: Activity = { speaking: null, listening: false };
const subs = new Set<() => void>();
function setActivity(patch: Partial<Activity>) {
  activity = { ...activity, ...patch };
  subs.forEach((f) => f());
}
/** The mic step reports here so the wave and mascot follow it. */
export const setListening = (on: boolean) => setActivity({ listening: on });
export function useActivity() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => {
        subs.delete(cb);
      };
    },
    () => activity,
    () => activity,
  );
}

function supported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

// Ends the highlight of whoever is currently reading.
let release: (() => void) | null = null;
// Keeps utterances referenced; some browsers drop events of collected ones.
let queue: SpeechSynthesisUtterance[] = [];

export function stopSpeech() {
  release?.();
  if (supported()) window.speechSynthesis.cancel();
}

export function speakLines(
  lines: { who: string; text: string }[],
  onError: (msg: string) => void,
  events?: {
    onLine: (index: number) => void;
    /** "cancel" means reading was stopped or replaced before it finished. */
    onDone: (reason: "end" | "cancel" | "error") => void;
  },
  /** 1 is normal speed, 0.75 is the slow button. */
  rate = 0.92,
) {
  if (!supported()) {
    onError("Bu tarayıcı sesli okumayı desteklemiyor.");
    return;
  }
  try {
    stopSpeech();
    let live = true;
    const finish = (reason: "end" | "cancel" | "error") => {
      if (!live) return;
      live = false;
      release = null;
      setActivity({ speaking: null });
      events?.onDone(reason);
    };
    release = () => finish("cancel");
    events?.onLine(0);
    setActivity({ speaking: lines.map((l) => l.text).join(" ") });
    queue = lines.map((l, i) => {
      const u = new SpeechSynthesisUtterance(l.text);
      u.lang = "en-US";
      u.rate = rate;
      // A and B get slightly different pitch so the dialogue is easy to follow.
      u.pitch = l.who === "B" ? 1.25 : 0.95;
      u.onstart = () => {
        if (live) events?.onLine(i);
      };
      u.onerror = (e) =>
        finish(e.error === "interrupted" || e.error === "canceled" ? "cancel" : "error");
      if (i === lines.length - 1) u.onend = () => finish("end");
      return u;
    });
    queue.forEach((u) => window.speechSynthesis.speak(u));
  } catch {
    release?.();
    onError("Sesli okuma başlatılamadı.");
  }
}
