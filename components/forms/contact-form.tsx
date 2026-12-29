"use client";

import { type FormEvent, useState } from "react";
import { sendMessage } from "@/lib/actions/contact";
import type { Messages } from "@/lib/i18n";

export function ContactForm({ t }: { t: Messages["contact"] }) {
  const [state, setState] = useState<"rest" | "busy" | "sent" | "limit" | "error">("rest");
  const line = "flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4";
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = Object.fromEntries([...new FormData(e.currentTarget)].map(([key, value]) => [key, String(value)]));
    setState("busy");
    setState(await sendMessage(form).catch(() => "error" as const));
  }
  if (state === "sent") return <p role="status" className="bg-brand p-6 text-white sm:p-9">{t.done}</p>;
  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <label className={line}><span className="shrink-0">{t.name}</span><input name="name" autoComplete="name" required maxLength={120} className="field sm:text-xl" /></label>
      <label className={line}><span className="shrink-0">{t.email}</span><input name="email" type="email" autoComplete="email" required className="field sm:text-xl" /></label>
      <label className="flex flex-col gap-2">{t.message}<textarea name="message" required minLength={5} maxLength={5000} rows={6} className="field h-auto py-3 sm:text-xl" /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <button disabled={state === "busy"} className="btn min-h-14 font-sans text-lg">{t.submit}</button>
      {(state === "limit" || state === "error") && <p role="alert" className="bg-ink px-5 py-4 font-sans text-base text-white">{t[state]}</p>}
    </form>
  );
}
