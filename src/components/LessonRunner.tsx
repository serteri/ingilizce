"use client";

import { useEffect, useState } from "react";
import { mistakesOf, type A1Example, type A1Mistake, type A1Question, type A1Unit, type Concept, type MicroRule, type MiniDialogue, type VocabItem } from "@/data/a1GrammarUnits";
import { takeUnseen } from "@/lib/seenStore";
import { normalize } from "@/lib/answers";
import { gameActions } from "@/lib/gameStore";
import { setSoundEnabled, soundEnabled, playCorrect, playWin, playWrong } from "@/lib/soundFx";
import { speakLines, stopSpeech, useActivity } from "@/lib/speech";
import CoachMascot, { type MascotState } from "./CoachMascot";
import SpeakButton from "./SpeakButton";
import TrHint from "./TrHint";
import ConceptCard from "./ConceptCard";
import { PronounceStep, WordCard } from "./TeachSteps";
import { InterleavedDialogue, RemedialCard, TeachProgressive } from "./SpiralSteps";
import { fetchRemedial, markSeen, reportWeak } from "@/lib/curriculumClient";
import { fromSentence } from "./spiralBuilder";

/**
 * Every node runs in this order: teach_concept → teach_word → pronounce → q (practice).
 * Practice only asks what was just taught; the mastery node (all "q") re-checks it.
 */
export type Step =
  | { type: "teach_concept"; concept: Concept; poolKey: string }
  /** One micro-rule in four click-by-click parts (spiral units). */
  | { type: "teach_progressive"; rule: MicroRule }
  /** A short dialogue with audio that pauses to ask for the right reply. */
  | { type: "interleaved_dialogue"; dialogue: MiniDialogue }
  | {
      type: "teach_word";
      /** Database id of this word, when known; the word is marked as seen. */
      vid?: number;
      item: VocabItem;
      /** Bonus words come from the unit's wider pool and can be swapped for new ones. */
      swap?: { key: string; pool: VocabItem[] };
    }
  | { type: "pronounce"; text: string; ipa?: string; more?: A1Example[] }
  /** `sid` is the database id of the sentence behind the question; solving it marks it as seen. */
  | { type: "q"; q: A1Question; repeat?: boolean; sid?: number; tag?: string }
  /** Re-teach card for a missed focus tag, followed by 2 fresh questions of that tag. */
  | { type: "remedial"; tag: string };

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

const conceptStep = (c: Concept, poolKey: string): Step => ({ type: "teach_concept", concept: c, poolKey });
const word = (item: VocabItem): Step => ({ type: "teach_word", item });
const say = (text: string, ipa?: string, more?: A1Example[]): Step => ({ type: "pronounce", text, ipa, more });

/** Two bonus words per node from the wider pool (6-11), new ones on every visit. */
function bonusWords(u: A1Unit, node: 1 | 2): Step[] {
  const pool = u.vocab.slice(6);
  const key = `${u.id}:words`;
  return takeUnseen(key, pool.map((x) => x.word), 2).map((w) => ({
    type: "teach_word" as const,
    item: pool.find((x) => x.word === w)!,
    swap: { key: `${key}:${node}`, pool },
  }));
}

/**
 * Node 1 "Discover": the rule card, animated blocks, a typical mistake and six example
 * sentences; three fixed words plus two bonus words; sentences to say. Then six questions.
 */
export function discoverSteps(u: A1Unit): Step[] {
  const Q = u.questions;
  const m = mistakesOf(u);
  const c = u.concepts[0];
  return [
    conceptStep(c, `${u.id}:c0`),
    ...u.vocab.slice(0, 3).map(word),
    ...bonusWords(u, 1),
    say(u.vocab[0].word, u.vocab[0].ipa),
    say(c.pool[0].en, undefined, c.pool.slice(1, 3)),
    q(Q[0]),
    q(Q[2]),
    q(Q[5]),
    q(u.replies[0]),
    spot(m[0]),
    q(Q[7]),
  ];
}

/**
 * Node 2 "Build & Say": the second idea with its mistakes, three more fixed words plus
 * two bonus words, sentences to say. Then practice with fill, build, a dialogue and repairs.
 */
export function practiceSteps(u: A1Unit): Step[] {
  const Q = u.questions;
  const m = mistakesOf(u);
  const c = u.concepts[1];
  return [
    conceptStep(c, `${u.id}:c1`),
    ...u.vocab.slice(3, 6).map(word),
    ...bonusWords(u, 2),
    say(u.vocab[3].word, u.vocab[3].ipa),
    say(c.pool[0].en, undefined, c.pool.slice(1, 3)),
    q(Q[6]),
    q(Q[8]),
    spot(m[1]),
    q(u.replies[1]),
    q(Q[9]),
    spot(m[2]),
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
    [q(Q[11]), q(Q[12]), q(pickOf(u.replies, 1)), spot(pickOf(mistakesOf(u), 2)), ...extras.map(q)],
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
          className={`anim-drawer relative -mx-5 -mb-5 space-y-2 rounded-b-2xl border-t-4 px-5 py-4 ${
            verdict ? "border-emerald-300 bg-emerald-100 text-emerald-900" : "border-rose-300 bg-rose-100 text-rose-900"
          } ${verdict && combo >= 3 ? "anim-combo" : ""}`}
        >
          {verdict && combo >= 3 && <Confetti count={26} />}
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

function Confetti({ count = 64 }: { count?: number }) {
  const colors = ["#58cc02", "#1cb0f6", "#ff9600", "#ff4b4b", "#ce82ff", "#ffc800"];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }, (_, i) => (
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
  passMark = MASTERY_PASS,
  retry = false,
  unit,
  onComplete,
  onExit,
}: {
  title: string;
  steps: Step[];
  mastery?: boolean;
  /** Correct answers needed in a mastery node (80% of the questions in spiral units). */
  passMark?: number;
  /** Mastery only: a wrong answer comes back at the end (it does not change the score). */
  retry?: boolean;
  /** Spiral units: enables the targeted remedial loop (weak spot, re-teach card, 2 fresh questions). */
  unit?: { slug: string; level: string; order: number; rules: MicroRule[]; /** Regex of sentences this node must not use (not taught yet). */ reject?: string };
  /** Called once, when the learner finishes the last step. */
  onComplete: (result: LessonResult) => void;
  onExit: () => void;
}) {
  const [steps, setSteps] = useState(initial);
  const [fetching, setFetching] = useState(false);
  const [size] = useState(() => initial.filter((x) => x.type === "q").length);
  const [at, setAt] = useState(0);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [result, setResult] = useState<LessonResult | null>(null);
  const [sound, setSound] = useState(() => soundEnabled());
  const [startXp] = useState(() => readXp());
  const [mood, setMood] = useState<{ state: MascotState; say: string } | null>(null);
  const [cheerAt, setCheerAt] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const activity = useActivity();

  // Stops any spoken example when the lesson closes.
  useEffect(() => () => stopSpeech(), []);

  const step = steps[at];
  // Questions that will come back at the end of this lesson.
  const queued = steps.slice(at + 1).filter((x) => x.type === "q" && x.repeat).length;

  function finish(sc: { correct: number; total: number }) {
    const passed = mastery ? sc.correct >= passMark : true;
    const r: LessonResult = { ...sc, passed, xp: Math.max(0, readXp() - startXp), best: bestStreak };
    if (passed) playWin();
    setResult(r);
    onComplete(r);
  }

  function advance(next: Step[], sc = score) {
    if (step.type === "teach_word" && step.vid) void markSeen([{ type: "vocab", id: step.vid }]);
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
      if (step.sid) void markSeen([{ type: "sentence", id: step.sid, mastered: !step.repeat }]);
      setCheerAt(cheerAt + 1);
      const run = streak + 1;
      setStreak(run);
      setBestStreak(Math.max(bestStreak, run));
      setMood({ state: "happy", say: run >= 3 ? `Combo ×${run}! You're on fire!` : CHEERS[cheerAt % CHEERS.length] });
    } else {
      gameActions.wrong();
      setStreak(0);
      if (!mastery || retry) next = [...steps, { type: "q", q: step.q, repeat: true, sid: step.sid, tag: step.tag }];
      if (unit && step.tag) {
        reportWeak(unit.slug, step.tag);
        // The lesson does not move on: a re-teach card and 2 fresh questions come next.
        if (!step.repeat) next = [...next.slice(0, at + 1), { type: "remedial", tag: step.tag }, ...next.slice(at + 1)];
      }
      setMood({ state: "oops", say: mastery ? "Almost! Keep going." : `Almost! ${step.q.why}` });
    }
    setScore(sc);
    setSteps(next);
  }

  async function loadRemedial(tag: string) {
    if (!unit) return advance(steps);
    setFetching(true);
    let fresh: Step[] = [];
    try {
      const used = steps.flatMap((x) => (x.type === "q" && x.sid ? [x.sid] : []));
      const list = await fetchRemedial(unit.level, unit.slug, tag, used, 2, unit.reject);
      fresh = list.map((x, i) => fromSentence(x, i, list, true)).filter((x): x is Step => !!x);
    } catch {
      /* no database: carry on without the extra questions */
    }
    setFetching(false);
    if (!fresh.length) return advance(steps);
    stopSpeech();
    setSteps([...steps.slice(0, at), ...fresh, ...steps.slice(at + 1)]);
    setMood(null);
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
              ? `You need ${passMark} out of ${size}. You got ${result.correct}. Try again!`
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

  const teaching = step.type !== "q" && step.type !== "remedial";
  const base: { state: MascotState; say: string } =
    step.type === "teach_concept"
      ? { state: "teaching", say: "Watch the blocks move!" }
      : step.type === "remedial"
        ? { state: "teaching", say: "Let's fix that with a quick re-teach." }
      : step.type === "teach_progressive"
        ? { state: "teaching", say: "One small rule, one card at a time." }
        : step.type === "interleaved_dialogue"
          ? { state: "teaching", say: "Listen to the dialogue. Pick the right reply!" }
          : step.type === "teach_word"
        ? { state: "teaching", say: "New word! Listen, then tap the examples." }
        : step.type === "pronounce"
          ? { state: "teaching", say: "Listen first. Then say it!" }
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
  const shownMood = step.type === "q" && mood ? mood : base;
  // Sound activity wins: the owl listens to you and talks along with the audio.
  const shown: { state: MascotState; say: string } = activity.listening
    ? { state: "listening", say: "I'm listening…" }
    : activity.speaking
      ? { state: "speaking", say: shownMood.say }
      : shownMood;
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
      <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-slate-400">
        <span
          key={teaching ? "learn" : "practice"}
          className={`anim-pop rounded-full px-2 py-0.5 ${teaching ? "bg-violet-100 text-violet-700" : "bg-emerald-100 text-emerald-700"}`}
        >
          {mastery ? "✅ Check" : teaching ? "📘 Learn" : "✏️ Practice"}
        </span>
        {title}
        {mastery && ` · ${passMark}/${size} to pass`}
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

      <div key={`${at}-${step.type}`} className="step-enter space-y-4">
        {step.type === "teach_concept" && <ConceptCard key={at} concept={step.concept} poolKey={step.poolKey} />}
        {step.type === "teach_progressive" && (
          <TeachProgressive key={at} rule={step.rule} onContinue={() => advance(steps)} ctx={unit ? { level: unit.level, unit: unit.order } : undefined} />
        )}
        {step.type === "remedial" && unit && (
          <RemedialCard key={at} rules={unit.rules} tag={step.tag} busy={fetching} recap={mastery} onContinue={() => void loadRemedial(step.tag)} />
        )}
        {step.type === "interleaved_dialogue" && (
          <InterleavedDialogue key={at} dialogue={step.dialogue} onContinue={() => advance(steps)} />
        )}
        {step.type === "teach_word" && (
          <WordCard
            key={`${at}-${step.item.word}`}
            item={step.item}
            bonus={!!step.swap}
            onSwap={
              step.swap
                ? () => {
                    const { key, pool } = step.swap!;
                    const shown = steps.filter((x) => x.type === "teach_word").map((x) => (x as { item: VocabItem }).item.word);
                    const [w] = takeUnseen(key, pool.map((x) => x.word), 1, shown);
                    const next = pool.find((x) => x.word === w);
                    if (!next) return;
                    setSteps(steps.map((x, i) => (i === at ? { ...step, item: next } : x)));
                  }
                : undefined
            }
          />
        )}
        {step.type === "pronounce" && (
          <PronounceStep
            key={at}
            text={step.text}
            ipa={step.ipa}
            more={step.more}
            last={at + 1 >= steps.length}
            onContinue={() => advance(steps)}
          />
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

        {teaching && step.type !== "pronounce" && step.type !== "teach_progressive" && step.type !== "interleaved_dialogue" && (
          <button onClick={() => advance(steps)} className={BTN_GREEN}>
            {at + 1 >= steps.length ? "Finish" : "Continue"}
          </button>
        )}
      </div>
      {answered && <span className="sr-only">Answer checked</span>}
    </div>
  );
}
