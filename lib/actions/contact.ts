"use server";

import { getVisitor } from "@/lib/supabase/visitor";

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

export async function sendMessage(form: Record<string, string>): Promise<"sent" | "limit" | "error"> {
  // Case cachée : une personne ne la voit pas, un robot la remplit.
  if (text(form?.website, 10)) return "sent";
  const supabase = getVisitor();
  const { error } = supabase
    ? await supabase.rpc("send_message", { p_name: text(form?.name, 120), p_email: text(form?.email, 254), p_message: text(form?.message, 5000) })
    : { error: { message: "base non configurée" } };
  if (!error) return "sent";
  if (error.message === "TOO_MANY_MESSAGES") return "limit";
  console.error("Contact", error.message);
  return "error";
}
