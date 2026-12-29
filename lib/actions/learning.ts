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
}

export async function finishLesson(id: string, lang: string): Promise<boolean> {
  const saved = await save({ lesson_id: String(id), completed_at: new Date().toISOString() });
  if (saved && isLang(lang)) revalidatePath(`/${lang}/espace`, "layout");
  return saved;
}
