"use client";

import { useEffect, useRef, useState } from "react";
import type { MicroRule, MiniDialogue } from "@/data/a1GrammarUnits";
import { speakLines, stopSpeech } from "@/lib/speech";
import { playCorrect, playWrong } from "@/lib/soundFx";
import { fetchSession, markSeen } from "@/lib/curriculumClient";
import SpeakButton, { SpeedButtons } from "./SpeakButton";
import TrHint from "./TrHint";
import VisualTeach, { MistakeMotion } from "./VisualTeach";

const BTN =
  "rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-5 py-3 text-sm font-extrabold uppercase tracking-wide text-white transition-transform hover:bg-emerald-400 active:translate-y-1 active:border-b-0";
const STEP_BTN =
  "rounded-2xl border-b-4 border-sky-700 bg-sky-500 px-4 py-2 text-sm font-extrabold text-white hover:bg-sky-400 active:translate-y-0.5 active:border-b-0";

const PARTS = ["The logic from zero", "How the blocks fit", "Everyday examples", "Common mistake"];

/** One-click translation switch. English is always the default. */
function LangToggle({ tr, onToggle }: { tr: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={tr}
      onClick={onToggle}
      className="rounded-full border-2 border-slate-300 bg-white px-3 py-1 text-xs font-extrabold text-slate-700 hover:bg-slate-100"
    >
      {tr ? "🌐 Show English" : "🌐 Türkçeye Çevir"}
    </button>
  );
}

type Ex = { en: string; tr: string };

/** ✗ wrong / ✓ right with the reason; English by default. */
function MistakeBlock({ m, tr }: { m: MicroRule["mistake"]; tr: boolean }) {
  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <p className="rounded-xl border-2 border-rose-300 bg-rose-50 px-3 py-2 font-bold text-rose-700 line-through">✗ {m.wrong}</p>
        <p className="flex items-center justify-between gap-2 rounded-xl border-2 border-emerald-300 bg-emerald-50 px-3 py-2 font-bold text-emerald-800">
          <span>✓ {m.right}</span>
          <SpeakButton text={m.right} />
        </p>
      </div>
      <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">{tr ? m.whyTr : m.why}</p>
    </div>
  );
}

/**
 * One micro-rule as four single cards (logic, structure, examples, mistake). Each card
 * replaces the previous one: nothing stacks. English by default with a Turkish toggle.
 * The examples card pulls fresh TEACH sentences from the database.
 */
export function TeachProgressive({
  rule,
  onContinue,
  ctx,
}: {
  rule: MicroRule;
  onContinue: () => void;
  ctx?: { level: string; unit: number };
}) {
  const [part, setPart] = useState(0);
  const [tr, setTr] = useState(false);
  const [ex, setEx] = useState<(Ex & { id?: number })[] | null>(null);
  const [fromDb, setFromDb] = useState(false);
  const [busy, setBusy] = useState(false);
  const shown = useRef<number[]>([]);

  async function loadExamples() {
    if (!ctx) return setEx(rule.examples);
    setBusy(true);
    try {
      let s = await fetchSession(ctx.level, ctx.unit, "TEACH", { tag: rule.focusTag, exclude: shown.current, sentences: 6 });
      // Every sentence of this tag was shown: start a new round.
      if (s.sentences.length < 4 && shown.current.length) {
        shown.current = [];
        s = await fetchSession(ctx.level, ctx.unit, "TEACH", { tag: rule.focusTag, sentences: 6 });
      }
      if (s.sentences.length >= 4) {
        shown.current = [...shown.current, ...s.sentences.map((x) => x.id)];
        void markSeen(s.sentences.map((x) => ({ type: "sentence" as const, id: x.id })));
        setEx(s.sentences.map((x) => ({ id: x.id, en: x.textEn, tr: x.textTr })));
        setFromDb(true);
      } else {
        setEx(rule.examples);
        setFromDb(false);
      }
    } catch {
      setEx(rule.examples);
      setFromDb(false);
    }
    setBusy(false);
  }

  function go(n: number) {
    stopSpeech();
    setPart(n);
    setTr(false);
    if (n === 2 && ex === null) void loadExamples();
  }

  const last = part === PARTS.length - 1;
  return (
    <div className="space-y-3">
      <p className="text-xs font-extrabold uppercase tracking-wide text-violet-700">Mini rule · {rule.titleEn}</p>
      <ol className="flex gap-1" aria-label="Parts">
        {PARTS.map((p, i) => (
          <li key={p} className={`h-2 flex-1 rounded-full ${i <= part ? "bg-violet-500" : "bg-slate-200"}`} title={p} />
        ))}
      </ol>

      <section key={part} className="step-enter space-y-3 rounded-2xl border-2 border-b-4 border-violet-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold uppercase text-violet-800">
            {part + 1} / {PARTS.length} · {PARTS[part]}
          </h3>
          <LangToggle tr={tr} onToggle={() => setTr(!tr)} />
        </div>

        {part === 0 && (
          <div className="space-y-2">
            <p className="text-base leading-relaxed text-slate-800">{tr ? rule.logicTr : rule.logicEn}</p>
            {!tr && (
              <ul className="space-y-1">
                {rule.summaryEn.map((l) => (
                  <li key={l} className="flex items-center gap-2 font-bold text-slate-800">
                    <span aria-hidden="true">👉</span>
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {part === 1 && (
          <div className="space-y-2">
            <VisualTeach visual={rule.blocks} />
            {tr && <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">🇹🇷 {rule.blocks.tr}</p>}
          </div>
        )}

        {part === 2 && (
          <div className="space-y-2">
            {ex === null || busy ? (
              <p role="status" className="animate-pulse text-sm font-semibold text-slate-500">
                Loading fresh examples…
              </p>
            ) : (
              <ul className="space-y-2">
                {ex.map((e, i) => (
                  <li key={e.en} style={{ ["--d" as string]: i }} className="anim-slot flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 px-3 py-2">
                    <span>
                      <span className="font-bold text-slate-800">{e.en}</span>
                      {tr && <span className="block text-sm text-slate-600">🇹🇷 {e.tr}</span>}
                    </span>
                    <span className="flex items-center gap-2">
                      <SpeakButton text={e.en} rate={1} />
                      <SpeakButton text={e.en} rate={0.75} tone="amber" />
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {fromDb && !busy && (
              <button
                type="button"
                onClick={() => void loadExamples()}
                className="rounded-full border-b-4 border-emerald-700 bg-emerald-500 px-3 py-1 text-sm font-extrabold text-white active:translate-y-0.5 active:border-b-0"
              >
                🔄 Yeni Örnekler Getir
              </button>
            )}
          </div>
        )}

        {part === 3 && (
          <div className="space-y-3">
            <MistakeBlock m={rule.mistake} tr={tr} />
            <MistakeMotion mistakes={[rule.mistake]} />
          </div>
        )}
      </section>

      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={part === 0}
          onClick={() => go(part - 1)}
          className="rounded-2xl border-b-4 border-slate-300 bg-slate-100 px-4 py-2 text-sm font-extrabold text-slate-600 disabled:opacity-40"
        >
          ← Back
        </button>
        {last ? (
          <button onClick={onContinue} className={BTN}>
            Got it →
          </button>
        ) : (
          <button onClick={() => go(part + 1)} className={STEP_BTN}>
            Next: {PARTS[part + 1]} →
          </button>
        )}
      </div>
    </div>
  );
}

/** Short re-teach card after a mistake. One card, English first, Turkish on a click. */
export function RemedialCard({ rules, tag, busy, recap = false, onContinue }: { rules: MicroRule[]; tag: string; busy: boolean; recap?: boolean; onContinue: () => void }) {
  const [tr, setTr] = useState(false);
  const matches = rules.filter((r, i) => r.focusTag === tag && rules.findIndex((x) => x.id === r.id) === i);
  // Learning nodes list their own rules first, so the first match is the rule just taught.
  // The mastery node has no rules of its own: several matches become a recap of all of them.
  const rule = matches.length === 1 || (matches.length > 1 && !recap) ? matches[0] : undefined;
  return (
    <div className="step-enter space-y-3 rounded-2xl border-2 border-b-4 border-amber-300 bg-amber-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-extrabold uppercase text-amber-900">🔁 Quick re-teach · {rule ? rule.titleEn : "Recap"}</h3>
        <LangToggle tr={tr} onToggle={() => setTr(!tr)} />
      </div>
      {rule ? (
        <>
          <p className="leading-relaxed text-slate-800">{tr ? rule.logicTr : rule.logicEn}</p>
          {!tr && (
            <ul className="space-y-1">
              {rule.summaryEn.map((l) => (
                <li key={l} className="font-bold text-slate-800">👉 {l}</li>
              ))}
            </ul>
          )}
          <MistakeBlock m={rule.mistake} tr={tr} />
        </>
      ) : (
        <ul className="space-y-2">
          {(matches.length ? matches : rules).map((r) => (
            <li key={r.id} className="rounded-xl bg-white px-3 py-2">
              <p className="font-extrabold text-slate-800">{r.titleEn}</p>
              <p className="text-sm text-slate-700">{r.summaryEn.join(" · ")}</p>
              <p className="mt-1 text-sm font-semibold text-rose-700">✗ {r.mistake.wrong} → ✓ {r.mistake.right}</p>
              {tr && <p className="mt-1 text-sm text-slate-600">🇹🇷 {r.mistake.whyTr}</p>}
            </li>
          ))}
        </ul>
      )}
      <div className="flex justify-end">
        <button onClick={onContinue} disabled={busy} className={`${BTN} disabled:opacity-60`}>
          {busy ? "Finding fresh questions…" : "Try 2 new questions →"}
        </button>
      </div>
    </div>
  );
}

/**
 * A short dialogue played line by line with audio. Before the lines listed in `stops`
 * it pauses and asks for the right line, then carries on.
 */
export function InterleavedDialogue({ dialogue, onContinue }: { dialogue: MiniDialogue; onContinue: () => void }) {
  const { lines, stops } = dialogue;
  const [shown, setShown] = useState(0); // lines revealed so far
  const [playing, setPlaying] = useState(false);
  const [asked, setAsked] = useState<number[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const run = useRef(0);

  useEffect(
    () => () => {
      run.current += 1;
      stopSpeech();
    },
    [],
  );

  const stop = stops.find((s) => s.before === shown && !asked.includes(s.before));
  const finished = shown >= lines.length && !playing;

  function playLine(i: number) {
    const id = ++run.current;
    setShown(i + 1);
    setPlaying(true);
    setWrong(null);
    let over = false;
    const settle = (auto: boolean) => {
      if (over || id !== run.current) return;
      over = true;
      setPlaying(false);
      // Keep going by itself; the learner can always click "next" if audio is unavailable.
      if (auto && i + 1 < lines.length && !stops.some((s) => s.before === i + 1)) {
        setTimeout(() => {
          if (id === run.current) playLine(i + 1);
        }, 450);
      }
    };
    // Safety net for browsers that never report the end of speech.
    setTimeout(() => settle(true), 2500 + lines[i].text.length * 90);
    speakLines([{ who: lines[i].who, text: lines[i].text }], () => settle(false), {
      onLine: () => {},
      onDone: (reason) => settle(reason === "end"),
    });
  }

  function answer(option: string) {
    if (!stop) return;
    const right = lines[stop.before].text;
    if (option === right) {
      playCorrect();
      setAsked([...asked, stop.before]);
      playLine(stop.before);
    } else {
      playWrong();
      setWrong(option);
    }
  }

  // The right answer is not always first: rotate by the line number.
  const options = stop ? [...stop.options.slice(stop.before % stop.options.length), ...stop.options.slice(0, stop.before % stop.options.length)] : [];

  return (
    <div className="space-y-3">
      <p className="text-xs font-extrabold uppercase tracking-wide text-violet-700">💬 {dialogue.title}</p>
      <ul className="space-y-2" aria-label="Dialogue">
        {lines.slice(0, shown).map((l, i) => (
          <li key={i} className={`anim-pop flex ${l.who === "B" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] space-y-1 rounded-2xl border-2 px-3 py-2 ${l.who === "B" ? "border-sky-200 bg-sky-50" : "border-slate-200 bg-white"}`}>
              <p className="font-bold text-slate-800">
                <span className="mr-1 text-xs text-slate-400">{l.who}</span>
                {l.text}
              </p>
              <span className="flex items-center gap-2">
                <SpeakButton text={l.text} rate={1} />
                <TrHint text={l.tr} />
              </span>
            </div>
          </li>
        ))}
      </ul>

      {stop && (
        <section className="anim-pop space-y-2 rounded-2xl border-2 border-b-4 border-amber-300 bg-amber-50 p-4">
          <p className="font-extrabold text-amber-900">
            Speaker {lines[stop.before].who} replies. Which reply fits? <span className="text-xs font-bold text-amber-700">(Choose the natural reply)</span>
          </p>
          <div className="grid gap-2">
            {options.map((o) => (
              <button
                key={o}
                onClick={() => answer(o)}
                className={`rounded-2xl border-2 border-b-4 bg-white px-4 py-2 text-left font-semibold text-slate-800 hover:bg-sky-50 active:translate-y-0.5 ${wrong === o ? "border-rose-400" : "border-slate-300"}`}
              >
                {o}
              </button>
            ))}
          </div>
          {wrong && <p className="text-sm font-bold text-rose-700">Not quite. {stop.why}</p>}
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          {shown > 0 && <SpeedButtons text={lines.map((l) => l.text).join(" ")} />}
        </span>
        {shown === 0 && (
          <button onClick={() => playLine(0)} className={BTN}>
            ▶ Start the dialogue
          </button>
        )}
        {shown > 0 && !finished && !stop && !playing && (
          <button onClick={() => playLine(shown)} className={STEP_BTN}>
            Next line ▶
          </button>
        )}
        {finished && (
          <button onClick={onContinue} className={BTN}>
            Continue →
          </button>
        )}
      </div>
    </div>
  );
}
