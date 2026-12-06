"use client";

import { useEffect, useState } from "react";
import type { Level } from "@/data/levels";
import { levelWords } from "@/data/vocabulary";
import { speakLines } from "@/lib/speech";
import { useVocabState, vocabActions } from "@/lib/vocabStore";

type GuideWord = { word: string; pos: string; source: string };

const STEP = 40;

/** Extra words of the level, read from the lists in `guide/words`. */
export default function GuideWords({ level }: { level: Level }) {
  const vocab = useVocabState();
  const [words, setWords] = useState<GuideWord[] | null>(null);
  const [shown, setShown] = useState(STEP);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let gone = false;
    fetch(`/api/curriculum?level=${level}`)
      .then((r) => r.json())
      .then((d) => {
        if (gone) return;
        setWords(d.words ?? []);
        if (d.warning) setMessage("Kelime listeleri okunamadı.");
      })
      .catch(() => !gone && setWords([]));
    return () => {
      gone = true;
    };
  }, [level]);

  // No readable source list (e.g. production without the PDFs): show the built-in words.
  const builtIn = words?.length === 0;
  const list: GuideWord[] | null = builtIn
    ? levelWords(level).map((w) => ({ word: w.word, pos: "", source: "built-in" }))
    : words;

  return (
    <section className="space-y-2 border-t border-slate-200 pt-4">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
        {builtIn ? "Yerleşik liste" : "Kaynak listem"} · {level} {list ? `(${list.length} kelime)` : ""}
      </h3>
      <p className="text-xs text-slate-500">
        {builtIn
          ? "guide/words listesi bulunamadı, bu yüzden uygulamanın kendi kelimeleri gösteriliyor. Kendi listen için yerelde `npm run guide:index` çalıştırıp çıkan src/data/guideIndex.json dosyasını commit'le."
          : "guide/words listesinden okunur. Bu listelerde Türkçe anlam ve IPA yoktur; dinlemek için kelimeye, öğrendiğini işaretlemek için kutuya tıkla."}
      </p>
      {message && <p className="text-xs text-amber-700">{message}</p>}
      {!words && <p className="text-sm text-slate-500">Yükleniyor...</p>}
      <ul className="flex flex-wrap gap-2">
        {list?.slice(0, shown).map((w) => {
          const done = vocab.learned.includes(w.word);
          return (
            <li
              key={w.word}
              className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 text-sm ${
                done ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-slate-50"
              }`}
            >
              <button onClick={() => speakLines([{ who: "A", text: w.word }], setMessage)}>
                🔊 {w.word}
              </button>
              <span className="text-[11px] text-slate-500">{w.pos}</span>
              <input
                type="checkbox"
                aria-label={`${w.word} öğrendim`}
                checked={done}
                onChange={() => vocabActions.toggleLearned(w.word)}
                className="h-4 w-4 accent-emerald-600"
              />
            </li>
          );
        })}
      </ul>
      {list && list.length > shown && (
        <button
          onClick={() => setShown(shown + STEP)}
          className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-200"
        >
          Daha fazla göster ({list.length - shown})
        </button>
      )}
    </section>
  );
}
