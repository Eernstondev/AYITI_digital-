import Link from "next/link";
import { departments } from "@/lib/demo/taxonomy";
import type { Lang, Messages } from "@/lib/i18n";

export function DepartmentList({ lang, items, as: Title }: { lang: Lang; items: Messages["departments"]["items"]; as: "h2" | "h3" }) {
  return (
    <ul className="grid border-t border-l border-line sm:grid-cols-2 lg:grid-cols-3">
      {departments.map(({ slug, name }) => (
        <li key={slug} className="group relative flex min-h-36 flex-col justify-between gap-6 border-r border-b border-line p-6 transition-colors hover:bg-brand hover:text-white lg:min-h-52 lg:p-8">
          <Title className="text-2xl lg:text-[1.75rem]"><Link href={`/${lang}/departements/${slug}`} className="after:absolute after:inset-0">{name}</Link></Title>
          <p className="text-body transition-colors group-hover:text-white">{items[slug].short}</p>
        </li>
      ))}
    </ul>
  );
}
