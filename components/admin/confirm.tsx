"use client";

import { type ReactNode, useCallback, useRef, useState } from "react";

type Ask = { title: string; text: ReactNode; action: string; other?: string };
type Answer = "action" | "other" | null;

/** Demande une confirmation dans la page. Rend la fonction à appeler et la fenêtre à afficher. */
export function useConfirm() {
  const dialog = useRef<HTMLDialogElement>(null);
  const answer = useRef<(value: Answer) => void>(undefined);
  const [ask, setAsk] = useState<Ask>();
  const confirm = useCallback((next: Ask) => {
    setAsk(next);
    dialog.current?.showModal();
    return new Promise<Answer>((resolve) => { answer.current = resolve; });
  }, []);
  const close = (value: Answer) => {
    answer.current?.(value);
    answer.current = undefined;
    dialog.current?.close();
  };
  const view = (
    <dialog ref={dialog} aria-labelledby="ask-title" onClose={() => close(null)} onClick={(e) => { if (e.target === e.currentTarget) close(null); }}
      className="m-auto w-[min(34rem,calc(100vw-2rem))] bg-white p-0 text-ink backdrop:bg-black/60 open:animate-[dialog-in_0.25s_ease-out]">
      {ask && (
        <div className="border-t-8 border-brand p-6 sm:p-9">
          <h2 id="ask-title" className="text-3xl leading-tight [overflow-wrap:anywhere]">{ask.title}</h2>
          <div className="mt-4 flex flex-col gap-3 font-serif text-xl leading-relaxed">{ask.text}</div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button type="button" onClick={() => close("action")} className="btn">{ask.action}</button>
            {ask.other && <button type="button" onClick={() => close("other")} className="btn-line">{ask.other}</button>}
            <button type="button" autoFocus onClick={() => close(null)} className="min-h-12 cursor-pointer px-3 font-medium hover:text-brand">Annuler</button>
          </div>
        </div>
      )}
    </dialog>
  );
  return [confirm, view] as const;
}
