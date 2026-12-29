"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type Lang, langNames, langs } from "@/lib/langs";

export function LangSwitch({ lang, label, footer = false }: { lang: Lang; label: string; footer?: boolean }) {
  const rest = usePathname().split("/").slice(2).join("/");
  return (
    <div role="group" aria-label={label} className={footer ? "flex gap-7" : "flex text-sm"}>
      {langs.map((l) => (
        <Link key={l} href={`/${l}${rest ? `/${rest}` : ""}`} hrefLang={l} aria-label={langNames[l]} aria-current={l === lang ? "true" : undefined}
          onClick={() => { document.cookie = `lang=${l};path=/;max-age=31536000;samesite=lax`; }}
          className={footer
            ? "inline-flex min-h-11 items-center transition-colors hover:text-brand active:text-brand aria-[current=true]:font-semibold aria-[current=true]:text-ink"
            : "grid h-11 min-w-9 place-items-center text-body uppercase hover:text-ink aria-[current=true]:font-medium aria-[current=true]:text-ink"}>{footer ? langNames[l] : l}</Link>
      ))}
    </div>
  );
}
