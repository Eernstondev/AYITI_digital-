"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type Lang, langNames, langs } from "@/lib/langs";

export function LangSwitch({ lang, label }: { lang: Lang; label: string }) {
  const rest = usePathname().split("/").slice(2).join("/");
  return (
    <div role="group" aria-label={label} className="flex text-sm">
      {langs.map((l) => (
        <Link key={l} href={`/${l}${rest ? `/${rest}` : ""}`} hrefLang={l} aria-label={langNames[l]} aria-current={l === lang ? "true" : undefined}
          onClick={() => { document.cookie = `lang=${l};path=/;max-age=31536000;samesite=lax`; }}
          className="grid h-11 min-w-9 place-items-center text-body uppercase hover:text-navy aria-[current=true]:font-medium aria-[current=true]:text-navy">{l}</Link>
      ))}
    </div>
  );
}
