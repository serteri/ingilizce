"use client";

import { useEffect, useRef, useState } from "react";
import { resetProgress } from "@/lib/resetProgress";

/** Warning shown before any progress is deleted. */
export default function ResetDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [failed, setFailed] = useState(false);

  // A modal dialog traps focus and closes with Escape.
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="reset-title"
      aria-describedby="reset-text"
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl border-2 border-rose-300 bg-white p-5 text-slate-900 shadow-2xl backdrop:bg-slate-900/60"
    >
      <h2 id="reset-title" className="text-lg font-semibold text-rose-700">
        ⚠️ Eğitimi Sıfırla
      </h2>
      <p id="reset-text" className="mt-2 text-sm">
        Eğitimi sıfırlamak istediğine emin misin? Tüm XP, seviye, seri, öğrenilen
        kelimeler ve ilerleme verileri sıfırlanacak.
      </p>
      <p className="mt-1 text-sm font-semibold">Bu işlem geri alınamaz.</p>
      {failed && (
        <p role="alert" className="mt-2 text-sm text-amber-700">
          Tarayıcı depolamasına erişilemedi; veriler silinmedi.
        </p>
      )}
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        {/* Cancel is first and focused, so Enter never deletes by accident. */}
        <button
          autoFocus
          // Unmounting removes the dialog; no need to wait for its close event.
          onClick={onClose}
          className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-medium hover:bg-slate-200"
        >
          Vazgeç
        </button>
        <button
          onClick={() => setFailed(!resetProgress())}
          className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-500"
        >
          Evet, her şeyi sıfırla
        </button>
      </div>
    </dialog>
  );
}
