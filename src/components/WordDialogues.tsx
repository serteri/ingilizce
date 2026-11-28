"use client";

import { useState } from "react";
import { Player } from "@/components/DialoguePlayer";
import type { Level } from "@/data/levels";
import type { CardWord } from "@/data/wordExtras";
import { sceneAt, SITUATION_COUNT } from "@/lib/localDialogues";

function Dialogues({ level, words }: { level: Level; words: CardWord[] }) {
  // A new word set starts at different situations.
  const [start, setStart] = useState(() =>
    [...words.map((w) => w.word).join("")].reduce((n, c) => n + c.charCodeAt(0), 0) %
    SITUATION_COUNT,
  );
  const [selected, setSelected] = useState(0);
  const list = [0, 1, 2].map((k) => sceneAt(level, start + k, words));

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
            Diyalog {i + 1}: {d.title.split(" #")[0]}
          </button>
        ))}
        <button
          onClick={() => {
            setStart(start + 3);
            setSelected(0);
          }}
          className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-800"
        >
          ✨ Başka 3 diyalog
        </button>
      </div>
      <Player key={list[selected].title} dialogue={list[selected]} />
    </div>
  );
}

/** Three conversations about the newest open words. */
export default function WordDialogues({ level, words }: { level: Level; words: CardWord[] }) {
  if (!words.length) return null;
  const names = words.map((w) => w.word).join(", ");
  return (
    <section className="space-y-3 border-t border-slate-200 pt-4">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
        Yeni kelimelerle 3 konuşma
      </h3>
      <p className="text-xs text-slate-500">Kullanılan kelimeler: {names}</p>
      {/* New words remount the player, which also stops old audio. */}
      <Dialogues key={names} level={level} words={words} />
    </section>
  );
}
