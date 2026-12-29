"use client";

import { type FormEvent, useState } from "react";
import { Field } from "@/components/forms/field";
import { saveProfile } from "@/lib/actions/account";
import type { Lang, Messages } from "@/lib/i18n";

type Profile = { first_name: string; last_name: string; phone: string; country: string; email: string };

export function ProfileForm({ m, lang, profile }: { m: { auth: Messages["auth"]; space: Messages["space"] }; lang: Lang; profile: Profile }) {
  const [state, setState] = useState<"rest" | "busy" | "saved" | "error">("rest");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = Object.fromEntries([...new FormData(e.currentTarget)].map(([key, value]) => [key, String(value)]));
    setState("busy");
    setState((await saveProfile(form, lang).catch(() => false)) ? "saved" : "error");
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <p className="text-body [overflow-wrap:anywhere]">{profile.email}</p>
      <Field label={m.auth.firstName} name="first_name" autoComplete="given-name" defaultValue={profile.first_name} maxLength={60} required />
      <Field label={m.auth.lastName} name="last_name" autoComplete="family-name" defaultValue={profile.last_name} maxLength={60} required />
      <Field label={m.auth.phone} name="phone" type="tel" autoComplete="tel" defaultValue={profile.phone} pattern="[+0-9 \(\)\-]{8,20}" title={m.auth.phoneHint} required />
      <Field label={m.auth.country} name="country" autoComplete="country-name" defaultValue={profile.country} maxLength={60} required />
      <button disabled={state === "busy"} className="btn">{state === "busy" ? m.auth.wait : m.space.save}</button>
      <p role="status" className="min-h-6">{state === "saved" ? m.space.saved : state === "error" ? m.auth.errors.error : ""}</p>
    </form>
  );
}
