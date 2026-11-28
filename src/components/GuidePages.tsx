"use client";

import { useState } from "react";

type Reference = { file: string; pages: number[] };

/** Where to read more about a topic in the books in `guide/grammar`. */
export default function GuidePages({ topicId }: { topicId: string }) {
  const [state, setState] = useState<"idle" | "busy" | "error" | Reference[]>("idle");

  async function load() {
    setState("busy");
    try {
      const r = await fetch(`/api/curriculum?topic=${topicId}`);
      const d = await r.json();
      setState(Array.isArray(d.references) ? d.references : "error");
    } catch {
      setState("error");
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm">
      <button
        onClick={load}
        disabled={state === "busy"}
        className="rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-slate-700 ring-1 ring-slate-300 hover:bg-slate-100 disabled:opacity-60"
      >
        {state === "busy" ? "Kitaplar taranıyor..." : "📚 Kaynak kitaplarımda bu konu"}
      </button>
      {state === "error" && <p className="mt-2 text-xs text-amber-700">Kaynaklar okunamadı.</p>}
      {Array.isArray(state) &&
        (state.length ? (
          <ul className="mt-2 space-y-1">
            {state.map((r) => (
              <li key={r.file} className="anim-item">
                <span className="font-medium">{r.file.replace(/\.pdf$/i, "")}</span>
                <span className="text-slate-500"> · PDF sayfaları: {r.pages.join(", ")}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs text-slate-500">
            guide/grammar klasöründe eşleşen sayfa bulunamadı.
          </p>
        ))}
    </section>
  );
}
