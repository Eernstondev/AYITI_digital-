import Link from "next/link";
import type { Lang, Messages } from "@/lib/i18n";
import { site } from "@/lib/site";
import { LangSwitch } from "./lang-switch";
import { Logo } from "./logo";

export function Footer({ lang, m }: { lang: Lang; m: Messages }) {
  const linkClass = "inline-flex min-h-11 items-center transition-colors hover:text-red-400";
  const pages = [["formations", m.nav.courses], ["departements", m.nav.departments], ["a-propos", m.nav.about], ["contact", m.nav.contact]];
  return (
    <footer className="bg-ink text-white [&_:focus-visible]:outline-white">
      <div className="wrap flex flex-col gap-8 py-14 md:flex-row md:items-end md:justify-between">
        <div>
          <Logo lang={lang} />
          <p lang="ht" className="mt-1 text-neutral-300">Ansanm pou yon Ayiti dijital.</p>
          <p className="mt-6 text-sm text-neutral-300">© {site.launchYear} Ayiti Digital. {m.footer.launch}</p>
        </div>
        <div className="flex flex-col gap-2 md:items-end">
          <ul className="grid grid-cols-2 gap-x-7 sm:flex sm:flex-wrap">
            {pages.map(([path, label]) => <li key={path}><Link href={`/${lang}/${path}`} className={linkClass}>{label}</Link></li>)}
            {site.socials.map((s) => <li key={s.url}><a href={s.url} className={linkClass}>{s.name}</a></li>)}
          </ul>
          <LangSwitch lang={lang} label={m.nav.language} footer />
        </div>
      </div>
    </footer>
  );
}
