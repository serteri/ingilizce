"use client";

import { useState } from "react";
import { speakLines, useActivity } from "@/lib/speech";
import { SoundWave } from "./anim/Effects";

/** Plays one English sentence with the browser voice; a live wave shows while it plays. */
export default function SpeakButton({
  text,
  label,
  big = false,
  rate,
  tone = "sky",
}: {
  text: string;
  label?: string;
  big?: boolean;
  /** 1 = normal, 0.75 = slow. */
  rate?: number;
  tone?: "sky" | "amber";
}) {
  const [error, setError] = useState("");
  const { speaking } = useActivity();
  const playing = speaking === text;
  const colors =
    tone === "amber"
      ? "border-amber-600 bg-amber-400 hover:bg-amber-300"
      : "border-sky-600 bg-sky-400 hover:bg-sky-300";
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        aria-label={`Listen: ${text}${rate ? (rate < 1 ? " (slow)" : " (normal)") : ""}`}
        aria-pressed={playing}
        onClick={(e) => {
          e.stopPropagation();
          setError("");
          speakLines([{ who: "A", text }], setError, undefined, rate);
        }}
        className={`inline-flex items-center gap-1.5 rounded-full border-b-4 font-bold text-white transition-transform active:translate-y-1 active:border-b-0 ${colors} ${
          big ? "px-5 py-3 text-2xl" : "px-2.5 py-1 text-sm"
        } ${playing ? "anim-listen-ring" : ""}`}
      >
        {playing ? <SoundWave className="text-white" /> : <span aria-hidden="true">{tone === "amber" ? "🐢" : "🔊"}</span>}
        {label && <span>{label}</span>}
      </button>
      {error && <span className="text-xs text-amber-700">{error}</span>}
    </span>
  );
}

/** Normal (1.0x) and Slow (0.75x) listening for one text. */
export function SpeedButtons({ text, big = false }: { text: string; big?: boolean }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <SpeakButton text={text} rate={1} label="Normal 1.0x" big={big} />
      <SpeakButton text={text} rate={0.75} label="Slow 0.75x" big={big} tone="amber" />
    </span>
  );
}
