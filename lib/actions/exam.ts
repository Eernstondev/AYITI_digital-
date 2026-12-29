"use server";

import { revalidatePath } from "next/cache";
import type { ExamState } from "@/lib/exam";
import { getSession } from "@/lib/supabase/server";

/** null : la demande n'a pas abouti, l'écran garde la question et propose de réessayer. */
async function call(name: string, values: Record<string, unknown>): Promise<ExamState | null> {
  const session = await getSession();
  if (!session) return null;
  const { data, error } = await session.supabase.rpc(name, values);
  if (error) console.error("Examen", name, error.message);
  return data as ExamState | null;
}

export const startExam = async (course: string) => call("start_exam", { p_course: course });
/** Une position de -1 ne répond à rien : elle demande seulement où en est l'examen. */
export const answerExam = async (attempt: string, position: number, choice: number | null) => call("answer_exam", { p_attempt: attempt, p_position: position, p_choice: choice });
export const leaveExam = async (attempt: string) => call("leave_exam", { p_attempt: attempt });

/** Certificat d'une formation sans examen. */
export async function claimCertificate(course: string): Promise<string | null> {
  const session = await getSession();
  if (!session) return null;
  const { data, error } = await session.supabase.rpc("claim_certificate", { p_course: course });
  if (error) console.error("Certificat", error.message);
  else revalidatePath("/[lang]/espace", "layout");
  return data;
}
