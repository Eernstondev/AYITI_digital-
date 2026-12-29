"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/layout/logo";
import type { Lang } from "@/lib/i18n";

const items = [["", "Vue d'ensemble"], ["/formations", "Formations"], ["/categories", "Catégories"], ["/etudiants", "Étudiants"], ["/paiements", "Paiements"], ["/certificats", "Certificats"]];

export function AdminNav({ lang }: { lang: Lang }) {
  const pathname = usePathname();
  return (
    <div className="flex flex-col gap-5 bg-ink p-5 text-white lg:gap-8">
      <Logo lang={lang} />
      <nav aria-label="Administration" className="flex gap-1 overflow-x-auto lg:flex-col">
        {items.map(([path, label]) => {
          const href = `/${lang}/admin${path}`;
          return <Link key={path} href={href} aria-current={(path ? pathname.startsWith(href) || (path === "/formations" && pathname.includes("/admin/lecons/")) : pathname === href) ? "page" : undefined} className="flex min-h-11 shrink-0 items-center px-3 text-neutral-300 hover:text-white aria-[current=page]:bg-white/10 aria-[current=page]:text-white">{label}</Link>;
        })}
      </nav>
    </div>
  );
}
