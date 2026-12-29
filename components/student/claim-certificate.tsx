"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { claimCertificate } from "@/lib/actions/exam";
import type { Lang, Messages } from "@/lib/i18n";

export function ClaimCertificate({ course, lang, t, className }: { course: string; lang: Lang; t: Messages["exam"]; className: string }) {
  const router = useRouter();
  const [state, setState] = useState<"rest" | "busy" | "error">("rest");
  async function claim() {
    setState("busy");
    const number = await claimCertificate(course).catch(() => null);
    if (number) router.push(`/${lang}/certificat/${number}`);
    else setState("error");
  }
  return (
    <button type="button" disabled={state === "busy"} onClick={claim} className={className}>
      <span className="block font-serif text-xl">{state === "error" ? t.claimError : t.allDone}</span>
      <span className="mt-2 block text-[9vw] leading-none font-bold tracking-[-0.045em] sm:text-6xl">{state === "busy" ? t.wait : t.claim}</span>
    </button>
  );
}
