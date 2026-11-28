"use client";

import { useState } from "react";
import DialogueStage from "@/components/anim/DialogueStage";
import type { Snippet } from "@/data/grammar";
import { gameActions } from "@/lib/gameStore";
import { speakLines } from "@/lib/speech";

/** Splits a reply into at most about six word blocks. */
function blocks(text: string) {
  const words = text.split(" ");
  const size = Math.ceil(words.length / 6);
  const out: string[] = [];
  for (let i = 0; i < words.length; i += size) out.push(words.slice(i, i + size).join(" "));
  return out;
}

/** Fixed order that depends on the text, the same on every render. */
function mixed(n: number, seed: number) {
  const order = Array.from({ length: n }, (_, i) => i);
  let x = seed;
  for (let i = n - 1; i > 0; i--) {
    x = (x * 9301 + 49297) % 233280;
    const j = x % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (n > 1 && order.every((v, i) => v === i)) order.reverse();
  return order;
}

type Line = Snippet["lines"][number];

function Turn({ ask, reply, onNext }: { ask: Line; reply: Line; onNext: () => void }) {
  const parts = blocks(reply.text);
  const [picked, setPicked] = useState<number[]>([]);
  const [verdict, setVerdict] = useState<"ok" | "bad" | "shown" | null>(null);
  const [helped, setHelped] = useState(false);
  const [warning, setWarning] = useState({ n: 0, text: "" });
  const [speaking, setSpeaking] = useState(false);
  const [voice, setVoice] = useState<string | null>(null);

  const done = verdict === "ok" || verdict === "shown";
  // Compare by text so repeated words are interchangeable.
  const isRight = (list: number[], k: number) => parts[list[k]] === parts[k];

  function say(line: Line) {
    speakLines([line], setVoice, {
      onLine: () => setSpeaking(true),
      onDone: () => setSpeaking(false),
    });
  }

  function change(next: number[]) {
    setPicked(next);
    setVerdict(null);
    setWarning({ n: 0, text: "" });
  }

  function check() {
    if (picked.length < parts.length || verdict === "bad") {
      setWarning((w) => ({
        n: w.n + 1,
        text: verdict === "bad" ? "Önce blokların yerini değiştir." : "Önce tüm blokları yerleştir.",
      }));
      return;
    }
    if (picked.every((_, k) => isRight(picked, k))) {
      setVerdict("ok");
      if (helped) gameActions.assisted();
      else gameActions.correct();
      say(reply);
    } else {
      setVerdict("bad");
      gameActions.wrong();
    }
  }

  /** Keeps the correct start of the reply. */
  function prefix() {
    let k = 0;
    while (k < picked.length && isRight(picked, k)) k++;
    return picked.slice(0, k);
  }

  function hint() {
    const base = prefix();
    const next = parts.findIndex((p, i) => !base.includes(i) && p === parts[base.length]);
    if (next >= 0) change([...base, next]);
    setHelped(true);
  }

  function show() {
    setPicked(parts.map((_, i) => i));
    setVerdict("shown");
    setWarning({ n: 0, text: "" });
    gameActions.assisted();
  }

  const btn = "rounded-lg px-3 py-2 text-xs font-medium";
  const plain = `${btn} bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-100`;

  return (
    <div className="anim-scene space-y-3">
      <DialogueStage
        speaker={done || picked.length ? "B" : "A"}
        talk={speaking ? "live" : "burst"}
        a={{
          id: "ask",
          body: (
            <>
              <span className="block font-medium">{ask.text}</span>
              {ask.tr && <span className="block text-xs text-slate-500">{ask.tr}</span>}
            </>
          ),
        }}
        b={{
          id: done ? "done" : "try",
          body: done ? (
            <span className="font-semibold">{reply.text}</span>
          ) : (
            <>
              <span className="block font-medium">{picked.map((i) => parts[i]).join(" ") || "…"}</span>
              <span className="block text-xs text-slate-500">Şunu söyle: {reply.tr}</span>
            </>
          ),
        }}
      />
      <button onClick={() => say(ask)} className={plain}>
        🔊 Soruyu dinle
      </button>
      <div className="flex min-h-12 flex-wrap gap-2 rounded-lg border-2 border-dashed border-slate-300 bg-white p-2">
        {picked.map((i, k) => (
          <button
            key={i}
            onClick={() => !done && change(picked.filter((x) => x !== i))}
            className={`anim-pop rounded-lg border-2 px-3 py-1.5 text-sm font-bold ${
              verdict === "bad" && !isRight(picked, k)
                ? "anim-shake border-rose-600 bg-rose-500 text-white"
                : done
                  ? "border-emerald-500 bg-emerald-100"
                  : "border-slate-300 bg-slate-50"
            }`}
          >
            {parts[i]}
          </button>
        ))}
      </div>
      {!done && (
        <div className="flex flex-wrap gap-2">
          {mixed(parts.length, reply.text.length)
            .filter((i) => !picked.includes(i))
            .map((i) => (
              <button
                key={i}
                onClick={() => change([...picked, i])}
                className="rounded-lg border-2 border-slate-300 bg-white px-3 py-1.5 text-sm font-bold shadow-sm hover:-translate-y-0.5"
              >
                {parts[i]}
              </button>
            ))}
        </div>
      )}
      {warning.text && (
        <p key={warning.n} role="alert" className="anim-shake rounded-lg bg-amber-100 p-2 text-sm text-amber-900">
          ⚠️ {warning.text}
        </p>
      )}
      <p aria-live="polite" className="text-sm font-medium">
        {verdict === "bad" && <span className="text-rose-700">Henüz olmadı: kırmızı bloklar yanlış yerde.</span>}
        {verdict === "ok" && <span className="text-emerald-700">✨ Doğru!</span>}
        {verdict === "shown" && <span className="text-indigo-700">Doğru dizilim gösterildi · +5 XP</span>}
      </p>
      {voice && <p className="text-xs text-amber-700">{voice}</p>}
      <div className="flex flex-wrap gap-2">
        {done ? (
          <button onClick={onNext} className={`${btn} bg-blue-600 text-white`}>
            Sonraki replik →
          </button>
        ) : (
          <>
            <button onClick={check} className={`${btn} bg-emerald-600 text-white`}>
              ✔ Kontrol Et
            </button>
            {verdict === "bad" && (
              <button onClick={() => change(prefix())} className={`${btn} bg-blue-600 text-white`}>
                🔁 Tekrar Dene
              </button>
            )}
            <button onClick={hint} className={`${btn} bg-amber-100 text-amber-900`}>
              💡 İpucu
            </button>
            {(verdict === "bad" || helped) && (
              <button onClick={show} className={plain}>
                🙋 Göster
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/** Answer speaker B's lines of a scene with word blocks. */
export default function ReplyBuilder({ dialogue }: { dialogue: Snippet }) {
  const turns = dialogue.lines.flatMap((l, i) =>
    l.who === "B" && i > 0 ? [{ ask: dialogue.lines[i - 1], reply: l }] : [],
  );
  const [n, setN] = useState(0);
  if (!turns.length) return null;
  const at = n % turns.length;
  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-500">
        Replik {at + 1} / {turns.length}
      </p>
      <Turn key={n} {...turns[at]} onNext={() => setN(n + 1)} />
    </div>
  );
}
