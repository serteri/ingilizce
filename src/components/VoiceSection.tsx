"use client";

import { useState } from "react";
import VoiceSession, { type VoiceStatus } from "@/components/VoiceSession";
import { TOPICS } from "@/data/grammar";
import type { Stage } from "@/data/lessons";
import type { Level } from "@/data/levels";

const FREE = "free";

const STAGE_OPTIONS: { stage: Stage; label: string; hint: string }[] = [
  { stage: "examples", label: "Örnekler", hint: "Örnek cümlelerle çalış" },
  { stage: "vocab_practice", label: "Kelimeler", hint: "Yeni kelimeleri kullan" },
  { stage: "end_conversation", label: "Serbest konuşma", hint: "Konuyu konuşarak pekiştir" },
];

export default function VoiceSection({
  level,
  onStatus,
  onLeave,
  preset,
}: {
  level: Level;
  onStatus: (s: VoiceStatus) => void;
  onLeave: () => void;
  /** Topic picked from a grammar snippet; applied once per nonce. */
  preset?: { lessonId: string; nonce: number } | null;
}) {
  const topics = TOPICS.filter((t) => t.level === level);
  const [chosen, setLessonId] = useState<string>(topics[0].id);
  // A topic of another level falls back to the first one of this level.
  const lessonId =
    chosen === FREE || topics.some((t) => t.id === chosen) ? chosen : topics[0].id;
  const [stage, setStage] = useState<Stage>("end_conversation");
  const [seenNonce, setSeenNonce] = useState(0);
  if (preset && preset.nonce !== seenNonce) {
    setSeenNonce(preset.nonce);
    setLessonId(preset.lessonId);
    setStage("end_conversation");
  }
  // The level is frozen for a running session.
  const [active, setActive] = useState<{
    lessonId?: string;
    stage: Stage;
    level: Level;
  } | null>(null);

  const free = lessonId === FREE;

  return (
    <div className="mx-auto max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      {active ? (
        <div className="anim-scene flex flex-col items-center gap-3">
          <VoiceSession
            lessonId={active.lessonId}
            stage={active.stage}
            level={active.level}
            onStatus={onStatus}
            onLeave={() => {
              setActive(null);
              onLeave();
            }}
          />
        </div>
      ) : (
        <div className="anim-scene space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Sesli Konuşma · {level}
            </h2>
            <p className="text-sm text-slate-600">
              Öğretmenle konuş. Dersin bitmesini beklemen gerekmez; istediğin
              zaman başlayabilirsin.
            </p>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Konu
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                ...topics.map((t) => ({ id: t.id, title: t.title })),
                { id: FREE, title: "Serbest sohbet" },
              ].map((l, i) => (
                <button
                  key={l.id}
                  style={{ ["--i" as string]: i }}
                  onClick={() => setLessonId(l.id)}
                  className={`anim-item rounded-full border px-3 py-1.5 text-sm transition ${
                    lessonId === l.id
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-white text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {l.title}
                </button>
              ))}
            </div>
          </div>

          {!free && (
            <div key={lessonId} className="grid gap-2 sm:grid-cols-3">
              {STAGE_OPTIONS.map((o, i) => (
                <button
                  key={o.stage}
                  style={{ ["--i" as string]: i }}
                  onClick={() => setStage(o.stage)}
                  className={`anim-item rounded-xl border p-3 text-left transition ${
                    stage === o.stage
                      ? "border-blue-500 bg-blue-50"
                      : "border-slate-200 bg-slate-50 hover:border-slate-400"
                  }`}
                >
                  <div className="text-sm font-medium text-slate-900">
                    {o.label}
                  </div>
                  <div className="text-xs text-slate-500">{o.hint}</div>
                </button>
              ))}
            </div>
          )}

          <button
            onClick={() =>
              setActive({ lessonId: free ? undefined : lessonId, stage, level })
            }
            className="w-full rounded-xl bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-500"
          >
            Sesli Konuşmayı Başlat
          </button>
        </div>
      )}
    </div>
  );
}
