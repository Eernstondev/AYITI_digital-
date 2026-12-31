import Link from "next/link";
import type { Lang, Messages } from "@/lib/i18n";
import { site } from "@/lib/site";
import { LangSwitch } from "./lang-switch";

export function Footer({ lang, m }: { lang: Lang; m: Messages }) {
  const linkClass = "inline-flex min-h-11 items-center transition-colors hover:text-brand active:text-brand";
  const pages = [["formations", m.nav.courses], ["parcours", m.paths.nav], ["departements", m.nav.departments], ["a-propos", m.nav.about], ["contact", m.nav.contact], ["conditions", m.footer.terms], ["confidentialite", m.footer.privacy]];
  return (
    <footer className="text-[15px] text-body">
      <div className="wrap flex flex-col gap-4 pt-10 pb-10 lg:gap-2">
        <span aria-hidden className="mark mb-6" />
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <p lang="ht" className="font-serif text-[1.35rem] text-brand sm:text-2xl">Ansanm pou yon Ayiti dijital.</p>
          <ul className="grid grid-cols-2 gap-x-7 sm:flex sm:flex-wrap">
            {pages.map(([path, label]) => <li key={path}><Link href={`/${lang}/${path}`} className={linkClass}>{label}</Link></li>)}
            {site.socials.map((s) => <li key={s.url}><a href={s.url} className={linkClass}>{s.name}</a></li>)}
          </ul>
        </div>
        <div className="flex flex-col gap-3 lg:flex-row-reverse lg:items-center lg:justify-between">
          <LangSwitch lang={lang} label={m.nav.language} footer />
          <p className="text-sm leading-relaxed sm:text-[15px]">© {site.launchYear} Ayiti Digital. {m.footer.launch}<br className="sm:hidden" /> {m.footer.credit} <strong className="font-semibold text-ink">URBVEC ATELIER</strong></p>
        </div>
      </div>
    </footer>
  );
}
