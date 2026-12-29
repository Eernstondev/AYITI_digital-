"use client";

import { useAdmin } from "@/hooks/use-admin";
import { setAccess } from "@/lib/actions/admin";
import { useConfirm } from "./confirm";
import { Notice } from "./parts";

export type StudentCourse = { id: string; title: string; done: number; total: number; paid: boolean };

/** Formations d'un étudiant : progression, formations offertes, et cadeau d'une nouvelle formation. */
export function StudentAccess({ user, name, courses, others }: { user: string; name: string; courses: StudentCourse[]; others: string[][] }) {
  const { busy, message, run } = useAdmin();
  const [confirm, dialog] = useConfirm();
  return (
    <div>
      {dialog}
      {courses.length === 0 && <p className="letter">Aucune formation pour le moment.</p>}
      <ul className="flex flex-col gap-2">
        {courses.map((course) => (
          <li key={course.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-soft px-5 py-4">
            <span><strong className="block text-xl tracking-[-0.02em]">{course.title}</strong><span className="text-body">{course.total ? `Leçons terminées : ${course.done} sur ${course.total}` : "Aucune leçon prête"}</span></span>
            {course.paid ? <span className="text-body">Payée</span> : (
              <button type="button" disabled={busy} className="link min-h-11 cursor-pointer" onClick={async () => {
                if (await confirm({ title: `Retirer « ${course.title} » ?`, text: <p>{name} n&apos;aura plus accès à cette formation. Sa progression est gardée si vous la lui redonnez.</p>, action: "Retirer" })) run(() => setAccess(user, course.id, false), "Retirée.");
              }}>Retirer</button>
            )}
          </li>
        ))}
      </ul>
      {others.length > 0 && (
        <form className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={(e) => {
          e.preventDefault();
          const course = String(new FormData(e.currentTarget).get("course"));
          run(() => setAccess(user, course, true), "La formation est ouverte à cet étudiant.");
        }}>
          <label className="flex flex-1 flex-col gap-1.5 font-medium">Offrir une formation
            <select name="course" className="field font-normal">{others.map(([id, title]) => <option key={id} value={id}>{title}</option>)}</select>
          </label>
          <button disabled={busy} className="btn">Offrir</button>
        </form>
      )}
      <div className="mt-4"><Notice message={message} /></div>
    </div>
  );
}
