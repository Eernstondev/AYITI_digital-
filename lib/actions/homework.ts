"use server";

import { revalidatePath } from "next/cache";
import { act, fail, pick, type Result, text, whole } from "@/lib/act";
import { HOMEWORK_FILES } from "@/lib/homework";
import { getSession } from "@/lib/supabase/server";

const BUCKET = "devoirs";

// ---------- Formateur et administration

export async function addAssignment(course: string, name: string): Promise<Result> {
  const title = text(name, 140);
  if (!title) return fail("Écrivez un nom.");
  return act((db) => db.from("assignments").insert({ course_id: course, title }).select("id").single());
}

export async function saveAssignment(id: string, form: Record<string, string>): Promise<Result> {
  const title = text(form?.title, 140);
  const instructions = text(form?.instructions, 20_000);
  const file = text(form?.file, 300);
  const due = text(form?.due, 10);
  if (!title) return fail("Écrivez un nom.");
  if (!instructions && !file) return fail("Écrivez ce que l'étudiant doit faire, ou joignez un fichier.");
  if (file && !file.startsWith(`${id}/consigne/`)) return fail("Envoyez à nouveau le fichier.");
  if (due && !/^\d{4}-\d{2}-\d{2}$/.test(due)) return fail("La date n'est pas valable.");
  // Midi en Haïti : le jour reste le bon toute l'année.
  return act((db) => db.from("assignments").update({ title, instructions, file_path: file || null, due_at: due ? `${due}T12:00:00-05:00` : null, is_required: form.required === "on", ...(form.kind && { kind: pick(form.kind, ["exercise", "project"]) }) }).eq("id", id).select("id").single());
}

/** Joint la consigne envoyée pendant l'importation d'une formation. */
export async function attachInstructions(id: string, path: string): Promise<Result> {
  if (!text(path, 300).startsWith(`${id}/consigne/`)) return fail("Envoyez à nouveau le fichier.");
  return act((db) => db.from("assignments").update({ file_path: path }).eq("id", id).select("id").single());
}

export async function deleteAssignment(id: string): Promise<Result> {
  return act((db) => db.from("assignments").delete().eq("id", id).select("id").single());
}

export async function gradeSubmission(id: string, accept: boolean, form: Record<string, string>): Promise<Result> {
  const grade = form?.grade ? whole(form.grade, 0, 100) : null;
  if (form?.grade && grade === null) return fail("La note va de 0 à 100.");
  if (!accept && !text(form?.feedback, 5000)) return fail("Expliquez à l'étudiant ce qu'il doit reprendre.");
  return act((db) => db.rpc("grade_submission", { p_submission: id, p_accept: accept === true, p_grade: grade, p_feedback: text(form?.feedback, 5000) }), { "22023": "Donnez une note sur 100 : elle compte dans la note finale." });
}

// ---------- Étudiant

export async function submitHomework(id: string, body: string, file: { path: string; name: string } | null): Promise<boolean> {
  const session = await getSession();
  if (!session) return false;
  const { error } = await session.supabase.rpc("submit_assignment", { p_assignment: id, p_body: text(body, 20_000), p_file: file?.path ?? null, p_name: file?.name ?? null });
  if (error) console.error("Devoir", error.message);
  else revalidatePath("/[lang]/espace", "layout");
  return !error;
}

/** Adresse d'envoi à usage unique. La base vérifie que la personne a le droit d'écrire à cet endroit. */
export async function homeworkAddress(id: string, name: string, forStudents: boolean): Promise<{ url: string; path: string } | null> {
  const session = await getSession();
  const extension = text(name, 300).split(".").pop()!.toLowerCase();
  if (!session || !HOMEWORK_FILES.split(",").includes(`.${extension}`)) return null;
  const path = `${id}/${forStudents === true ? "consigne" : session.id}/${Date.now()}.${extension}`;
  const { data, error } = await session.supabase.storage.from(BUCKET).createSignedUploadUrl(path);
  if (error) console.error("Envoi d'un devoir", error.message);
  return data && { url: data.signedUrl, path };
}
