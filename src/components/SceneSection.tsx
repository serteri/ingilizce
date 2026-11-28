"use client";

import { useState } from "react";
import { Player } from "@/components/DialoguePlayer";
import ReplyBuilder from "@/components/ReplyBuilder";
import type { Level } from "@/data/levels";
import { SCENES } from "@/data/scenes";
import { dialogueActions, useDialogueState } from "@/lib/dialogueStore";
import { sceneAt } from "@/lib/localDialogues";

export default function SceneSection({ level }: { level: Level }) {
  const pool = useDialogueState();
  const [selected, setSelected] = useState(0);
  const [mode, setMode] = useState<"watch" | "build">("watch");
  // Generated scenes seen so far stay in the list, newest last.
  const generated = Array.from({ length: pool.seen[level] ?? 0 }, (_, i) => sceneAt(level, i));
  const list = [...SCENES[level], ...generated];
  const dialogue = list[selected] ?? list[0];

  function fresh() {
    dialogueActions.next(level);
    setSelected(list.length);
  }

  const pill = (on: boolean) =>
    `rounded-full px-3 py-1 text-xs font-medium ${
      on ? "bg-blue-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
    }`;

  return (
    <div className="mx-auto max-w-3xl space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">
        Gerçek Hayat Sahneleri · {level} · {list.length} sahne
      </h2>
      <div className="grid gap-2 sm:grid-cols-2">
        {(
          [
            ["watch", "▶ Diyaloğu İzle/Dinle (Otomatik)"],
            ["build", "🧩 Sen Kur (Bloklarla Cevapla)"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setMode(id)}
            aria-pressed={mode === id}
            className={`rounded-xl border-2 p-3 text-left text-sm font-semibold ${
              mode === id ? "border-blue-600 bg-blue-50" : "border-slate-200 bg-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="flex max-h-40 flex-wrap gap-2 overflow-y-auto rounded-xl bg-slate-50 p-2">
        {list.map((d, i) => (
          <button key={`${i}-${d.title}`} onClick={() => setSelected(i)} className={pill(d === dialogue)}>
            {d.title}
          </button>
        ))}
      </div>
      <button
        onClick={fresh}
        className="w-full rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
      >
        ✨ Görmediğim Yeni Sahne
      </button>
      {mode === "watch" ? (
        <Player key={dialogue.title + selected} dialogue={dialogue} />
      ) : (
        <ReplyBuilder key={dialogue.title + selected} dialogue={dialogue} />
      )}
    </div>
  );
}
