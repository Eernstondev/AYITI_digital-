import Link from "next/link";
import { departments } from "@/lib/demo/taxonomy";
import type { Lang, Messages } from "@/lib/i18n";

export function DepartmentList({ lang, items, as: Title }: { lang: Lang; items: Messages["departments"]["items"]; as: "h2" | "h3" }) {
  return (
    <ul className="flex flex-col gap-10 sm:gap-12">
      {departments.map(({ slug, name }) => (
        <li key={slug} className="group relative">
          <Title className="text-4xl transition-colors group-hover:text-brand sm:text-6xl"><Link href={`/${lang}/departements/${slug}`} className="after:absolute after:inset-0">{name}</Link></Title>
          <p className="mt-2 text-lg text-body">{items[slug].short}</p>
        </li>
      ))}
    </ul>
  );
}
