"use client";

import { useEffect, useState } from "react";
import type { A1Card, A1Example, A1Mistake, A1Question, A1Unit } from "@/data/a1GrammarUnits";
import { normalize } from "@/lib/answers";
import { gameActions } from "@/lib/gameStore";
import { speakLines, stopSpeech } from "@/lib/speech";

export type Step =
  | { type: "cards"; cards: A1Card[] }
  | { type: "examples"; items: A1Example[] }
  | { type: "mistake"; item: A1Mistake }
  | { type: "q"; q: A1Question; repeat?: boolean };

export type LessonResult = { correct: number; total: number; passed: boolean };

export const MASTERY_SIZE = 6;
export const MASTERY_PASS = 5;

// Tiny seeded generator, so a lesson reshuffles but stays stable while rendering.
function shuffled<T>(list: T[], seed: number) {
  let s = seed || 1;
  const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  return list
    .map((x) => ({ x, k: rnd() }))
    .sort((a, b) => a.k - b.k)
    .map((v) => v.x);
}

/** Node 1: two cards, then two check questions, and so on. */
export function discoverSteps(unit: A1Unit): Step[] {
  const out: Step[] = [];
  for (let i = 0; i < unit.cards.length; i += 2) {
    out.push({ type: "cards", cards: unit.cards.slice(i, i + 2) });
    for (const q of unit.questions.slice(i, i + 2)) out.push({ type: "q", q });
  }
  return out;
}

/** Node 2: spoken examples, the "why is it wrong" cases, then practice. */
export function practiceSteps(unit: A1Unit): Step[] {
  return [
    { type: "examples", items: unit.examples.slice(0, 4) },
    { type: "examples", items: unit.examples.slice(4) },
    ...unit.mistakes.map<Step>((item) => ({ type: "mistake", item })),
    ...unit.questions.slice(6, 10).map<Step>((q) => ({ type: "q", q })),
  ];
}

/** Node 3: six mixed questions and no explanations. */
export function masterySteps(unit: A1Unit): Step[] {
  const reserved = unit.questions.slice(10);
  const rest = shuffled(unit.questions.slice(0, 10), Date.now() % 100000).slice(0, MASTERY_SIZE - reserved.length);
  return shuffled([...reserved, ...rest], Date.now() % 99991).map<Step>((q) => ({ type: "q", q }));
}

export function SpeakButton({ text, label }: { text: string; label?: string }) {
  const [error, setError] = useState("");
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        aria-label={`Dinle: ${text}`}
        onClick={() => {
          setError("");
          speakLines([{ who: "A", text }], setError);
        }}
        className="rounded-full bg-blue-50 px-2.5 py-1 text-sm text-blue-700 ring-1 ring-blue-200 hover:bg-blue-100"
      >
        🔊{label ? ` ${label}` : ""}
      </button>
      {error && <span className="text-xs text-amber-700">{error}</span>}
    </span>
  );
}

const primary = "rounded-xl bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-500 disabled:opacity-50";

function QuestionView({
  q,
  mastery,
  onSettled,
}: {
  q: A1Question;
  mastery: boolean;
  onSettled: (ok: boolean) => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [built, setBuilt] = useState<number[]>([]);
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const words =
    q.kind === "build"
      ? shuffled([...q.answer.split(" "), ...(q.extra ?? [])], q.answer.length * 7 + q.prompt.length)
      : [];

  function check(given: string) {
    if (verdict !== null) return;
    const accepted = q.kind === "fill" ? [q.answer, ...(q.alts ?? [])] : [q.answer];
    const ok = !!normalize(given) && accepted.some((a) => normalize(a) === normalize(given));
    setVerdict(ok);
  }

  const settled = verdict !== null;
  return (
    <div className="space-y-3">
      <p className="text-lg font-medium">{q.prompt}</p>

      {q.kind === "choice" && (
        <div className="grid gap-2">
          {q.options.map((o) => {
            const chosen = picked === o;
            const right = settled && o === q.answer;
            const wrong = settled && chosen && o !== q.answer;
            return (
              <button
                key={o}
                disabled={settled}
                onClick={() => {
                  setPicked(o);
                  check(o);
                }}
                className={`rounded-xl border px-4 py-2 text-left ${
                  right
                    ? "border-emerald-500 bg-emerald-50"
                    : wrong
                      ? "border-rose-500 bg-rose-50"
                      : "border-slate-200 bg-slate-50 hover:border-blue-500"
                }`}
              >
                {o}
              </button>
            );
          })}
        </div>
      )}

      {q.kind === "fill" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            check(text);
          }}
          className="flex gap-2"
        >
          <input
            autoFocus
            disabled={settled}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Cevabın"
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2"
          />
          {!settled && <button className={primary}>Kontrol Et</button>}
        </form>
      )}

      {q.kind === "build" && (
        <div className="space-y-3">
          <div
            aria-label="Cümlen"
            className="flex min-h-12 flex-wrap gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white p-2"
          >
            {built.map((wi) => (
              <button
                key={wi}
                disabled={settled}
                onClick={() => setBuilt(built.filter((x) => x !== wi))}
                className="rounded-lg bg-blue-100 px-3 py-1 font-medium text-blue-900"
              >
                {words[wi]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {words.map((w, wi) => (
              <button
                key={wi}
                disabled={settled || built.includes(wi)}
                onClick={() => setBuilt([...built, wi])}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1 hover:border-blue-500 disabled:opacity-30"
              >
                {w}
              </button>
            ))}
          </div>
          {!settled && (
            <button disabled={!built.length} onClick={() => check(built.map((i) => words[i]).join(" "))} className={primary}>
              Kontrol Et
            </button>
          )}
        </div>
      )}

      {q.kind === "choice" && !settled && (
        <p className="text-xs text-slate-500">Bir şık seç.</p>
      )}

      {settled && (
        <div
          role="status"
          className={`space-y-1 rounded-xl p-3 text-sm ${verdict ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}
        >
          <p className="font-semibold">{verdict ? "✓ Doğru!" : "✗ Yanlış"}</p>
          {!verdict && (
            <p>
              Doğru cevap: <b>{q.answer}</b>
            </p>
          )}
          {!mastery && <p>{q.why}</p>}
          {!verdict && !mastery && (
            <p className="text-xs">Bu soru ders sonunda “Tekrar Sorusu” olarak yeniden gelecek.</p>
          )}
        </div>
      )}

      {settled && (
        <button onClick={() => onSettled(verdict === true)} className={primary} autoFocus>
          Devam →
        </button>
      )}
    </div>
  );
}

/**
 * Plays a list of steps. In learn mode a wrong answer is explained and put back at
 * the end as a "Tekrar Sorusu"; the lesson only ends when every repeat is right.
 * Mastery mode has no repeats: it is scored and needs MASTERY_PASS correct.
 */
export default function LessonRunner({
  title,
  steps: initial,
  mastery = false,
  onComplete,
  onExit,
}: {
  title: string;
  steps: Step[];
  mastery?: boolean;
  /** Called once, when the learner finishes the last step. */
  onComplete: (result: LessonResult) => void;
  onExit: () => void;
}) {
  const [steps, setSteps] = useState(initial);
  const [at, setAt] = useState(0);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [result, setResult] = useState<LessonResult | null>(null);

  // Stops any spoken example when the lesson closes.
  useEffect(() => () => stopSpeech(), []);

  const step = steps[at];
  const questions = initial.filter((s) => s.type === "q").length;

  function advance(next: Step[], sc = score) {
    if (at + 1 >= next.length) {
      const r: LessonResult = {
        correct: sc.correct,
        total: sc.total,
        passed: mastery ? sc.correct >= MASTERY_PASS : true,
      };
      setResult(r);
      onComplete(r);
    } else {
      stopSpeech();
      setSteps(next);
      setAt(at + 1);
    }
  }

  function settle(ok: boolean) {
    if (step.type !== "q") return;
    let next = steps;
    const sc = { ...score };
    if (!step.repeat) {
      sc.total++;
      if (ok) sc.correct++;
    }
    if (ok) {
      // A repeat answered right earns participation XP, a first try earns combo XP.
      if (step.repeat) gameActions.assisted();
      else gameActions.correct();
    } else {
      gameActions.wrong();
      if (!mastery) next = [...steps, { type: "q", q: step.q, repeat: true }];
    }
    setScore(sc);
    advance(next, sc);
  }

  const shell = "anim-scene mx-auto max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";

  if (result) {
    return (
      <div className={shell}>
        <h2 className="text-xl font-semibold">
          {mastery ? (result.passed ? "🏆 Ünite tamamlandı!" : "Biraz daha pratik gerek") : "✓ Ders tamamlandı!"}
        </h2>
        <p className="text-sm text-slate-600">
          İlk denemede {result.correct} / {result.total} doğru
          {mastery &&
            (result.passed
              ? ". Bir sonraki ünitenin kilidi açıldı."
              : `. Geçmek için ${MASTERY_SIZE} soruda en az ${MASTERY_PASS} doğru (%80) gerekir; nodu tekrar dene.`)}
        </p>
        <button onClick={onExit} className={primary}>
          Öğrenme Yoluna dön
        </button>
      </div>
    );
  }

  return (
    <div className={shell}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase text-slate-500">{title}</p>
        <button
          onClick={() => {
            stopSpeech();
            onExit();
          }}
          className="text-xs text-slate-500 underline"
        >
          ✕ Çık
        </button>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={at}
        className="h-2 overflow-hidden rounded-full bg-slate-200"
      >
        <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(at / steps.length) * 100}%` }} />
      </div>
      {mastery && (
        <p className="text-xs text-slate-500">
          Ustalık Kontrolü · anlatım yok · en az {MASTERY_PASS}/{MASTERY_SIZE} doğru gerekir ({questions} soru)
        </p>
      )}

      <div key={`${at}-${step.type}`} className="anim-scene space-y-3">
        {step.type === "cards" &&
          step.cards.map((c) => (
            <div key={c.en} className="space-y-1 rounded-xl border border-blue-200 bg-blue-50 p-4">
              <p className="flex items-start justify-between gap-2 font-semibold text-blue-900">
                <span>🇬🇧 {c.en}</span>
                <SpeakButton text={c.en} />
              </p>
              <p className="text-sm text-slate-700">🇹🇷 {c.tr}</p>
              {c.tip && <p className="text-xs text-amber-800">💡 {c.tip}</p>}
            </div>
          ))}

        {step.type === "examples" && (
          <>
            <p className="text-sm font-semibold text-slate-600">Sesli örnekler: dinle ve tekrar et</p>
            <ul className="space-y-2">
              {step.items.map((x) => (
                <li key={x.en} className="flex items-start justify-between gap-2 rounded-xl bg-slate-50 p-3">
                  <span>
                    <span className="block font-medium">{x.en}</span>
                    <span className="block text-sm text-slate-600">{x.tr}</span>
                  </span>
                  <SpeakButton text={x.en} />
                </li>
              ))}
            </ul>
          </>
        )}

        {step.type === "mistake" && (
          <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-semibold text-amber-900">Neden Yanlış?</p>
            <p className="text-rose-700 line-through">✗ {step.item.wrong}</p>
            <p className="flex items-center gap-2 text-emerald-800">
              ✓ {step.item.right} <SpeakButton text={step.item.right} />
            </p>
            <p className="text-sm text-slate-700">{step.item.whyTr}</p>
          </div>
        )}

        {step.type === "q" && (
          <>
            {step.repeat && (
              <p className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                🔁 Tekrar Sorusu
              </p>
            )}
            <QuestionView key={`${at}`} q={step.q} mastery={mastery} onSettled={settle} />
          </>
        )}

        {step.type !== "q" && (
          <button onClick={() => advance(steps)} className={primary}>
            {at + 1 >= steps.length ? "Bitir" : "Devam →"}
          </button>
        )}
      </div>
    </div>
  );
}
