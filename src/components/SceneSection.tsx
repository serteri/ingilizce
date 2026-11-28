"use client";

import { useState } from "react";
import { Player } from "@/components/DialoguePlayer";
import ReplyBuilder from "@/components/ReplyBuilder";
import type { Snippet } from "@/data/grammar";
import type { Level } from "@/data/levels";
import { SCENES } from "@/data/scenes";

export default function SceneSection({ level }: { level: Level }) {
  const [extra, setExtra] = useState<Snippet[]>([]);
  const [selected, setSelected] = useState(0);
  const [mode, setMode] = useState<"watch" | "build">("watch");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const list = [...SCENES[level], ...extra];
  const dialogue = list[selected] ?? list[0];

  async function fresh() {
    setBusy(true);
    setNote(null);
    try {
      const r = await fetch("/api/generate-practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "snippet",
          title: "Real-life everyday conversation (cafe, work, travel or friends)",
          level: `CEFR ${level}`,
        }),
      });
      const d = await r.json();
      if (!d.snippet?.lines?.length) throw new Error("no snippet");
      setExtra((x) => [...x, d.snippet as Snippet]);
      setSelected(list.length);
      setNote("Yeni sahne yapay zekâ ile üretildi.");
    } catch {
      setSelected((selected + 1) % list.length);
      setNote("Yapay zekâ şu an kullanılamıyor; sıradaki hazır sahne açıldı.");
    }
    setBusy(false);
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
        <button onClick={fresh} disabled={busy} className={pill(false)}>
          {busy ? "Üretiliyor..." : "✨ Yeni Sahne Üret"}
        </button>
      </div>
      {note && (
        <p role="status" className="text-xs text-indigo-700">
          {note}
        </p>
      )}
      {mode === "watch" ? (
        <Player key={dialogue.title + selected} dialogue={dialogue} />
      ) : (
        <ReplyBuilder key={dialogue.title + selected} dialogue={dialogue} />
      )}
    </div>
  );
}
