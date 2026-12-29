import Link from "next/link";
import { departments } from "@/lib/demo/taxonomy";
import type { Lang, Messages } from "@/lib/i18n";

export function DepartmentList({ lang, items }: { lang: Lang; items: Messages["departments"]["items"] }) {
  return (
    <ul className="flex flex-col gap-9 sm:gap-12">
      {departments.map(({ slug, name }) => (
        <li key={slug} className="group relative">
          <h2 className="text-[10vw] leading-none tracking-[-0.045em] sm:text-6xl"><Link href={`/${lang}/departements/${slug}`} className="text-brand transition-colors group-hover:text-ink after:absolute after:inset-0">{name}</Link></h2>
          <p className="mt-2 font-serif text-xl sm:text-2xl">{items[slug].short}</p>
        </li>
      ))}
    </ul>
  );
}
