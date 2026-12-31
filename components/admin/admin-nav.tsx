"use client";

import { ArrowUpRight, Award, CalendarDays, ClipboardList, GraduationCap, House, Mail, MessageCircleQuestion, Tags, UserCog, UserPlus, Users, Wallet } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/layout/logo";
import type { Lang } from "@/lib/i18n";

const instructorItems = [
  { path: "", label: "Mes cours", icon: GraduationCap },
  { path: "/devoirs", label: "Devoirs", icon: ClipboardList },
  { path: "/questions", label: "Questions", icon: MessageCircleQuestion },
];
const adminItems = [
  { path: "", label: "Accueil", icon: House },
  { path: "/formations", label: "Formations", icon: GraduationCap },
  { path: "/communaute", label: "Communauté", icon: CalendarDays },
  { path: "/demandes", label: "Demandes", icon: UserPlus },
  { path: "/devoirs", label: "Devoirs", icon: ClipboardList },
  { path: "/questions", label: "Questions", icon: MessageCircleQuestion },
  { path: "/etudiants", label: "Étudiants", icon: Users },
  { path: "/paiements", label: "Paiements", icon: Wallet },
  { path: "/certificats", label: "Certificats", icon: Award },
  { path: "/categories", label: "Catégories", icon: Tags },
  { path: "/messages", label: "Messages", icon: Mail },
];

/** Colonne noire sur ordinateur, barre fixe en bas sur téléphone. */
export function AdminNav({ lang, area = "admin", team = false }: { lang: Lang; area?: "admin" | "formateur"; team?: boolean }) {
  const pathname = usePathname();
  const base = `/${lang}/${area}`;
  const items = area === "formateur" ? instructorItems : team ? [...adminItems, { path: "/equipe", label: "Équipe", icon: UserCog }] : adminItems;
  const home = area === "formateur" ? "" : "/formations";
  return (
    <div className="flex items-center justify-between bg-ink px-5 py-3 text-white lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:justify-start lg:gap-10 lg:p-6 [&_:focus-visible]:outline-white">
      <Logo lang={lang} />
      <nav aria-label={area === "formateur" ? "Espace formateur" : "Administration"} className="fixed inset-x-0 bottom-0 z-10 flex overflow-x-auto bg-ink pb-[env(safe-area-inset-bottom)] lg:static lg:flex-col lg:gap-1 lg:pb-0">
        {items.map(({ path, label, icon: Icon }) => {
          const href = `${base}${path}`;
          const inCourse = path === home && ["/formations", "/lecons"].some((p) => pathname.startsWith(`${base}${p}`));
          const active = inCourse || (path ? pathname.startsWith(href) : pathname === href);
          return (
            <Link key={path} href={href} aria-current={active ? "page" : undefined}
              className="flex min-h-16 min-w-20 flex-1 flex-col items-center justify-center gap-1 text-[0.65rem] font-medium text-neutral-400 transition-colors hover:text-white aria-[current=page]:bg-brand aria-[current=page]:text-white lg:min-h-12 lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-base">
              <Icon aria-hidden className="size-5 shrink-0" />{label}
            </Link>
          );
        })}
      </nav>
      <div className="flex gap-5 text-sm text-neutral-300 lg:mt-auto lg:flex-col lg:gap-1 lg:text-base">
        <Link href={`/${lang}`} className="inline-flex min-h-11 items-center gap-1.5 hover:text-white">Voir le site<ArrowUpRight aria-hidden className="size-4" /></Link>
        <Link href={`/${lang}/espace`} className="inline-flex min-h-11 items-center gap-1.5 hover:text-white">Mon espace<ArrowUpRight aria-hidden className="size-4" /></Link>
      </div>
    </div>
  );
}
