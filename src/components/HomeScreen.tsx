"use client";

import { LEVEL_INFO, LEVELS, type Level } from "@/data/levels";
import { setLevel } from "@/lib/levelStore";

/** Level overview. Locked levels stay locked; the exam is the way up. */
export default function HomeScreen({
  level,
  max,
  voiceActive,
  onContinue,
  onUnlock,
}: {
  level: Level;
  max: Level;
  voiceActive: boolean;
  onContinue: () => void;
  onUnlock: () => void;
}) {
  const ceiling = LEVELS.indexOf(max);
  return (
    <div className="anim-scene mx-auto max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-xl font-semibold">Ana Sayfa · Seviye Ekranı</h2>
        <p className="text-sm text-slate-600">
          Açık bir seviyeyi seç ya da kaldığın yerden devam et. İlerlemen korunur.
        </p>
      </div>
      {voiceActive && (
        <p className="rounded-lg bg-amber-50 p-2 text-sm text-amber-800">
          Sesli oturumun arka planda sürüyor.
        </p>
      )}
      <div className="grid gap-2">
        {LEVELS.map((l, i) => (
          <button
            key={l}
            disabled={i > ceiling}
            onClick={() => {
              setLevel(l);
              onContinue();
            }}
            aria-current={l === level}
            style={{ ["--i" as string]: i }}
            className={`anim-item flex items-center gap-3 rounded-xl border p-3 text-left ${
              l === level
                ? "border-blue-600 bg-blue-50"
                : "border-slate-200 bg-slate-50 hover:border-blue-500"
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <span className="rounded-lg bg-blue-600 px-2.5 py-1 text-sm font-bold text-white">
              {l}
            </span>
            <span className="flex-1">
              <span className="block text-sm font-medium">{LEVEL_INFO[l].name}</span>
              <span className="block text-xs text-slate-500">{LEVEL_INFO[l].tr}</span>
            </span>
            <span aria-hidden="true">{i > ceiling ? "🔒" : l === level ? "✓" : ""}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={onContinue}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
        >
          {level} ile devam et →
        </button>
        {ceiling < LEVELS.length - 1 && (
          <button
            onClick={onUnlock}
            className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-blue-700 ring-1 ring-blue-300 hover:bg-blue-50"
          >
            🔐 Seviye Kilidini Aç
          </button>
        )}
      </div>
    </div>
  );
}
