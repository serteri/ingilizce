"use client";

import { useState } from "react";
import { TOPICS, type Question } from "@/data/grammar";
import { LEVELS, type Level } from "@/data/levels";
import { isCorrect } from "@/lib/answers";
import { useGrammarState } from "@/lib/grammarStore";
import { EXAM_COOLDOWN_MS, examActions } from "@/lib/levelStore";
import { A1_UNITS } from "@/data/a1GrammarUnits";
import { unitDone, usePathState } from "@/lib/pathStore";

const SIZE = 12;
const PASS_MARK = 10;

/** A random mix, spread over all topics of the level. */
function draw(level: Level): Question[] {
  const shuffle = <T,>(list: T[]) =>
    list
      .map((x) => ({ x, k: Math.random() }))
      .sort((a, b) => a.k - b.k)
      .map((v) => v.x);
  const perTopic = TOPICS.filter((t) => t.level === level).map((t) =>
    shuffle(t.questions.filter((q) => !q.open)),
  );
  const out: Question[] = [];
  for (let i = 0; out.length < SIZE && perTopic.some((l) => l[i]); i++) {
    for (const list of perTopic) if (list[i] && out.length < SIZE) out.push(list[i]);
  }
  return shuffle(out);
}

/** The only way up: finish every topic of the highest level, then pass. */
export default function LevelExam({
  max,
  failedAt,
  onClose,
}: {
  max: Level;
  failedAt: number;
  onClose: () => void;
}) {
  const g = useGrammarState();
  const next = LEVELS[LEVELS.indexOf(max) + 1];
  const path = usePathState();
  // The Grammar tab is gone: A1 is unlocked through the Learning Path units.
  // Levels without a path yet only need the exam itself.
  const topics =
    max === "A1"
      ? A1_UNITS.map((u) => ({ id: u.id, title: `Unit ${u.no}: ${u.title}`, done: unitDone(path, u.id) }))
      : [];
  const missing = topics.filter((t) => !t.done);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [waitText, setWaitText] = useState<string | null>(null);

  const at = answers.length;
  const q = questions?.[at];

  function start() {
    const left = failedAt + EXAM_COOLDOWN_MS - Date.now();
    if (left > 0) {
      setWaitText(`Son denemeden sonra ${Math.ceil(left / 60000)} dakika daha beklemelisin.`);
      return;
    }
    setWaitText(null);
    setAnswers([]);
    setQuestions(draw(max));
  }

  function answer(value: string) {
    if (!questions) return;
    const all = [...answers, value];
    setAnswers(all);
    setText("");
    if (all.length === questions.length) {
      const score = questions.filter((x, i) => isCorrect(x, all[i])).length;
      if (score < Math.min(PASS_MARK, questions.length)) examActions.fail();
    }
  }

  const done = questions !== null && at === questions.length;
  const score = done ? questions.filter((x, i) => isCorrect(x, answers[i])).length : 0;
  const passed = done && score >= Math.min(PASS_MARK, questions.length);
  const primary = "rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50";

  return (
    <div className="anim-scene mx-auto mb-4 max-w-2xl space-y-3 rounded-2xl border-2 border-blue-300 bg-white p-5 shadow-lg">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">
          {next ? `Seviye Kilidi: ${max} → ${next}` : "En üst seviyedesin"}
        </h2>
        <button
          onClick={() => {
            // Leaving a running exam counts as a failed attempt.
            if (questions && !done) examActions.fail();
            onClose();
          }}
          className="text-sm text-slate-500 underline"
        >
          ✕ Kapat
        </button>
      </div>

      {!next ? (
        <p className="text-sm text-slate-600">C1 en yüksek seviye; açılacak başka kilit yok.</p>
      ) : !questions ? (
        <>
          <p className="text-sm text-slate-600">
            1. adım: {max} Öğrenme Yolu ünitelerinin tamamını bitir ({topics.length - missing.length}/
            {topics.length}). 2. adım: {SIZE} soruluk sınavda en az {PASS_MARK} doğru yap. Başarısız
            ya da yarıda bırakılan denemeden sonra 10 dakika beklenir.
          </p>
          {missing.length > 0 && (
            <ul className="space-y-1 text-sm text-amber-800">
              {missing.map((t) => (
                <li key={t.id}>🔒 {t.title}</li>
              ))}
            </ul>
          )}
          <button onClick={start} disabled={missing.length > 0 || !g.ready || !path.ready} className={primary}>
            Seviye sınavını başlat
          </button>
          {waitText && <p className="text-sm text-amber-700">{waitText}</p>}
        </>
      ) : q ? (
        <div key={at} className="anim-scene space-y-3">
          <p className="text-xs font-semibold uppercase text-slate-500">
            Soru {at + 1} / {questions.length}
          </p>
          <p className="font-medium">{q.prompt}</p>
          {q.kind === "choice" ? (
            <div className="grid gap-2">
              {q.options?.map((o) => (
                <button
                  key={o}
                  onClick={() => answer(o)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-left hover:border-blue-500"
                >
                  {o}
                </button>
              ))}
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (text.trim()) answer(text);
              }}
              className="flex gap-2"
            >
              <input
                autoFocus
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Cevabın"
                className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2"
              />
              <button className={primary}>Gönder</button>
            </form>
          )}
          <button onClick={() => answer("")} className="text-sm text-slate-500 underline">
            Bilmiyorum, geç
          </button>
        </div>
      ) : (
        <>
          <p className={`font-semibold ${passed ? "text-emerald-700" : "text-amber-700"}`}>
            {score} / {questions.length} doğru ·{" "}
            {passed ? `Geçtin! ${next} kilidi açılabilir.` : "Bu kez olmadı. Konuları tekrar et."}
          </p>
          <button
            onClick={() => {
              if (passed) examActions.pass();
              onClose();
            }}
            className={primary}
          >
            {passed ? `🔓 ${next} seviyesine geç` : "Tamam"}
          </button>
        </>
      )}
    </div>
  );
}
