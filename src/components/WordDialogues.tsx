"use client";

import { useState } from "react";
import { Player } from "@/components/DialoguePlayer";
import { wordDialogues, type CardWord } from "@/data/wordExtras";

function Dialogues({ words }: { words: CardWord[] }) {
  const list = wordDialogues(words);
  const [selected, setSelected] = useState(0);
  return (
    <div className="anim-scene space-y-3">
      <div className="flex flex-wrap gap-2">
        {list.map((d, i) => (
          <button
            key={d.title}
            onClick={() => setSelected(i)}
            aria-pressed={i === selected}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              i === selected
                ? "bg-blue-600 text-white"
                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
            }`}
          >
            Diyalog {i + 1}: {d.title.split(" · ")[0]}
          </button>
        ))}
      </div>
      <Player key={selected} dialogue={list[selected]} />
    </div>
  );
}

/** Three conversations about the newest open words. */
export default function WordDialogues({ words }: { words: CardWord[] }) {
  if (!words.length) return null;
  const names = words.map((w) => w.word).join(", ");
  return (
    <section className="space-y-3 border-t border-slate-200 pt-4">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
        Yeni kelimelerle 3 konuşma
      </h3>
      <p className="text-xs text-slate-500">Kullanılan kelimeler: {names}</p>
      {/* New words remount the player, which also stops old audio. */}
      <Dialogues key={names} words={words} />
    </section>
  );
}
