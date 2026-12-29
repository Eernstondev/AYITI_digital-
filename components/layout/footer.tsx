import Link from "next/link";
import type { Lang, Messages } from "@/lib/i18n";
import { site } from "@/lib/site";
import { LangSwitch } from "./lang-switch";

export function Footer({ lang, m }: { lang: Lang; m: Messages }) {
  const linkClass = "inline-flex min-h-11 items-center transition-colors hover:text-ink active:text-ink";
  const pages = [["formations", m.nav.courses], ["departements", m.nav.departments], ["a-propos", m.nav.about]];
  return (
    <footer className="bg-brand text-white [&_:focus-visible]:outline-white">
      <div className="wrap pt-16 pb-8 sm:pt-24 lg:pt-32">
        <p lang="ht" className="text-[15vw] leading-[0.95] font-bold tracking-[-0.05em] text-balance sm:text-[clamp(3.6rem,9vw,7rem)]">Ansanm pou yon Ayiti dijital.</p>
        <p className="mt-10 text-xl sm:mt-14 sm:text-2xl">{m.footer.question} <Link href={`/${lang}/contact`} className={`${linkClass} font-bold`}>{m.footer.write}</Link></p>
        <div className="mt-12 flex flex-col gap-8 text-lg sm:mt-20 lg:flex-row lg:items-center lg:justify-between">
          <ul className="flex flex-col sm:flex-row sm:flex-wrap sm:gap-x-8">
            {pages.map(([path, label]) => <li key={path}><Link href={`/${lang}/${path}`} className={linkClass}>{label}</Link></li>)}
            {site.socials.map((s) => <li key={s.url}><a href={s.url} className={linkClass}>{s.name}</a></li>)}
          </ul>
          <LangSwitch lang={lang} label={m.nav.language} footer />
        </div>
        <p className="mt-10 text-sm">© {site.launchYear} Ayiti Digital. {m.footer.launch}</p>
      </div>
    </footer>
  );
}
