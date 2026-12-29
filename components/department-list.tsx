import Link from "next/link";
import { departments } from "@/lib/demo/taxonomy";
import type { Lang, Messages } from "@/lib/i18n";

export function DepartmentList({ lang, items, as: Title }: { lang: Lang; items: Messages["departments"]["items"]; as: "h2" | "h3" }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {departments.map(({ slug, name, tint }) => (
        <li key={slug} className={`group relative flex min-h-36 flex-col justify-between gap-6 rounded-md p-6 lg:min-h-52 lg:p-8 ${tint}`}>
          <Title className="text-2xl"><Link href={`/${lang}/departements/${slug}`} className="underline-offset-8 group-hover:underline group-hover:decoration-1 after:absolute after:inset-0">{name}</Link></Title>
          <p>{items[slug].short}</p>
        </li>
      ))}
    </ul>
  );
}
