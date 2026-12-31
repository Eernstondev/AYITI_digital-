"use server";

import { revalidatePath } from "next/cache";
import { isLang } from "@/lib/langs";
import { getSession } from "@/lib/supabase/server";

/** Note la leçon ouverte, ou finie. La base refuse une leçon d'une formation non ouverte. */
async function save(values: { lesson_id: string; completed_at?: string }) {
  const session = await getSession();
  if (!session) return false;
  const { error } = await session.supabase.from("lesson_progress").upsert({ user_id: session.id, ...values }, { onConflict: "user_id,lesson_id" });
  if (error) console.error("Progression", error.message);
  return !error;
}

export async function openLesson(id: string) {
  await save({ lesson_id: String(id) });
  // Ses réponses sont à l'écran : elles ne sont plus nouvelles.
  await (await getSession())?.supabase.rpc("see_answers", { p_lesson: String(id) });
}

/** `answers` : premières réponses au quiz. Elles donnent la note, calculée par la base. */
export async function finishLesson(id: string, lang: string, answers: number[]): Promise<boolean> {
  if (Array.isArray(answers) && answers.length) {
    const session = await getSession();
    const { error } = session ? await session.supabase.rpc("save_quiz", { p_lesson: String(id), p_answers: answers.slice(0, 20).map(Number) }) : { error: { message: "session finie" } };
    if (error) {
      console.error("Quiz", error.message);
      return false;
    }
  }
  const saved = await save({ lesson_id: String(id), completed_at: new Date().toISOString() });
  if (saved && isLang(lang)) revalidatePath(`/${lang}/espace`, "layout");
  return saved;
}
