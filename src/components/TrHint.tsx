"use client";

import { useState } from "react";

/** Closed by default. One short Turkish sentence for learners who are really stuck. */
export default function TrHint({ text, label = "TR?" }: { text: string; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="inline-block align-middle">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-600 hover:bg-slate-300"
      >
        {open ? "Hide" : label}
      </button>
      {open && (
        <span className="anim-pop mt-1 block rounded-lg bg-amber-50 px-2 py-1 text-xs text-amber-900">
          🇹🇷 {text}
        </span>
      )}
    </span>
  );
}
