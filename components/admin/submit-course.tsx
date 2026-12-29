"use client";

import { useAdmin } from "@/hooks/use-admin";
import { submitCourse } from "@/lib/actions/admin";

export function SubmitCourse({ id, ready }: { id: string; ready: boolean }) {
  const { busy, message, run } = useAdmin();
  if (!ready) return <p className="mt-6">Écrivez au moins une leçon pour pouvoir le proposer à la publication.</p>;
  return (
    <div className="mt-7">
      <button type="button" disabled={busy} onClick={() => run(() => submitCourse(id), "")} className="btn-line border-white">Proposer à la publication</button>
      {message?.bad && <p role="alert" className="mt-4 font-medium">{message.text}</p>}
    </div>
  );
}
