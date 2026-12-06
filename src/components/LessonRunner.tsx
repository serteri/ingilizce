"use client";

import { useEffect, useState } from "react";
import type { A1Example, A1Mistake, A1Question, A1Unit, VocabItem, Visual } from "@/data/a1GrammarUnits";
import { normalize } from "@/lib/answers";
import { gameActions } from "@/lib/gameStore";
import { setSoundEnabled, soundEnabled, playCorrect, playWin, playWrong } from "@/lib/soundFx";
import { speakLines, stopSpeech } from "@/lib/speech";
import CoachMascot, { type MascotState } from "./CoachMascot";
import SpeakButton from "./SpeakButton";
import TrHint from "./TrHint";
import VisualTeach from "./VisualTeach";

export type Step =
  | { type: "visual"; visual: Visual }
  | { type: "vocab"; items: VocabItem[] }
  | { type: "examples"; items: A1Example[] }
  | { type: "mistake"; item: A1Mistake }
  | { type: "q"; q: A1Question; repeat?: boolean };

export type LessonResult = { correct: number; total: number; passed: boolean; xp: number; best: number };

export const MASTERY_SIZE = 6;
export const MASTERY_PASS = 5;

// Tiny seeded generator, so a word bank stays stable while it renders.
function shuffled<T>(list: T[], seed: number) {
  let s = seed || 1;
  const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  return list
    .map((x) => ({ x, k: rnd() }))
    .sort((a, b) => a.k - b.k)
    .map((v) => v.x);
}

const q = (question: A1Question): Step => ({ type: "q", q: question });

/** A spot-the-mistake question made from a "Why is it wrong?" case of the unit. */
const spot = (m: A1Mistake): Step =>
  q({
    kind: "spot",
    prompt: "Find the mistake and fix it",
    wrong: m.wrong,
    answer: m.right,
    why: m.why,
    whyTr: m.whyTr,
  });

/**
 * Node 1 "Discover" (9 steps): animated teaching, blocks that transform, new words,
 * then build, reply to a real mini-dialogue, spot a mistake and listen.
 */
export function discoverSteps(u: A1Unit): Step[] {
  const Q = u.questions;
  return [
    { type: "visual", visual: u.visuals[0] },
    { type: "visual", visual: u.transform },
    q(Q[0]),
    { type: "vocab", items: u.vocab.slice(0, 3) },
    q(Q[2]),
    q(Q[5]),
    q(u.replies[0]),
    spot(u.mistakes[0]),
    q(Q[7]),
  ];
}

/**
 * Node 2 "Build & Say" (9 steps): natural vs common mistake, new words, fill, build,
 * real-life sentences to hear, another mini-dialogue and more mistakes to fix.
 */
export function practiceSteps(u: A1Unit): Step[] {
  const Q = u.questions;
  const extra = u.visuals.slice(2).map<Step>((visual) => ({ type: "visual", visual }));
  return [
    { type: "visual", visual: u.visuals[1] },
    ...extra,
    spot(u.mistakes[1]),
    { type: "vocab", items: u.vocab.slice(3) },
    q(Q[6]),
    q(Q[8]),
    { type: "examples", items: u.examples },
    q(u.replies[1]),
    ...(extra.length ? [] : [q(Q[9])]),
    spot(u.mistakes[2]),
  ];
}

/** A fresh seed for each mastery attempt. */
export const newSeed = () => Date.now() % 100000;

/** Node 3 "Mastery Check": six mixed questions, nothing is taught. */
export function masterySteps(u: A1Unit, seed: number): Step[] {
  const Q = u.questions;
  const pickOf = <T,>(list: T[], k: number) => shuffled(list, seed + k)[0];
  const extras = shuffled([Q[10], Q[13], Q[1], Q[3], Q[4]], seed + 3).slice(0, 2);
  return shuffled(
    [q(Q[11]), q(Q[12]), q(pickOf(u.replies, 1)), spot(pickOf(u.mistakes, 2)), ...extras.map(q)],
    seed + 7,
  );
}

const BTN =
  "rounded-2xl border-b-4 px-5 py-3 text-sm font-extrabold uppercase tracking-wide transition-transform active:translate-y-1 active:border-b-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:translate-y-0 disabled:active:border-b-4";
export const BTN_GREEN = `${BTN} border-emerald-700 bg-emerald-500 text-white hover:bg-emerald-400`;
const BTN_RED = `${BTN} border-rose-700 bg-rose-500 text-white hover:bg-rose-400`;
const OPTION =
  "rounded-2xl border-2 border-b-4 border-slate-300 bg-white px-4 py-3 text-left font-semibold text-slate-800 transition-transform hover:bg-sky-50 active:translate-y-0.5 active:border-b-2 disabled:cursor-default";

const CHEERS = ["Great job!", "Perfect!", "Nice one!", "You got it!", "Well done!"];

function readXp() {
  try {
    return (JSON.parse(localStorage.getItem("game-state-v1") ?? "{}") as { xp?: number }).xp ?? 0;
  } catch {
    return 0;
  }
}

function QuestionView({
  q: question,
  mastery,
  repeat,
  cheer,
  combo,
  onVerdict,
  onNext,
}: {
  q: A1Question;
  mastery: boolean;
  repeat: boolean;
  cheer: string;
  /** Correct answers in a row, counting this one. */
  combo: number;
  onVerdict: (ok: boolean) => void;
  onNext: () => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [built, setBuilt] = useState<number[]>([]);
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const rightWords = question.kind === "build" || question.kind === "spot" ? question.answer.split(" ") : [];
  const lower = rightWords.map((w) => w.toLowerCase());
  // A spot-the-mistake bank holds the right words plus the wrong ones from the faulty sentence.
  const bank =
    question.kind === "build"
      ? [...rightWords, ...(question.extra ?? [])]
      : question.kind === "spot"
        ? [...rightWords, ...question.wrong.split(" ").filter((w) => !lower.includes(w.toLowerCase()))]
        : [];
  const words = bank.length ? shuffled(bank, question.answer.length * 7 + question.prompt.length) : [];

  function check(given: string) {
    if (verdict !== null) return;
    const accepted = question.kind === "fill" ? [question.answer, ...(question.alts ?? [])] : [question.answer];
    const ok = !!normalize(given) && accepted.some((a) => normalize(a) === normalize(given));
    setVerdict(ok);
    if (ok) playCorrect();
    else playWrong();
    if (ok && (question.kind === "build" || question.kind === "spot")) speakLines([{ who: "A", text: question.answer }], () => {});
    onVerdict(ok);
  }

  const settled = verdict !== null;
  const instruction =
    question.kind === "fill"
      ? "Fill in the blank"
      : question.kind === "build"
        ? "Build the sentence"
        : question.kind === "listen"
          ? "Listen and choose"
          : question.kind === "reply"
            ? "Reply in the conversation"
            : question.kind === "spot"
              ? "Spot the mistake"
              : null;

  return (
    <div className={`space-y-4 ${verdict === false ? "anim-shake" : ""}`}>
      {repeat && (
        <p className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold uppercase text-amber-800">
          🔁 Try again
        </p>
      )}
      {instruction && <p className="text-sm font-extrabold uppercase tracking-wide text-slate-500">{instruction}</p>}
      {(question.kind === "choice" || question.kind === "reply") && (
        <p className="text-xl font-bold text-slate-800">{question.prompt}</p>
      )}

      {question.kind === "reply" && (
        <div className="space-y-2 rounded-2xl bg-slate-50 p-3">
          {question.context.map((l, i) => (
            <div key={i} className={`flex items-center gap-2 ${l.who === "B" ? "flex-row-reverse" : ""}`}>
              <span className="text-2xl" aria-hidden="true">
                {l.who === "A" ? "👩" : "🧑"}
              </span>
              <span className="anim-pop rounded-2xl border-2 border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-800">
                {l.text}
              </span>
              <SpeakButton text={l.text} />
            </div>
          ))}
          <p className="text-center text-sm font-bold text-sky-700">💬 Your reply?</p>
        </div>
      )}

      {question.kind === "spot" && (
        <div className="space-y-2">
          <p className="anim-shake rounded-2xl border-2 border-rose-300 bg-rose-50 px-4 py-3 text-lg font-bold text-rose-700 line-through">
            ✗ {question.wrong}
          </p>
          <p className="text-sm text-slate-500">Build the correct sentence.</p>
        </div>
      )}

      {question.kind === "listen" && (
        <div className="flex items-center gap-3">
          <SpeakButton text={question.say} big />
          <span className="text-sm text-slate-500">Tap to listen again</span>
        </div>
      )}

      {(question.kind === "choice" || question.kind === "listen" || question.kind === "reply") && (
        <div className="grid gap-2">
          {question.options.map((o) => {
            const right = settled && o === question.answer;
            const wrong = settled && picked === o && o !== question.answer;
            return (
              <button
                key={o}
                disabled={settled}
                onClick={() => {
                  setPicked(o);
                  check(o);
                }}
                className={`${OPTION} ${
                  right ? "!border-emerald-500 !bg-emerald-100" : wrong ? "!border-rose-500 !bg-rose-100" : ""
                }`}
              >
                {o}
              </button>
            );
          })}
        </div>
      )}

      {question.kind === "fill" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            check(text);
          }}
          className="space-y-3"
        >
          <p className="text-lg font-semibold text-slate-700">{question.prompt}</p>
          <input
            autoFocus
            disabled={settled}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type your answer"
            className="w-full rounded-2xl border-2 border-b-4 border-slate-300 px-4 py-3 text-lg font-semibold outline-none focus:border-sky-400"
          />
          {!settled && (
            <button disabled={!text.trim()} className={BTN_GREEN}>
              Check
            </button>
          )}
        </form>
      )}

      {(question.kind === "build" || question.kind === "spot") && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            {question.kind === "build" && <SpeakButton text={question.answer} big />}
            <TrHint text={question.kind === "build" ? question.tr : question.whyTr} />
          </div>
          <div
            aria-label="Your sentence"
            className="flex min-h-14 flex-wrap gap-2 rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50 p-2"
          >
            {built.map((wi) => (
              <button
                key={wi}
                disabled={settled}
                onClick={() => setBuilt(built.filter((x) => x !== wi))}
                className="anim-chip rounded-xl border-2 border-b-4 border-sky-500 bg-sky-100 px-3 py-1.5 font-bold text-sky-900"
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
                className="rounded-xl border-2 border-b-4 border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-800 transition-transform active:translate-y-0.5 hover:bg-sky-50 disabled:border-dashed disabled:bg-slate-100 disabled:text-transparent"
              >
                {w}
              </button>
            ))}
          </div>
          {!settled && (
            <button
              disabled={!built.length}
              onClick={() => check(built.map((i) => words[i]).join(" "))}
              className={BTN_GREEN}
            >
              Check
            </button>
          )}
        </div>
      )}

      {settled && (
        <div
          role="status"
          className={`anim-drawer -mx-5 -mb-5 space-y-2 rounded-b-2xl border-t-4 px-5 py-4 ${
            verdict ? "border-emerald-300 bg-emerald-100 text-emerald-900" : "border-rose-300 bg-rose-100 text-rose-900"
          } ${verdict && combo >= 3 ? "anim-combo" : ""}`}
        >
          <p className="text-lg font-extrabold">
            {verdict ? `✓ ${cheer}` : "✗ Almost!"}
            {verdict && combo >= 2 && (
              <span className="ml-2 rounded-full bg-orange-100 px-2 py-0.5 text-sm text-orange-700">
                <span className="anim-flame">🔥</span> Combo ×{combo}
              </span>
            )}
          </p>
          {!verdict && (
            <p className="text-sm">
              Correct answer: <b>{question.answer}</b>
            </p>
          )}
          {!verdict && !mastery && <p className="text-sm">{question.why}</p>}
          {!verdict && !mastery && (
            <p className="text-xs">You will see this question again at the end.</p>
          )}
          {!verdict && !mastery && <TrHint text={question.whyTr} label="TR İpucu" />}
          <div>
            <button autoFocus onClick={onNext} className={verdict ? BTN_GREEN : BTN_RED}>
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Confetti() {
  const colors = ["#58cc02", "#1cb0f6", "#ff9600", "#ff4b4b", "#ce82ff", "#ffc800"];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 64 }, (_, i) => (
        <span
          key={i}
          className="confetti"
          style={{
            left: `${(i * 37) % 100}%`,
            background: colors[i % colors.length],
            animationDelay: `${((i * 53) % 18) / 10}s`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Plays a list of steps. In learn mode a wrong answer is explained and put back at
 * the end as a "Try again" question; the lesson only ends when every repeat is right.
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
  const [sound, setSound] = useState(() => soundEnabled());
  const [startXp] = useState(() => readXp());
  const [mood, setMood] = useState<{ state: MascotState; say: string } | null>(null);
  const [cheerAt, setCheerAt] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  // Stops any spoken example when the lesson closes.
  useEffect(() => () => stopSpeech(), []);

  const step = steps[at];
  // Questions that will come back at the end of this lesson.
  const queued = steps.slice(at + 1).filter((x) => x.type === "q" && x.repeat).length;

  function finish(sc: { correct: number; total: number }) {
    const passed = mastery ? sc.correct >= MASTERY_PASS : true;
    const r: LessonResult = { ...sc, passed, xp: Math.max(0, readXp() - startXp), best: bestStreak };
    if (passed) playWin();
    setResult(r);
    onComplete(r);
  }

  function advance(next: Step[], sc = score) {
    if (at + 1 >= next.length) {
      finish(sc);
    } else {
      stopSpeech();
      setSteps(next);
      setAt(at + 1);
      setMood(null);
    }
  }

  function verdict(ok: boolean) {
    if (step.type !== "q") return;
    const sc = { ...score };
    let next = steps;
    if (!step.repeat) {
      sc.total++;
      if (ok) sc.correct++;
    }
    if (ok) {
      // A repeat answered right earns participation XP, a first try earns combo XP.
      if (step.repeat) gameActions.assisted();
      else gameActions.correct();
      setCheerAt(cheerAt + 1);
      const run = streak + 1;
      setStreak(run);
      setBestStreak(Math.max(bestStreak, run));
      setMood({ state: "happy", say: run >= 3 ? `Combo ×${run}! You're on fire!` : CHEERS[cheerAt % CHEERS.length] });
    } else {
      gameActions.wrong();
      setStreak(0);
      if (!mastery) next = [...steps, { type: "q", q: step.q, repeat: true }];
      setMood({ state: "oops", say: mastery ? "Almost! Keep going." : `Almost! ${step.q.why}` });
    }
    setScore(sc);
    setSteps(next);
  }

  const shell =
    "anim-scene relative mx-auto max-w-2xl space-y-4 overflow-clip rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-lg";

  if (result) {
    const accuracy = result.total ? Math.round((result.correct / result.total) * 100) : 100;
    return (
      <div className={shell}>
        {result.passed && <Confetti />}
        <div className="relative flex flex-col items-center gap-3 py-2 text-center">
          {result.passed && (
            <span aria-hidden="true" className="anim-sun pointer-events-none absolute top-0 -z-0 text-[9rem] leading-none opacity-20">
              ☀️
            </span>
          )}
          <div className="relative z-10">
            <CoachMascot state={result.passed ? "celebrating" : "oops"} size={150} />
          </div>
          <h2 className="relative z-10 text-3xl font-extrabold text-slate-800">
            {mastery ? (result.passed ? "Unit complete!" : "Almost there!") : "Lesson complete!"}
          </h2>
          <p className="relative z-10 text-slate-600">
            {mastery && !result.passed
              ? `You need ${MASTERY_PASS} out of ${MASTERY_SIZE}. You got ${result.correct}. Try again!`
              : mastery
                ? "The next unit is open!"
                : "Every question is done. Nice work!"}
          </p>
          <ul className="relative z-10 grid w-full max-w-sm grid-cols-3 gap-2">
            {[
              { icon: "⭐", label: "XP", value: `+${result.xp}`, tone: "bg-amber-100 text-amber-700" },
              { icon: "🎯", label: "Accuracy", value: `${accuracy}%`, tone: "bg-emerald-100 text-emerald-700" },
              { icon: "🔥", label: "Best combo", value: `×${result.best}`, tone: "bg-orange-100 text-orange-700" },
            ].map((x, i) => (
              <li
                key={x.label}
                style={{ ["--d" as string]: i }}
                className={`anim-stat rounded-2xl border-b-4 border-black/10 px-2 py-3 ${x.tone}`}
              >
                <p className="text-xl">{x.icon}</p>
                <p className="anim-xp text-xl font-extrabold">{x.value}</p>
                <p className="text-[11px] font-bold uppercase">{x.label}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="text-center">
          <button onClick={onExit} className={BTN_GREEN}>
            Continue
          </button>
        </div>
      </div>
    );
  }

  const teaching = step.type !== "q";
  const base: { state: MascotState; say: string } = teaching
    ? {
        state: "teaching",
        say:
          step.type === "visual"
            ? "Watch the words move!"
            : step.type === "vocab"
              ? "New words! Tap to listen."
              : step.type === "examples"
                ? "Listen and say it out loud."
                : "Careful! Many learners say this.",
      }
    : {
        state: "idle",
        say: step.repeat
          ? "Let's try this one again!"
          : step.q.kind === "build"
            ? "Tap the words in order."
            : step.q.kind === "listen"
              ? "Listen carefully."
              : "Your turn!",
      };
  const shown = step.type === "q" && mood ? mood : base;
  const answered = step.type === "q" && mood !== null;

  return (
    <div className={shell}>
      <div className="flex items-center gap-3">
        <button
          aria-label="Exit lesson"
          onClick={() => {
            stopSpeech();
            onExit();
          }}
          className="text-xl font-bold text-slate-400 hover:text-slate-600"
        >
          ✕
        </button>
        <div
          role="progressbar"
          aria-label={title}
          aria-valuemin={0}
          aria-valuemax={steps.length}
          aria-valuenow={at}
          className="h-4 flex-1 overflow-hidden rounded-full bg-slate-200"
        >
          <div
            className="bar-shine h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.max(6, (at / steps.length) * 100)}%` }}
          />
        </div>
        {streak >= 2 && (
          <span className="rounded-full bg-orange-100 px-2 py-1 text-sm font-extrabold text-orange-700">
            <span className="anim-flame">🔥</span> ×{streak}
          </span>
        )}
        {queued > 0 && (
          <span
            key={queued}
            title="Questions you will see again"
            className="anim-queue rounded-full bg-amber-100 px-2 py-1 text-sm font-extrabold text-amber-800"
          >
            🔁 {queued}
          </span>
        )}
        <button
          aria-label={sound ? "Sound on" : "Sound off"}
          aria-pressed={sound}
          onClick={() => {
            setSoundEnabled(!sound);
            setSound(!sound);
          }}
          className="rounded-xl border-b-4 border-slate-300 bg-slate-100 px-2 py-1 text-lg active:translate-y-0.5 active:border-b-0"
        >
          {sound ? "🔊" : "🔇"}
        </button>
      </div>
      <p className="text-xs font-extrabold uppercase tracking-wide text-slate-400">
        {title}
        {mastery && ` · ${MASTERY_PASS}/${MASTERY_SIZE} to pass`}
      </p>

      <div className="flex items-center gap-3">
        <CoachMascot state={shown.state} size={84} />
        <p
          key={`${at}-${shown.state}`}
          aria-live="polite"
          className="anim-pop relative rounded-2xl border-2 border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 before:absolute before:-left-2 before:top-1/2 before:h-3 before:w-3 before:-translate-y-1/2 before:rotate-45 before:border-b-2 before:border-l-2 before:border-slate-200 before:bg-white"
        >
          {shown.say}
        </p>
      </div>

      <div key={`${at}-${step.type}`} className="anim-step space-y-4">
        {step.type === "visual" && <VisualTeach visual={step.visual} />}

        {step.type === "vocab" && (
          <div className="space-y-3">
            <p className="text-sm font-extrabold uppercase tracking-wide text-sky-700">New words</p>
            <ul className="grid gap-3">
              {step.items.map((it, i) => (
                <li
                  key={it.word}
                  style={{ ["--d" as string]: i }}
                  className="anim-row space-y-2 rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl" aria-hidden="true">
                      {it.icon}
                    </span>
                    <div className="flex-1">
                      <p className="text-lg font-extrabold text-slate-800">{it.word}</p>
                      <span className="mr-2 rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-violet-700">
                        {it.kind}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500">{it.tr}</span>
                    </div>
                    <SpeakButton text={it.word} />
                  </div>
                  <ul className="space-y-1">
                    {it.examples.map((ex) => (
                      <li key={ex}>
                        <button
                          type="button"
                          onClick={() => speakLines([{ who: "A", text: ex }], () => {})}
                          className="w-full rounded-xl bg-sky-50 px-3 py-1.5 text-left text-sm font-semibold text-sky-900 hover:bg-sky-100"
                        >
                          🔊 {ex}
                        </button>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        )}

        {step.type === "examples" && (
          <div className="space-y-3">
            <p className="text-sm font-extrabold uppercase tracking-wide text-sky-700">Listen and repeat</p>
            <ul className="space-y-2">
              {step.items.map((x, i) => (
                <li
                  key={x.en}
                  style={{ ["--d" as string]: i }}
                  className="anim-row flex items-center justify-between gap-2 rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-3"
                >
                  <span className="font-bold text-slate-800">{x.en}</span>
                  <SpeakButton text={x.en} />
                </li>
              ))}
            </ul>
            <TrHint text={step.items.map((x) => x.tr).join(" · ")} />
          </div>
        )}

        {step.type === "mistake" && (
          <div className="space-y-2 rounded-2xl border-2 border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-extrabold uppercase tracking-wide text-amber-800">Why is it wrong?</p>
            <p className="anim-shake text-lg font-bold text-rose-700 line-through">✗ {step.item.wrong}</p>
            <p className="flex items-center gap-2 text-lg font-bold text-emerald-800">
              ✓ {step.item.right} <SpeakButton text={step.item.right} />
            </p>
            <p className="text-sm font-semibold text-slate-700">{step.item.why}</p>
            <TrHint text={step.item.whyTr} />
          </div>
        )}

        {step.type === "q" && (
          <QuestionView
            key={at}
            q={step.q}
            mastery={mastery}
            repeat={!!step.repeat}
            cheer={mood?.say ?? "Great job!"}
            combo={streak}
            onVerdict={verdict}
            onNext={() => advance(steps)}
          />
        )}

        {teaching && (
          <button onClick={() => advance(steps)} className={BTN_GREEN}>
            {at + 1 >= steps.length ? "Finish" : "Continue"}
          </button>
        )}
      </div>
      {answered && <span className="sr-only">Answer checked</span>}
    </div>
  );
}
