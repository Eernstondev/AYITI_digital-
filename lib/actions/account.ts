"use server";

import { revalidatePath } from "next/cache";
import { isLang } from "@/lib/langs";
import { getSession } from "@/lib/supabase/server";

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

export async function saveProfile(form: Record<string, string>, lang: string): Promise<boolean> {
  const session = await getSession();
  const profile = { first_name: text(form?.first_name, 60), last_name: text(form?.last_name, 60), phone: text(form?.phone, 20), country: text(form?.country, 60) };
  if (!session || !isLang(lang) || !profile.first_name || !profile.last_name) return false;
  const { error } = await session.supabase.from("profiles").update(profile).eq("id", session.id);
  if (error) console.error("Profil", error.message);
  else revalidatePath(`/${lang}/espace`, "layout");
  return !error;
}

/** Inscrit l'étudiant à une formation gratuite. La base refuse une formation payante. */
export async function joinFreeCourse(slug: string): Promise<boolean> {
  const session = await getSession();
  if (!session) return false;
  const { data: course } = await session.supabase.from("courses").select("id").eq("slug", text(slug, 120)).maybeSingle();
  if (!course) return false;
  const { error } = await session.supabase.rpc("enroll", { p_course: course.id });
  if (error) console.error("Inscription", error.message);
  return !error;
}
