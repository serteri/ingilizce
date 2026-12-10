"use client";

import { useEffect, useRef, useState } from "react";
import type { MicroRule, MiniDialogue } from "@/data/a1GrammarUnits";
import { speakLines, stopSpeech } from "@/lib/speech";
import { playCorrect, playWrong } from "@/lib/soundFx";
import SpeakButton, { SpeedButtons } from "./SpeakButton";
import TrHint from "./TrHint";
import VisualTeach, { MistakeMotion } from "./VisualTeach";

const BTN =
  "rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-5 py-3 text-sm font-extrabold uppercase tracking-wide text-white transition-transform hover:bg-emerald-400 active:translate-y-1 active:border-b-0";
const STEP_BTN =
  "rounded-2xl border-b-4 border-sky-700 bg-sky-500 px-4 py-2 text-sm font-extrabold text-white hover:bg-sky-400 active:translate-y-0.5 active:border-b-0";

const PARTS = ["Sıfırdan Mantık", "Yapı Animasyonu", "Günlük Örnekler", "Sık Yapılan Hata"];

/** One micro-rule, four parts, revealed one click at a time (no cheat-sheet dump). */
export function TeachProgressive({ rule, onContinue }: { rule: MicroRule; onContinue: () => void }) {
  const [part, setPart] = useState(1);
  const last = part >= PARTS.length;

  return (
    <div className="space-y-3">
      <p className="text-xs font-extrabold uppercase tracking-wide text-violet-700">
        Mini kural · {rule.titleEn}
      </p>
      <ol className="flex gap-1" aria-label="Parts">
        {PARTS.map((p, i) => (
          <li
            key={p}
            className={`h-2 flex-1 rounded-full ${i < part ? "bg-violet-500" : "bg-slate-200"}`}
            title={p}
          />
        ))}
      </ol>

      <section className="anim-pop space-y-2 rounded-2xl border-2 border-b-4 border-violet-200 bg-violet-50 p-4">
        <h3 className="text-sm font-extrabold uppercase text-violet-800">1 · {PARTS[0]}</h3>
        <p className="text-base leading-relaxed text-slate-800">{rule.logicTr}</p>
        <ul className="space-y-1">
          {rule.summaryEn.map((l) => (
            <li key={l} className="flex items-center gap-2 font-bold text-slate-800">
              <span aria-hidden="true">👉</span>
              <span>{l}</span>
            </li>
          ))}
        </ul>
      </section>

      {part >= 2 && (
        <section className="anim-pop rounded-2xl border-2 border-b-4 border-sky-200 bg-sky-50 p-4">
          <h3 className="mb-2 text-sm font-extrabold uppercase text-sky-800">2 · {PARTS[1]}</h3>
          <VisualTeach visual={rule.blocks} />
        </section>
      )}

      {part >= 3 && (
        <section className="anim-pop space-y-2 rounded-2xl border-2 border-b-4 border-emerald-200 bg-emerald-50 p-4">
          <h3 className="text-sm font-extrabold uppercase text-emerald-800">3 · {PARTS[2]}</h3>
          <ul className="space-y-2">
            {rule.examples.map((e, i) => (
              <li key={e.en} style={{ ["--d" as string]: i }} className="anim-slot flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3 py-2">
                <span className="font-bold text-slate-800">{e.en}</span>
                <span className="flex items-center gap-2">
                  <SpeakButton text={e.en} rate={1} />
                  <SpeakButton text={e.en} rate={0.75} tone="amber" />
                  <TrHint text={e.tr} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {part >= 4 && (
        <div className="anim-pop space-y-2">
          <h3 className="text-sm font-extrabold uppercase text-amber-800">4 · {PARTS[3]}</h3>
          <MistakeMotion mistakes={[rule.mistake]} />
        </div>
      )}

      <div className="flex justify-end">
        {last ? (
          <button onClick={onContinue} className={BTN}>
            Anladım, devam →
          </button>
        ) : (
          <button onClick={() => setPart(part + 1)} className={STEP_BTN}>
            {part + 1}. adım: {PARTS[part]} →
          </button>
        )}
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
            {lines[stop.before].who} cevap veriyor. Hangisi doğru? <span className="text-xs font-bold text-amber-700">(Choose the natural reply)</span>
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
            ▶ Diyaloğu başlat
          </button>
        )}
        {shown > 0 && !finished && !stop && !playing && (
          <button onClick={() => playLine(shown)} className={STEP_BTN}>
            Sonraki satır ▶
          </button>
        )}
        {finished && (
          <button onClick={onContinue} className={BTN}>
            Devam →
          </button>
        )}
      </div>
    </div>
  );
}
