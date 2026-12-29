"use client";

import { useRouter } from "next/navigation";
import { useAdmin } from "@/hooks/use-admin";
import { attachPdf, importCourse, uploadAddress } from "@/lib/actions/admin";
import type { CourseFile } from "@/lib/course-file";
import { Notice } from "./parts";

/** Envoie un PDF contenu dans le fichier, puis le joint à sa leçon. */
async function sendPdf(lesson: string, base64: string) {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const target = await uploadAddress(lesson, "application/pdf");
  const sent = target && (await fetch(target.url, { method: "PUT", headers: { "content-type": "application/pdf" }, body: bytes })).ok;
  return Boolean(sent && (await attachPdf(lesson, target.path)).ok);
}

export function ImportCourse({ base }: { base: string }) {
  const router = useRouter();
  const { busy, message, run } = useAdmin();
  async function load(sent: File) {
    const result = await run(async () => {
      const file = await sent.text().then((t) => JSON.parse(t) as CourseFile).catch(() => null);
      if (!file?.modules) return { ok: false, error: "Ce fichier n'est pas une formation Ayiti Digital." };
      const all = file.modules.flatMap((m) => m.lessons);
      const light = { ...file, modules: file.modules.map((m) => ({ ...m, lessons: m.lessons.map(({ title, body, quiz }) => ({ title, body, quiz })) })) };
      const saved = await importCourse(light);
      if (!saved.ok || !saved.lessons) return saved;
      for (const [i, id] of saved.lessons.entries()) {
        const { pdf, title } = all[i];
        if (pdf && !(await sendPdf(id, pdf).catch(() => false))) return { ok: false, error: `Le texte est enregistré, mais le PDF de « ${title} » n'est pas parti. Importez à nouveau le fichier.` };
      }
      return saved;
    }, "Formation importée, en brouillon.");
    if (result.ok) router.push(`${base}/formations/${result.id}`);
  }
  return (
    <div>
      <label className={`btn-line ${busy ? "pointer-events-none" : ""} has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-brand`}>
        {busy ? "Importation…" : "Importer une formation"}
        <input type="file" accept="application/json,.json" disabled={busy} className="sr-only" onChange={(e) => { const file = e.target.files?.[0]; if (file) load(file); e.target.value = ""; }} />
      </label>
      {message?.bad && <div className="mt-3"><Notice message={message} /></div>}
    </div>
  );
}
