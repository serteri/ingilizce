"use client";

import { useState } from "react";
import { speakLines } from "@/lib/speech";

/** Plays one English sentence with the browser voice. */
export default function SpeakButton({
  text,
  label,
  big = false,
}: {
  text: string;
  label?: string;
  big?: boolean;
}) {
  const [error, setError] = useState("");
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        aria-label={`Listen: ${text}`}
        onClick={(e) => {
          e.stopPropagation();
          setError("");
          speakLines([{ who: "A", text }], setError);
        }}
        className={`rounded-full border-b-4 border-sky-600 bg-sky-400 font-bold text-white transition-transform active:translate-y-1 active:border-b-0 hover:bg-sky-300 ${
          big ? "px-5 py-3 text-2xl" : "px-2.5 py-1 text-sm"
        }`}
      >
        🔊{label ? ` ${label}` : ""}
      </button>
      {error && <span className="text-xs text-amber-700">{error}</span>}
    </span>
  );
}
