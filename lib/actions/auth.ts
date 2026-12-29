"use server";

import { redirect } from "next/navigation";
import { isLang } from "@/lib/langs";
import { getSupabase } from "@/lib/supabase/server";

export type AuthError = "exists" | "credentials" | "unconfirmed" | "code" | "weak" | "limit" | "email" | "mail" | "error";
export type AuthResult = { ok: true } | { ok: false; error: AuthError };

const errors: Record<string, AuthError> = {
  invalid_credentials: "credentials",
  email_not_confirmed: "unconfirmed",
  otp_expired: "code",
  weak_password: "weak",
  same_password: "weak",
  over_email_send_rate_limit: "limit",
  over_request_rate_limit: "limit",
  email_address_invalid: "email",
  email_address_not_authorized: "mail",
  unexpected_failure: "mail",
  user_already_exists: "exists",
  email_exists: "exists",
};
function result(error: { code?: string; message: string } | null): AuthResult {
  if (!error) return { ok: true };
  const known = errors[error.code ?? ""];
  if (!known || known === "mail") console.error("Compte", error.code, error.message);
  return { ok: false, error: known ?? "error" };
}
const unavailable: AuthResult = { ok: false, error: "error" };
const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

export async function signUp(form: Record<string, string>): Promise<AuthResult> {
  const supabase = await getSupabase();
  const [first_name, last_name, country] = [form?.first_name, form?.last_name, form?.country].map((v) => text(v, 60));
  const phone = text(form?.phone, 20);
  if (!supabase || !first_name || !last_name || phone.length < 8 || form.terms !== "on") return unavailable;
  const { data, error } = await supabase.auth.signUp({
    email: text(form.email, 254),
    password: String(form.password ?? ""),
    options: { data: { terms_accepted_at: new Date().toISOString(), first_name, last_name, phone, country, locale: isLang(form.locale) ? form.locale : "fr" } },
  });
  // Supabase répond sans erreur quand l'e-mail a déjà un compte confirmé, mais sans identité.
  if (!error && data.user?.identities?.length === 0) return { ok: false, error: "exists" };
  return result(error);
}

export async function verifyCode(email: string, token: string): Promise<AuthResult> {
  const supabase = await getSupabase();
  if (!supabase) return unavailable;
  return result((await supabase.auth.verifyOtp({ email: text(email, 254), token: text(token, 8), type: "email" })).error);
}

export async function resendCode(email: string): Promise<AuthResult> {
  const supabase = await getSupabase();
  if (!supabase) return unavailable;
  return result((await supabase.auth.resend({ type: "signup", email: text(email, 254) })).error);
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  const supabase = await getSupabase();
  if (!supabase) return unavailable;
  return result((await supabase.auth.signInWithPassword({ email: text(email, 254), password: String(password) })).error);
}

export async function requestReset(email: string): Promise<AuthResult> {
  const supabase = await getSupabase();
  if (!supabase) return unavailable;
  return result((await supabase.auth.resetPasswordForEmail(text(email, 254))).error);
}

export async function resetPassword(email: string, token: string, password: string): Promise<AuthResult> {
  const supabase = await getSupabase();
  if (!supabase) return unavailable;
  if (String(password).length < 8) return { ok: false, error: "weak" };
  const checked = await supabase.auth.verifyOtp({ email: text(email, 254), token: text(token, 8), type: "recovery" });
  if (checked.error) return result(checked.error);
  return result((await supabase.auth.updateUser({ password: String(password) })).error);
}

export async function signOut(lang: string) {
  await (await getSupabase())?.auth.signOut({ scope: "local" });
  redirect(`/${isLang(lang) ? lang : "fr"}`);
}
