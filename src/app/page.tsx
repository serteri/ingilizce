"use client";

import { useCallback, useState } from "react";
import StatBadge from "@/components/anim/StatBadge";
import HomeScreen from "@/components/HomeScreen";
import LearningPathSection from "@/components/LearningPathSection";
import LevelGate from "@/components/LevelGate";
import LibraryHub from "@/components/LibraryHub";
import ResetDialog from "@/components/ResetDialog";
import VoiceSection from "@/components/VoiceSection";
import type { VoiceStatus } from "@/components/VoiceSession";
import { LEVELS, type Level } from "@/data/levels";
import { useGameState } from "@/lib/gameStore";
import { setLevel, unlockAllLevels, useLevel } from "@/lib/levelStore";
import { setUnlockAll, useUnlockAll } from "@/lib/unlockStore";
import { useStagedValue } from "@/lib/motion";
import { useVocabState } from "@/lib/vocabStore";

type Section = "path" | "voice" | "library";

const SECTIONS: { id: Section; label: string }[] = [
  { id: "path", label: "Öğrenme Yolu" },
  { id: "voice", label: "Sesli Konuşma" },
  { id: "library", label: "Kütüphane" },
];

function StatusChip({ status }: { status: VoiceStatus | null }) {
  let label = "Hazır";
  let tone = "bg-slate-100 text-slate-600";
  if (status) {
    if (/hata/i.test(status.conn)) {
      label = status.conn;
      tone = "bg-red-50 text-red-700";
    } else if (status.agent) {
      label = "Öğretmen bağlı";
      tone = "bg-emerald-50 text-emerald-700";
    } else if (status.conn === "Bağlandı") {
      label = "Bağlandı · öğretmen bekleniyor";
      tone = "bg-amber-50 text-amber-700";
    } else {
      label = "Bağlanıyor...";
      tone = "bg-amber-50 text-amber-700";
    }
  }
  return (
    <span
      className={`inline-flex max-w-[60vw] items-center gap-2 truncate rounded-full px-3 py-1 text-xs ${tone}`}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
      <span className="truncate">{label}</span>
    </span>
  );
}

export default function Home() {
  const {
    target: section,
    shown,
    leaving,
    set: setSection,
  } = useStagedValue<Section>("path");
  const [status, setStatus] = useState<VoiceStatus | null>(null);
  const vocab = useVocabState();
  const { level: saved, max, ready: levelReady } = useLevel();
  const [atHome, setAtHome] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const unlockAll = useUnlockAll();
  // Test toggle: with it on, every level is selectable.
  const ceiling = unlockAll ? LEVELS.length - 1 : LEVELS.indexOf(max ?? "A1");
  const level: Level = saved ?? "A1";
  const choosing = levelReady && !saved;
  const home = atHome && !choosing;

  const handleStatus = useCallback((s: VoiceStatus) => setStatus(s), []);
  const handleLeave = useCallback(() => setStatus(null), []);
  const game = useGameState();

  const stage = (id: Section) =>
    shown === id ? `block ${leaving ? "anim-leave" : "anim-scene"}` : "hidden";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              Speak<span className="text-blue-600">Up</span> English
            </h1>
            <p className="text-xs text-slate-500">
              {SECTIONS.find((s) => s.id === section)?.label}
              {" · "}
              {level}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {saved && (
              <button
                onClick={() => setAtHome(true)}
                aria-pressed={home}
                className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-100"
              >
                🏠 Ana Sayfa
              </button>
            )}
            <button
              onClick={() => setResetOpen(true)}
              className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-300 hover:bg-rose-50"
            >
              ♻️ Eğitimi Sıfırla
            </button>
            {saved && (
              <label className="flex items-center gap-1 rounded-full bg-blue-600 py-1 pl-3 pr-1 text-xs font-semibold text-white">
                Seviye
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value as Level)}
                  className="rounded-full bg-white px-2 py-0.5 text-slate-900"
                >
                  {LEVELS.map((l, i) => (
                    <option key={l} value={l} disabled={i > ceiling}>
                      {i > ceiling ? `🔒 ${l}` : l}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {saved && ceiling < LEVELS.length - 1 && (
              <button
                onClick={unlockAllLevels}
                className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-300 hover:bg-blue-50"
              >
                🔐 Seviye Kilidini Aç
              </button>
            )}
            {/* TODO(production): hide this test toggle before release. */}
            <button
              onClick={() => setUnlockAll(!unlockAll)}
              aria-pressed={unlockAll}
              className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
                unlockAll ? "bg-amber-400 text-amber-950 ring-amber-500" : "bg-white text-amber-800 ring-amber-300 hover:bg-amber-50"
              }`}
            >
              {unlockAll ? "🔓 Tüm Üniteleri Aç (Test): AÇIK" : "🔓 Tüm Üniteleri Aç (Test)"}
            </button>
            <StatBadge
              value={game.xp}
              ready={game.ready}
              title="Toplam XP"
              className="bg-indigo-50 text-indigo-700"
              cheer={(d) => `+${d} XP`}
            >
              ⭐ {game.ready ? game.xp : 0} XP
            </StatBadge>
            <StatBadge
              value={game.level}
              ready={game.ready}
              title="Seviye"
              className="bg-violet-100 text-violet-800"
              cheer={() => "🎉 Seviye atladın!"}
            >
              🏆 Sv. {game.ready ? game.level : 1}
            </StatBadge>
            <StatBadge
              value={game.streak}
              ready={game.ready}
              title="Üst üste aktif gün"
              className="bg-orange-50 text-orange-700"
              cheer={() => "🔥 Seri uzadı!"}
            >
              🔥 {game.ready ? game.streak : 0} gün
            </StatBadge>
            <StatBadge
              value={game.combo}
              ready={game.ready}
              title="Üst üste doğru cevap"
              className={
                game.ready && game.combo >= 3
                  ? "bg-rose-100 text-rose-700"
                  : "bg-slate-100 text-slate-600"
              }
              cheer={() =>
                game.combo >= 3 ? `⚡ Combo ×${game.combo}!` : "👏 Doğru!"
              }
            >
              ⚡ Combo ×{game.ready ? game.combo : 0}
            </StatBadge>
            <StatBadge
              value={vocab.learned.length}
              ready={vocab.ready}
              title="Öğrenilen kelime"
              className="bg-emerald-50 text-emerald-700"
              cheer={() => "✓ Yeni kelime!"}
            >
              ✓ {vocab.ready ? vocab.learned.length : 0} kelime öğrenildi
            </StatBadge>
            <StatusChip status={status} />
          </div>
        </div>
        <nav
          className={`mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2 ${choosing || home ? "hidden" : ""}`}
        >
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSection(s.id)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-sm transition ${
                section === s.id
                  ? "bg-blue-600 font-medium text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {s.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {choosing && <LevelGate />}
        {home && max && (
          <HomeScreen
            level={level}
            max={max}
            voiceActive={status !== null}
            onContinue={() => setAtHome(false)}
            onUnlock={unlockAllLevels}
          />
        )}
        {/* Content is keyed by level so it restarts when the level changes. */}
        {/* Unmounted at home so lesson audio stops. */}
        {!choosing && !home && (
          <div key={level}>
            {/* Mounted only while open so lesson audio stops on leaving. */}
            {shown === "path" && (
              <div className={stage("path")}>
                <LearningPathSection level={level} />
              </div>
            )}
            <div className={stage("library")}>
              <LibraryHub level={level} active={shown === "library"} />
            </div>
          </div>
        )}
        {/* Kept mounted so a running voice session survives tab switches. */}
        <div className={home || choosing ? "hidden" : stage("voice")}>
          <VoiceSection
            level={level}
            onStatus={handleStatus}
            onLeave={handleLeave}
          />
        </div>
      </main>
      {resetOpen && <ResetDialog onClose={() => setResetOpen(false)} />}
    </div>
  );
}
