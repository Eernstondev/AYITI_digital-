"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { categories as categoryList } from "@/lib/demo/taxonomy";
import type { Messages } from "@/lib/i18n";
import type { Filters } from "@/lib/types";

type Props = {
  filters: Filters;
  t: Messages["catalog"];
  categories: Messages["categories"];
  levels: Messages["levels"];
  languages: Messages["languages"];
};
type Select = { name: "category" | "price" | "level" | "language" | "sort"; label: string; first: string; options: string[][] };

export function CatalogFilters({ filters, t, categories, levels, languages }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const search = useRef<HTMLInputElement>(null);

  // Suit l'adresse (lien « Effacer », bouton Retour) sans gêner la frappe.
  useEffect(() => {
    if (search.current && document.activeElement !== search.current) search.current.value = filters.q;
  }, [filters.q]);

  const apply = (form: HTMLFormElement) => {
    const query = new URLSearchParams();
    new FormData(form).forEach((value, key) => { if (value) query.set(key, String(value)); });
    router.replace(query.size ? `${pathname}?${query}` : pathname, { scroll: false });
  };
  const main: Select[] = [
    { name: "category", label: t.category, first: t.any, options: categoryList.map((c) => [c, categories[c]]) },
    { name: "price", label: t.price, first: t.any, options: [["free", t.free], ["paid", t.paid], ["500", t.under500], ["1000", t.under1000]] },
  ];
  const more: Select[] = [
    { name: "level", label: t.level, first: t.any, options: Object.entries(levels) },
    { name: "language", label: t.language, first: t.any, options: Object.entries(languages) },
    { name: "sort", label: t.sort, first: t.byPopularity, options: [["recent", t.byDate]] },
  ];
  const field = ({ name, label, first, options }: Select) => (
    <label key={name} className="flex flex-col gap-1.5 text-sm">{label}
      <select name={name} key={filters[name]} defaultValue={filters[name]} className="field">
        <option value="">{first}</option>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </label>
  );

  return (
    <form action={pathname} onSubmit={(e) => { e.preventDefault(); apply(e.currentTarget); }}
      onChange={(e) => {
        const form = e.currentTarget;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => apply(form), (e.target as HTMLElement).tagName === "INPUT" ? 400 : 0);
      }}>
      <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr]">
        <label className="flex flex-col gap-1.5 text-sm">{t.search}
          <input ref={search} type="search" name="q" defaultValue={filters.q} placeholder={t.placeholder} className="field" />
        </label>
        {main.map(field)}
      </div>
      <details open={Boolean(filters.level || filters.language || filters.sort)} className="mt-4">
        <summary className="link inline-block py-2">{t.more}</summary>
        <div className="mt-2 grid gap-4 md:grid-cols-3">{more.map(field)}</div>
      </details>
    </form>
  );
}
