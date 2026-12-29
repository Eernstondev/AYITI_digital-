"use client";

import { useRouter } from "next/navigation";
import { useAdmin } from "@/hooks/use-admin";
import { addAssignment } from "@/lib/actions/homework";
import { Notice } from "./parts";

export function NewAssignment({ course, base }: { course: string; base: string }) {
  const router = useRouter();
  const { busy, message, run } = useAdmin();
  return (
    <form onSubmit={async (e) => {
      e.preventDefault();
      const title = String(new FormData(e.currentTarget).get("title"));
      const result = await run(() => addAssignment(course, title), "");
      if (result.ok) router.push(`${base}/devoirs/${result.id}`);
    }}>
      <div className="flex gap-2">
        <input name="title" required maxLength={140} aria-label="Nom du nouveau devoir" placeholder="Nom du nouveau devoir" className="field min-w-0 flex-1" />
        <button disabled={busy} className="btn-line shrink-0 px-5">Ajouter</button>
      </div>
      {message?.bad && <Notice message={message} />}
    </form>
  );
}
