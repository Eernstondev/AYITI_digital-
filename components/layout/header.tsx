"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { Lang, Messages } from "@/lib/i18n";
import { LangSwitch } from "./lang-switch";
import { Logo } from "./logo";

export function Header({ lang, t }: { lang: Lang; t: Messages["nav"] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const links = [
    { href: `/${lang}/formations`, label: t.courses },
    { href: `/${lang}/departements`, label: t.departments },
    { href: `/${lang}/a-propos`, label: t.about },
    { href: `/${lang}/contact`, label: t.contact },
    { href: `/${lang}/connexion`, label: t.login },
  ];
  const items = links.map(({ href, label }) => (
    <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={pathname.startsWith(href) ? "page" : undefined}
      className="inline-flex min-h-11 items-center transition-colors hover:text-brand aria-[current=page]:text-brand">{label}</Link>
  ));

  return (
    <header className="border-b border-ink" onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
      <div className="wrap flex h-20 items-center justify-between gap-2">
        <Logo lang={lang} />
        <nav aria-label="Navigation" className="hidden gap-9 text-[15px] font-medium lg:flex">{items}</nav>
        <div className="flex items-center gap-1">
          <LangSwitch lang={lang} label={t.language} />
          <button type="button" aria-expanded={open} aria-label={open ? t.close : t.menu} onClick={() => setOpen(!open)} className="-mr-2.5 grid size-11 cursor-pointer place-items-center lg:hidden">
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>
      {open && <nav aria-label="Navigation" className="wrap flex flex-col gap-1 pt-2 pb-6 font-head text-2xl lg:hidden">{items}</nav>}
    </header>
  );
}
