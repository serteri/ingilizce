"use client";

import { useState } from "react";
import { SoundWave } from "@/components/anim/Effects";
import GuideIdioms from "@/components/GuideIdioms";
import { LIBRARIES, type Entry, type Library } from "@/data/library";
import { LEVELS, type Level } from "@/data/levels";
import { gameActions } from "@/lib/gameStore";
import { speakLines } from "@/lib/speech";

/** Verb pattern entries whose first word takes only one of the two forms. */
function quizOf(e: Entry) {
  const to = e.group === "verb + to infinitive";
  if (!to && e.group !== "verb + -ing") return null;
  const words = e.term.split(" ");
  const rest = to ? words.slice(2) : words.slice(-1);
  const head = to ? words[0] : words.slice(0, -1).join(" ");
  const base = rest.join(" ");
  const ing = to ? "" : base;
  return { head, to, base, ing };
}

function Quiz({ entry }: { entry: Entry }) {
  const [picked, setPicked] = useState<"to" | "ing" | null>(null);
  const quiz = quizOf(entry);
  if (!quiz) return null;
  const right = quiz.to ? "to" : "ing";
  return (
    <div className="mt-2 text-xs">
      <span className="text-slate-600">
        Alıştırma: <b>{quiz.head} + ___</b> hangisini alır?
      </span>
      <span className="mt-1 flex gap-2">
        {(["to", "ing"] as const).map((o) => (
          <button
            key={o}
            onClick={() => {
              if (picked === right) return;
              setPicked(o);
              if (o === right) gameActions.correct();
              else gameActions.wrong();
            }}
            className={`rounded-lg border px-3 py-1 font-medium ${
              picked !== o
                ? "border-slate-300 bg-white"
                : o === right
                  ? "anim-glow border-emerald-500 bg-emerald-100"
                  : "anim-shake border-rose-500 bg-rose-100"
            }`}
          >
            {o === "to" ? "to + verb" : "verb-ing"}
          </button>
        ))}
      </span>
    </div>
  );
}

export default function LibrarySection({ id, level }: { id: Library["id"]; level: Level }) {
  const library = LIBRARIES.find((l) => l.id === id)!;
  const [lower, setLower] = useState(false);
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const upTo = LEVELS.indexOf(level);
  const visible = library.entries
    .filter((e) => (lower ? LEVELS.indexOf(e.level) <= upTo : e.level === level))
    .sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level));
  const groups = [...new Set(library.entries.map((e) => e.group))];

  function say(key: string, text: string) {
    setMessage(null);
    speakLines([{ who: "A", text }], setMessage, {
      onLine: () => setSpeaking(key),
      onDone: () => setSpeaking((s) => (s === key ? null : s)),
    });
  }

  const small = "rounded-lg bg-white px-2.5 py-1 text-xs text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100";

  return (
    <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">
            {library.title} · {level}
          </h2>
          <p className="text-sm text-slate-600">{library.intro}</p>
        </div>
        {upTo > 0 && (
          <button onClick={() => setLower((v) => !v)} aria-pressed={lower} className={small}>
            {lower ? "Yalnızca seviyem" : "Alt seviyeleri de göster"}
          </button>
        )}
      </div>
      {message && <p className="text-xs text-amber-700">{message}</p>}
      {groups.map((g) => {
        const items = visible.filter((e) => e.group === g);
        if (!items.length) return null;
        return (
          <section key={g}>
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">{g}</h3>
            <ul className="grid gap-3 sm:grid-cols-2">
              {items.map((e, i) => (
                <li
                  key={e.term}
                  style={{ ["--i" as string]: i }}
                  className={`anim-item rounded-xl border p-3 transition-colors ${
                    speaking === e.term ? "border-blue-400 bg-blue-50 shadow-lg" : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-slate-900">{e.term}</p>
                    <span className="shrink-0 rounded-full bg-blue-100 px-2 py-0.5 text-[11px] text-blue-800">
                      {e.level}
                    </span>
                  </div>
                  <p className="text-sm text-blue-700">{e.tr}</p>
                  {e.note && <p className="mt-1 text-xs text-indigo-700">↔ {e.note}</p>}
                  <p className="mt-2 text-sm italic text-slate-800">“{e.example}”</p>
                  <p className="text-xs text-slate-500">{e.exampleTr}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <button onClick={() => say(e.term, e.term.replaceAll("/", ","))} className={small}>
                      🔊 İfade
                    </button>
                    <button onClick={() => say(e.term, e.example)} className={small}>
                      🔊 Cümle
                    </button>
                    {speaking === e.term && <SoundWave className="text-blue-600" />}
                  </div>
                  {id === "patterns" && <Quiz entry={e} />}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {id === "idioms" && <GuideIdioms level={level} />}
    </div>
  );
}
