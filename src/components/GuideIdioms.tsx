"use client";

import { useEffect, useState } from "react";
import { SoundWave } from "@/components/anim/Effects";
import type { Level } from "@/data/levels";
import { speakLines } from "@/lib/speech";

type Idiom = { term: string; meaning: string; example: string; source: string };

const STEP = 12;

/** Idioms synced from the source books into Neon. */
export default function GuideIdioms({ level }: { level: Level }) {
  const [idioms, setIdioms] = useState<Idiom[] | null>(null);
  const [shown, setShown] = useState(STEP);
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let gone = false;
    fetch(`/api/curriculum?level=${level}&kind=idioms`)
      .then((r) => r.json())
      .then((d) => {
        if (gone) return;
        setIdioms(d.idioms ?? []);
        if (d.warning) setMessage("Kaynak deyimler okunamadı.");
      })
      .catch(() => !gone && setIdioms([]));
    return () => {
      gone = true;
    };
  }, [level]);

  function say(key: string, text: string) {
    speakLines([{ who: "A", text }], setMessage, {
      onLine: () => setSpeaking(key),
      onDone: () => setSpeaking((s) => (s === key ? null : s)),
    });
  }

  const small = "rounded-lg bg-white px-2.5 py-1 text-xs text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100";

  return (
    <section className="space-y-3 border-t border-slate-200 pt-4">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
        Kaynak deyimlerim · {level} {idioms ? `(${idioms.length})` : ""}
      </h3>
      <p className="text-xs text-slate-500">
        Kaynak kitaplardan (veritabanı) okunur; anlamlar kaynaktaki gibi İngilizcedir (Türkçesi yok).
        Seviye, deyimdeki kelimelerin zorluğuna göre tahmin edilir.
      </p>
      {message && <p className="text-xs text-amber-700">{message}</p>}
      {!idioms && <p className="text-sm text-slate-500">Yükleniyor...</p>}
      {idioms?.length === 0 && !message && (
        <p className="text-sm text-slate-500">Bu seviye için kaynak deyim bulunamadı.</p>
      )}
      <ul className="grid gap-3 sm:grid-cols-2">
        {idioms?.slice(0, shown).map((i) => (
          <li
            key={i.term}
            className={`rounded-xl border p-3 ${
              speaking === i.term ? "border-blue-400 bg-blue-50" : "border-slate-200 bg-slate-50"
            }`}
          >
            <p className="font-semibold text-slate-900">{i.term}</p>
            <p className="text-sm text-slate-700">{i.meaning}</p>
            {i.example && <p className="mt-1 text-sm italic text-slate-800">“{i.example}”</p>}
            <div className="mt-2 flex items-center gap-2">
              <button onClick={() => say(i.term, i.term)} className={small}>
                🔊 Deyim
              </button>
              {i.example && (
                <button onClick={() => say(i.term, i.example)} className={small}>
                  🔊 Cümle
                </button>
              )}
              {speaking === i.term && <SoundWave className="text-blue-600" />}
            </div>
          </li>
        ))}
      </ul>
      {idioms && idioms.length > shown && (
        <button onClick={() => setShown(shown + STEP)} className={small}>
          Daha fazla göster ({idioms.length - shown})
        </button>
      )}
    </section>
  );
}
