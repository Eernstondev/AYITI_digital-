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
  ];
  const home = pathname === `/${lang}`;
  const items = links.map(({ href, label }) => (
    <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={pathname.startsWith(href) ? "page" : undefined}
      className="inline-flex min-h-11 items-center decoration-2 underline-offset-8 hover:underline aria-[current=page]:underline">{label}</Link>
  ));

  const login = <Link href={`/${lang}/connexion`} onClick={() => setOpen(false)} className={`inline-flex min-h-11 items-center justify-center border border-current px-6 transition-colors ${home ? "hover:bg-white hover:text-brand" : "hover:bg-ink hover:text-white"}`}>{t.login}</Link>;

  return (
    <header className={home ? "bg-brand text-white [&_:focus-visible]:outline-white" : "border-b border-line"} onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
      <div className="wrap flex h-20 items-center justify-between gap-2">
        <Logo lang={lang} />
        <nav aria-label="Navigation" className="hidden items-center gap-9 text-[15px] font-medium lg:flex">{items}{login}</nav>
        <button type="button" aria-expanded={open} aria-label={open ? t.close : t.menu} onClick={() => setOpen(!open)} className="-mr-2.5 grid size-11 cursor-pointer place-items-center lg:hidden">
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>
      {open && <nav aria-label="Navigation" className="wrap flex flex-col gap-1 pt-2 pb-6 text-xl lg:hidden">{items}<div className="mt-4 grid">{login}</div></nav>}
    </header>
  );
}
