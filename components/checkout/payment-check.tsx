"use client";

import { useEffect, useState } from "react";
import type { Messages } from "@/lib/i18n";

const TRIES = 8;
const WAIT = 4000;

type Answer = { status: "paid" | "pending" | "failed" };

/** Interroge le serveur jusqu'à la réponse de MonCash ou NatCash. */
export function PaymentCheck<T extends Answer>({ t, check, onPaid, onFailed }: { t: Messages["checkout"]; check: () => Promise<T>; onPaid: (result: Extract<T, { status: "paid" }>) => void; onFailed: () => void }) {
  const [round, setRound] = useState(0);
  const [waiting, setWaiting] = useState(true);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const ask = async (left: number) => {
      const result = await check().catch((): Answer => ({ status: "pending" }));
      if (stopped) return;
      if (result.status === "paid") onPaid(result as Extract<T, { status: "paid" }>);
      else if (result.status === "failed") onFailed();
      else if (left > 1) timer = setTimeout(ask, WAIT, left - 1);
      else setWaiting(false);
    };
    ask(TRIES);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
    // Une seule vérification par demande du visiteur.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  return waiting ? (
    <div role="status">
      <p className="letter">{t.checking}</p>
      <span aria-hidden className="mt-10 block h-1 w-48 overflow-hidden bg-line"><span className="sweep block h-full w-1/2 bg-brand" /></span>
    </div>
  ) : (
    <div role="status">
      <p className="letter">{t.stillPending}</p>
      <button type="button" onClick={() => { setWaiting(true); setRound(round + 1); }} className="btn mt-8 min-h-14 font-sans text-lg">{t.checkAgain}</button>
    </div>
  );
}
