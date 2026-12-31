"use server";

import { revalidatePath } from "next/cache";
import { act, fail, type Result, text } from "@/lib/act";
import { getSession } from "@/lib/supabase/server";

export async function askQuestion(lesson: string, question: string): Promise<"ok" | "limit" | "error"> {
  const session = await getSession();
  if (!session) return "error";
  const { error } = await session.supabase.rpc("ask_question", { p_lesson: String(lesson), p_question: text(question, 2000) });
  if (error?.message.includes("TOO_MANY_QUESTIONS")) return "limit";
  if (error) console.error("Question", error.message);
  else revalidatePath("/[lang]/espace/cours/[slug]/[lesson]", "page");
  return error ? "error" : "ok";
}

export async function answerQuestion(id: string, form: Record<string, string>): Promise<Result> {
  const answer = text(form.answer, 5000);
  if (!answer) return fail("Écrivez votre réponse.");
  return act((db) => db.rpc("answer_question", { p_question: String(id), p_answer: answer, p_shared: form.shared === "on" }));
}
