"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { Lang, Messages } from "@/lib/i18n";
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
    <header className="sticky top-0 z-20 bg-white lg:static" onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
      <div className="wrap flex h-16 lg:h-20 items-center justify-between gap-2">
        <Logo lang={lang} />
        <nav aria-label="Navigation" className="hidden items-center gap-8 lg:flex">{items}</nav>
        <button type="button" aria-expanded={open} aria-label={open ? t.close : t.menu} onClick={() => setOpen(!open)} className="-mr-2.5 grid size-11 cursor-pointer place-items-center lg:hidden">
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>
      {open && <nav aria-label="Navigation" className="absolute inset-x-0 top-full flex h-[calc(100dvh-4rem)] flex-col gap-2 overflow-y-auto bg-white px-6 pt-8 pb-10 text-[2.4rem] leading-tight font-bold tracking-[-0.04em] lg:hidden">{items}</nav>}
    </header>
  );
}
