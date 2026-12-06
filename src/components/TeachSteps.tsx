"use client";

import { useEffect, useRef, useState } from "react";
import type { A1Example, VocabItem } from "@/data/a1GrammarUnits";
import { setListening, speakLines, stopSpeech, useActivity } from "@/lib/speech";
import { playCorrect } from "@/lib/soundFx";
import { SoundWave } from "./anim/Effects";
import SpeakButton, { SpeedButtons } from "./SpeakButton";
import TrHint from "./TrHint";

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Shows a sentence with the taught word marked (also matches -s / -ing forms). */
export function Highlight({ text, target }: { text: string; target: string }) {
  const base = target.replace(/[…?!.]+$/g, "").trim();
  const m = new RegExp(`(${escape(base)}\\w*)`, "i").exec(text);
  if (!m) return <>{text}</>;
  return (
    <>
      {text.slice(0, m.index)}
      <mark className="rounded bg-amber-200 px-1 font-extrabold text-amber-900">{m[1]}</mark>
      {text.slice(m.index + m[1].length)}
    </>
  );
}

/**
 * teach_word: word, IPA, a three-word Turkish label and 2–3 natural sentences.
 * The card opens by itself after a moment; tapping it opens or closes it.
 */
export function WordCard({ item, bonus = false, onSwap }: { item: VocabItem; bonus?: boolean; onSwap?: () => void }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setOpen(true), 650);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-extrabold uppercase tracking-wide text-sky-700">{bonus ? "New word · bonus" : "New word"}</p>
        {onSwap && (
          <button
            type="button"
            onClick={onSwap}
            className="rounded-full border-b-4 border-amber-600 bg-amber-400 px-3 py-1 text-xs font-extrabold text-white active:translate-y-0.5 active:border-b-0"
          >
            🔄 Yeni Kelime Seti
          </button>
        )}
      </div>
      <div className="rounded-3xl border-2 border-b-4 border-violet-200 bg-white p-4">
        <button
          type="button"
          aria-expanded={open}
          aria-label={`Word card: ${item.word}`}
          onClick={() => setOpen(!open)}
          className="flex w-full items-center gap-4 text-left"
        >
          <span className={`text-5xl transition-transform duration-300 ${open ? "scale-110 -rotate-6" : ""}`} aria-hidden="true">
            {item.icon}
          </span>
          <span className="flex-1">
            <span className="block text-3xl font-extrabold text-slate-800">{item.word}</span>
            {item.ipa && <span className="block font-mono text-base font-semibold text-violet-700">{item.ipa}</span>}
            <span className="mt-1 inline-block rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-violet-700">
              {item.kind}
            </span>
          </span>
          <span aria-hidden="true" className={`text-xl text-slate-400 transition-transform duration-300 ${open ? "rotate-180" : ""}`}>
            ▾
          </span>
        </button>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <SpeedButtons text={item.word} />
        </div>
        <div className="reveal" data-open={open}>
          <div className="space-y-2 pt-3">
            <p className="reveal-item rounded-xl bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-900" style={{ ["--d" as string]: 0 }}>
              🇹🇷 {item.tr}
            </p>
            <ul className="space-y-2">
              {item.examples.map((ex, i) => (
                <li key={ex.en} className="reveal-item flex flex-wrap items-center gap-2" style={{ ["--d" as string]: i + 1 }}>
                  <button
                    type="button"
                    aria-label={`Listen: ${ex.en}`}
                    onClick={() => speakLines([{ who: "A", text: ex.en }], () => {}, undefined, 1)}
                    className="flex-1 rounded-xl bg-sky-50 px-3 py-2 text-left font-semibold text-sky-950 hover:bg-sky-100 active:translate-y-0.5"
                  >
                    🔊 <Highlight text={ex.en} target={item.word} />
                  </button>
                  {ex.tr && <TrHint text={ex.tr} />}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

// ───────── Speech recognition (optional; every device keeps a manual way forward) ─────────

type Alt = { transcript: string };
type RecEvent = { results: ArrayLike<ArrayLike<Alt> & { isFinal?: boolean }> };
type Recognizer = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: RecEvent) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
function recognizerCtor(): (new () => Recognizer) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognizer; webkitSpeechRecognition?: new () => Recognizer };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

/** Every target word was heard (sentences may miss one word). */
export function heardTarget(target: string, heard: string) {
  const want = words(target);
  const got = new Set(words(heard));
  const hit = want.filter((w) => got.has(w)).length;
  return want.length <= 2 ? hit === want.length : hit / want.length >= 0.75;
}

const SMALL = new Set("a an the i you he she it we they am is are to of in on at for and or my your his her our their do does not".split(" "));

/** Content words carry the beat in English, so they are marked as stressed. */
function StressLine({ text, ipa }: { text: string; ipa?: string }) {
  if (ipa) {
    const parts = ipa.replace(/^\/|\/$/g, "").split(/(ˈ[^ˈˌ\s]+)/);
    return (
      <p className="font-mono text-lg font-semibold text-slate-500" aria-label="Pronunciation">
        /
        {parts.map((p, i) =>
          p.startsWith("ˈ") ? (
            <b key={i} className="rounded bg-violet-100 px-0.5 text-violet-700 underline decoration-2">
              {p}
            </b>
          ) : (
            <span key={i}>{p}</span>
          ),
        )}
        /
      </p>
    );
  }
  return (
    <p className="text-sm font-semibold text-slate-500" aria-label="Stress">
      Stress: {text.split(" ").map((w, i) => (
        <span key={i} className={SMALL.has(w.toLowerCase().replace(/[^a-z']/g, "")) ? "" : "font-extrabold text-violet-700 underline decoration-2"}>
          {w}{" "}
        </span>
      ))}
    </p>
  );
}

type Heard = "idle" | "listening" | "ok" | "miss" | "denied" | "unsupported";

/**
 * pronounce: listen (normal / slow), then say it. Recognition is a bonus: the manual
 * "Dinledim, tekrar ettim" button is always there so nobody gets stuck.
 */
export function PronounceStep({
  text,
  ipa,
  more,
  onContinue,
  last,
}: {
  text: string;
  ipa?: string;
  more?: A1Example[];
  onContinue: () => void;
  last: boolean;
}) {
  const [state, setState] = useState<Heard>("idle");
  const [heard, setHeard] = useState("");
  const rec = useRef<Recognizer | null>(null);
  const { listening } = useActivity();

  useEffect(
    () => () => {
      rec.current?.stop();
      setListening(false);
    },
    [],
  );

  function start() {
    const Ctor = recognizerCtor();
    if (!Ctor) {
      setState("unsupported");
      return;
    }
    stopSpeech();
    try {
      const r = new Ctor();
      rec.current = r;
      r.lang = "en-US";
      r.interimResults = true;
      r.maxAlternatives = 3;
      let said = "";
      r.onresult = (e) => {
        const alts: string[] = [];
        for (let i = 0; i < e.results.length; i++) for (let j = 0; j < e.results[i].length; j++) alts.push(e.results[i][j].transcript);
        said = alts.join(" ");
        setHeard(said);
        if (heardTarget(text, said)) {
          setState("ok");
          playCorrect();
          r.stop();
        }
      };
      r.onerror = (e) => {
        setListening(false);
        setState(e.error === "not-allowed" || e.error === "service-not-allowed" ? "denied" : "miss");
      };
      r.onend = () => {
        if (rec.current === r) rec.current = null;
        setListening(false);
        setState((s) => (s === "listening" ? "miss" : s));
      };
      setHeard("");
      setState("listening");
      setListening(true);
      r.start();
      // Never hang on "listening": some devices never fire an end event.
      setTimeout(() => {
        if (rec.current !== r) return;
        r.stop();
        setListening(false);
        setState((x) => (x === "listening" ? "miss" : x));
      }, 9000);
    } catch {
      setListening(false);
      setState("unsupported");
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm font-extrabold uppercase tracking-wide text-violet-700">Say it out loud</p>
      <div className="space-y-2 rounded-3xl border-2 border-b-4 border-violet-200 bg-violet-50 p-4 text-center">
        <p className="text-3xl font-extrabold text-slate-800 sm:text-4xl">{text}</p>
        <div className="flex justify-center">
          <StressLine text={text} ipa={ipa} />
        </div>
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          <SpeedButtons text={text} big />
        </div>
      </div>

      {more && more.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-extrabold uppercase text-slate-500">Listen to these too</p>
          <ul className="space-y-2">
            {more.map((x, i) => (
              <li key={x.en} style={{ ["--d" as string]: i }} className="anim-row flex flex-wrap items-center gap-2 rounded-2xl border-2 border-slate-200 bg-white p-2">
                <span className="flex-1 font-semibold text-slate-800">{x.en}</span>
                <SpeakButton text={x.en} rate={1} />
                <SpeakButton text={x.en} rate={0.75} tone="amber" />
                <TrHint text={x.tr} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={start}
          disabled={state === "listening"}
          className={`inline-flex items-center gap-2 rounded-2xl border-b-4 border-violet-700 bg-violet-500 px-5 py-3 text-sm font-extrabold uppercase tracking-wide text-white active:translate-y-1 active:border-b-0 disabled:opacity-90 ${
            state === "listening" ? "anim-listen-ring" : ""
          }`}
        >
          {state === "listening" || listening ? <SoundWave className="text-white" /> : <span aria-hidden="true">🎙️</span>}
          {state === "listening" ? "Listening…" : "Söyle ve Kontrol Et"}
        </button>
        <div aria-live="polite" className="min-h-6 text-center text-sm font-bold">
          {state === "ok" && <span className="anim-pop text-emerald-700">✓ I heard you: “{heard}”</span>}
          {state === "miss" && (
            <span className="anim-shake text-rose-700">
              {heard ? `I heard “${heard}”. ` : "I could not hear you. "}Try again, or continue below.
            </span>
          )}
          {state === "denied" && <span className="text-amber-700">Mikrofon izni yok. Aşağıdaki butonla devam edebilirsin.</span>}
          {state === "unsupported" && <span className="text-amber-700">Bu cihaz konuşma tanımayı desteklemiyor. Aşağıdaki butonla devam et.</span>}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={onContinue}
          className="rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-5 py-3 text-sm font-extrabold uppercase tracking-wide text-white hover:bg-emerald-400 active:translate-y-1 active:border-b-0"
        >
          {state === "ok" ? (last ? "Finish" : "Devam Et") : last ? "Dinledim, tekrar ettim → Bitir" : "Dinledim, tekrar ettim → Devam Et"}
        </button>
      </div>
    </div>
  );
}
