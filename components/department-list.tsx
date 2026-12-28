import Link from "next/link";
import { departments } from "@/lib/demo/taxonomy";
import type { Lang, Messages } from "@/lib/i18n";

export function DepartmentList({ lang, items, as: Title }: { lang: Lang; items: Messages["departments"]["items"]; as: "h2" | "h3" }) {
  return (
    <ul className="grid gap-x-16 sm:grid-cols-2">
      {departments.map(({ slug, name }) => (
        <li key={slug} className="relative border-t border-line py-7 transition-colors hover:border-navy">
          <Title className="text-2xl"><Link href={`/${lang}/departements/${slug}`} className="after:absolute after:inset-0">{name}</Link></Title>
          <p className="mt-1.5 text-body">{items[slug].short}</p>
        </li>
      ))}
    </ul>
  );
}
