"use client";

import { useMemo, useRef, useState } from "react";
import { SoundWave, Sparks } from "@/components/anim/Effects";
import GuideWords from "@/components/GuideWords";
import WordDialogues from "@/components/WordDialogues";
import type { Difficulty } from "@/data/lessons";
import type { Level } from "@/data/levels";
import { levelWords } from "@/data/vocabulary";
import { sentencesFor, type CardWord } from "@/data/wordExtras";
import { moreWords } from "@/lib/moreWords";
import { DAILY_WORDS, openCount, useVocabState, vocabActions } from "@/lib/vocabStore";

const DIFF_STYLE: Record<Difficulty, { label: string; cls: string }> = {
  easy: { label: "Kolay", cls: "bg-emerald-50 text-emerald-700" },
  medium: { label: "Orta", cls: "bg-amber-50 text-amber-700" },
  hard: { label: "Zor", cls: "bg-rose-50 text-rose-700" },
};

function speak(
  text: string,
  onUnsupported: (msg: string) => void,
  onEnd: () => void,
): SpeechSynthesisUtterance | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onUnsupported("Bu tarayıcı sesli okumayı desteklemiyor.");
    return null;
  }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.9;
    u.onend = onEnd;
    u.onerror = onEnd;
    window.speechSynthesis.speak(u);
    return u;
  } catch {
    onUnsupported("Sesli okuma başlatılamadı.");
    return null;
  }
}

export default function VocabSection({ level }: { level: Level }) {
  const vocab = useVocabState();
  const [info, setInfo] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [cheered, setCheered] = useState<string | null>(null);
  const cheerTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Only the latest utterance may switch the wave off.
  const turn = useRef(0);
  // Holds the utterance so the browser does not drop its end event.
  const current = useRef<SpeechSynthesisUtterance | null>(null);

  function play(key: string, text: string) {
    const mine = ++turn.current;
    current.current = speak(text, setInfo, () => {
      if (turn.current === mine) setSpeaking(null);
    });
    setSpeaking(current.current ? key : null);
  }

  const core = useMemo(() => levelWords(level), [level]);
  const all: CardWord[] = [...core, ...(vocab.extra[level] ?? [])];
  const words = all.slice(0, openCount(vocab, level));
  const locked = all.length - words.length;
  const learnedCount = words.filter((w) => vocab.learned.includes(w.word)).length;
  // The set opened last.
  const newest = words.slice(
    Math.floor((words.length - 1) / DAILY_WORDS) * DAILY_WORDS,
  );
  const [busy, setBusy] = useState(false);

  async function openMore() {
    if (busy) return;
    setInfo(null);
    if (locked >= DAILY_WORDS) {
      vocabActions.unlockMore(level, words.length);
      return;
    }
    // Not enough locked cards left: top the pool up first.
    setBusy(true);
    const need = DAILY_WORDS - locked;
    const { added, note } = await moreWords(level, all.map((w) => w.word), need);
    vocabActions.unlockMore(level, words.length, added);
    setInfo(note);
    setBusy(false);
  }

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 text-sm">
        <span className="text-slate-700">
          {level} · Öğrenilen:{" "}
          <b className="text-emerald-700">
            {learnedCount}/{words.length}
          </b>
          <span className="text-slate-500">
            {" "}
            · açık {words.length}/{all.length}
          </span>
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => vocabActions.setPaused(!vocab.paused)}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              vocab.paused
                ? "bg-amber-100 text-amber-800"
                : "bg-emerald-100 text-emerald-800"
            }`}
            aria-pressed={!vocab.paused}
          >
            {vocab.paused ? "⏸ Duraklatıldı (Paused)" : "▶ Günlük +5 Aktif"}
          </button>
          <button
            onClick={openMore}
            disabled={busy || !vocab.ready}
            className="rounded-full bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-500"
          >
            {busy ? "Yeni kelimeler hazırlanıyor..." : `Yeni +${DAILY_WORDS} Kelime Aç`}
          </button>
        </div>
      </div>
      {info && <p className="text-xs text-amber-700">{info}</p>}

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {words.map((w, i) => {
          const done = vocab.learned.includes(w.word);
          const d = DIFF_STYLE[w.difficulty];
          return (
            <li
              key={w.word}
              className="anim-item"
              style={{ ["--i" as string]: i % DAILY_WORDS }}
            >
            <div
              className={`relative h-full rounded-xl border p-3 transition-all duration-500 ${
                cheered === w.word
                  ? "anim-card-cheer z-10 border-emerald-500 bg-emerald-100"
                  : speaking?.startsWith(`${w.word}:`)
                    ? "-translate-y-1 border-blue-400 bg-blue-50 shadow-lg"
                    : done
                      ? "border-emerald-300 bg-emerald-50/60"
                      : "border-slate-200 bg-slate-50"
              }`}
            >
              {cheered === w.word && (
                <span className="fx-cheer pointer-events-none absolute inset-0 flex items-center justify-center">
                  <Sparks count={18} distance={70} />
                  <svg
                    viewBox="0 0 32 32"
                    className="fx-check anim-pop h-16 w-16"
                    aria-hidden="true"
                  >
                    <circle cx={16} cy={16} r={15} fill="#10b981" opacity={0.92} />
                    <path
                      d="M8 17l6 6 11-13"
                      fill="none"
                      stroke="#fff"
                      strokeWidth={4}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              )}
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-slate-900">{w.word}</p>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] ${d.cls}`}
                >
                  {d.label}
                </span>
              </div>
              <p className="text-sm text-blue-700">{w.tr}</p>
              {w.ipa && (
                <p className="mt-1 text-xs text-slate-500">
                  Okunuş: <span className="font-mono">{w.ipa}</span>{" "}
                  <span className="text-slate-400">(ˈ = vurgulu hece)</span>
                </p>
              )}
              <p className="mt-2 text-[11px] font-semibold uppercase text-slate-500">
                Örnek cümleler
              </p>
              <ol className="mt-1 space-y-1">
                {sentencesFor(w).map((sentence, k) => (
                  <li key={sentence} className="flex items-start gap-1.5 text-sm text-slate-700">
                    <button
                      onClick={() => play(`${w.word}:${k}`, sentence)}
                      aria-label={`Cümleyi dinle: ${sentence}`}
                      className={`shrink-0 rounded-md px-1 text-xs ring-1 ${
                        speaking === `${w.word}:${k}`
                          ? "bg-blue-600 ring-blue-600"
                          : "bg-white ring-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      🔊
                    </button>
                    <span className="italic">{sentence}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  onClick={() => play(`${w.word}:word`, w.word)}
                  className="rounded-lg bg-white px-2.5 py-1 text-xs text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
                >
                  🔊 Kelime
                </button>
                {speaking?.startsWith(`${w.word}:`) && (
                  <SoundWave className="text-blue-600" />
                )}
                <label className="ml-auto flex cursor-pointer items-center gap-1.5 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => {
                      setCheered(done ? null : w.word);
                      clearTimeout(cheerTimer.current);
                      cheerTimer.current = setTimeout(() => setCheered(null), 1600);
                      vocabActions.toggleLearned(w.word);
                    }}
                    className="h-4 w-4 accent-emerald-600"
                  />
                  ✓ Öğrendim
                </label>
              </div>
            </div>
            </li>
          );
        })}
      </ul>

      <p className="rounded-xl border border-dashed border-slate-300 p-3 text-center text-sm text-slate-500">
        {locked > 0 ? `🔒 ${locked} kelime daha kilitli. ` : "Hazır listenin tamamı açık. "}
        {vocab.paused ? "Günlük ilerleme duraklatıldı." : "Her gün 5 yeni kelime açılır."}
      </p>

      <WordDialogues level={level} words={newest} />

      <GuideWords level={level} />
    </div>
  );
}
