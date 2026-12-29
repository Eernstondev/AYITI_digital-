"use client";

import { useEffect, useState } from "react";
import { joinFreeCourse } from "@/lib/actions/account";
import type { Messages } from "@/lib/i18n";

/** Ouvre une formation gratuite pour l'étudiant connecté. */
export function JoinCourse({ t, slug, onDone }: { t: Messages["checkout"]; slug: string; onDone: () => void }) {
  const [failed, setFailed] = useState(false);
  const [round, setRound] = useState(0);
  useEffect(() => {
    let stopped = false;
    joinFreeCourse(slug).catch(() => false).then((ok) => {
      if (stopped) return;
      if (ok) onDone();
      else setFailed(true);
    });
    return () => {
      stopped = true;
    };
    // Une seule inscription par demande du visiteur.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, slug]);
  return (
    <div role="status">
      <p className="letter">{failed ? t.joinError : t.joining}</p>
      {failed && <button type="button" onClick={() => { setFailed(false); setRound(round + 1); }} className="btn mt-8 min-h-14 font-sans text-lg">{t.retry}</button>}
    </div>
  );
}
