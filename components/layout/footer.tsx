import Link from "next/link";
import type { Lang, Messages } from "@/lib/i18n";
import { site } from "@/lib/site";

export function Footer({ lang, m }: { lang: Lang; m: Messages }) {
  const linkClass = "inline-flex min-h-11 items-center hover:text-navy";
  return (
    <footer className="wrap">
      <div className="flex flex-col gap-4 border-t border-line py-10 text-[15px] text-body md:flex-row md:items-center md:justify-between">
        <p>© {site.launchYear} Ayiti Digital. <span lang="ht">Ansanm pou yon Ayiti dijital.</span></p>
        <ul className="flex flex-wrap gap-x-7">
          <li><Link href={`/${lang}/a-propos`} className={linkClass}>{m.nav.about}</Link></li>
          <li><Link href={`/${lang}/contact`} className={linkClass}>{m.nav.contact}</Link></li>
          {site.socials.map((s) => <li key={s.url}><a href={s.url} className={linkClass}>{s.name}</a></li>)}
        </ul>
      </div>
    </footer>
  );
}
