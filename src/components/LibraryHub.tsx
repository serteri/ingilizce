"use client";

import { useState } from "react";
import LibrarySection from "@/components/LibrarySection";
import SceneSection from "@/components/SceneSection";
import VocabSection from "@/components/VocabSection";
import type { Level } from "@/data/levels";

type Tab = "vocab" | "adjectives" | "adverbs" | "patterns" | "idioms" | "scenes";

const TABS: { id: Tab; label: string }[] = [
  { id: "vocab", label: "Kelimeler" },
  { id: "adjectives", label: "Sıfatlar" },
  { id: "adverbs", label: "Zarflar" },
  { id: "patterns", label: "Fiil Kalıpları" },
  { id: "idioms", label: "Deyimler" },
  { id: "scenes", label: "Sahneler" },
];

/** The old word, adjective, adverb, pattern, idiom and scene tabs, under one roof. */
export default function LibraryHub({ level, active }: { level: Level; active: boolean }) {
  const [tab, setTab] = useState<Tab>("vocab");
  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Kütüphane" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              tab === t.id ? "bg-blue-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "vocab" && <VocabSection level={level} />}
      {(tab === "adjectives" || tab === "adverbs" || tab === "patterns" || tab === "idioms") && (
        <LibrarySection key={tab} id={tab} level={level} />
      )}
      {/* Mounted only while visible so scene playback stops on leaving. */}
      {tab === "scenes" && active && <SceneSection level={level} />}
    </div>
  );
}
