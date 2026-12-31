"use client";

import { type FormEvent, useState } from "react";
import { Field } from "@/components/forms/field";
import { joinDepartment } from "@/lib/actions/tickets";
import type { Messages } from "@/lib/i18n";
import type { DepartmentSlug } from "@/lib/types";

export function JoinForm({ department, t, auth, phone }: { department: DepartmentSlug; t: Messages["join"]; auth: Messages["auth"]; phone: string }) {
  const [state, setState] = useState<"rest" | "busy" | "sent" | "limit" | "error">("rest");
  const [name, setName] = useState("");
  const community = department === "community";
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = Object.fromEntries([...new FormData(e.currentTarget)].map(([key, value]) => [key, String(value)]));
    setName(form.first_name.trim());
    setState("busy");
    setState(await joinDepartment(department, form).catch(() => "error" as const));
  }
  if (state === "sent") return <p role="status" className="bg-brand p-6 font-serif text-xl leading-relaxed text-white sm:p-9 sm:text-2xl">{t.done.replace("{name}", name)}</p>;
  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={auth.firstName} name="first_name" autoComplete="given-name" pattern=".*\S.*" maxLength={60} required />
        <Field label={auth.lastName} name="last_name" autoComplete="family-name" pattern=".*\S.*" maxLength={60} required />
        <Field label={auth.email} name="email" type="email" autoComplete="email" required />
        <Field label={phone} name="phone" type="tel" autoComplete="tel" placeholder="+509" pattern="[+0-9 \(\)\-]{8,20}" title={auth.phoneHint} required />
      </div>
      <label className="flex flex-col gap-1.5 font-medium">{community ? t.communityMessage : t.message}
        <textarea name="message" rows={4} maxLength={2000} required={!community} className="field h-auto py-3 font-normal field-sizing-content" />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <button disabled={state === "busy"} className="btn min-h-14 text-lg">{community ? t.communitySubmit : t.submit}</button>
      {(state === "limit" || state === "error") && <p role="alert" className="bg-ink px-5 py-4 text-white">{t[state]}</p>}
    </form>
  );
}
