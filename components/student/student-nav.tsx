"use client";

import { Award, ClipboardCheck, GraduationCap, House, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LangSwitch } from "@/components/layout/lang-switch";
import { Logo } from "@/components/layout/logo";
import type { Lang, Messages } from "@/lib/i18n";

/** Menu latéral sur ordinateur, barre fixe en bas sur téléphone. */
export function StudentNav({ lang, t }: { lang: Lang; t: Messages["space"] }) {
  const pathname = usePathname();
  const items = [
    { path: "", label: t.home, icon: House },
    { path: "/formations", label: t.coursesShort, icon: GraduationCap },
    { path: "/resultats", label: t.results, icon: ClipboardCheck },
    { path: "/certificats", label: t.certificates, icon: Award },
    { path: "/profil", label: t.profile, icon: User },
  ];
  return (
    <div className="flex items-center justify-between border-b border-line bg-white p-4 lg:flex-col lg:items-stretch lg:justify-start lg:gap-8 lg:border-r lg:border-b-0 lg:p-5">
      <Logo lang={lang} name="AD Academy" />
      <nav aria-label={t.space} className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t border-line bg-white lg:static lg:flex lg:flex-col lg:gap-1 lg:border-0">
        {items.map(({ path, label, icon: Icon }) => {
          const href = `/${lang}/espace${path}`;
          return (
            <Link key={path} href={href} aria-current={pathname === href ? "page" : undefined}
              className="flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-body aria-[current=page]:text-brand lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-base lg:hover:bg-soft lg:aria-[current=page]:bg-soft">
              <Icon aria-hidden className="size-5" />{label}
            </Link>
          );
        })}
      </nav>
      <LangSwitch lang={lang} label={t.language} />
    </div>
  );
}
