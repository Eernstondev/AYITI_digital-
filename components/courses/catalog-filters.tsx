"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { categories as categoryList } from "@/lib/demo/taxonomy";
import type { Messages } from "@/lib/i18n";
import type { Filters } from "@/lib/types";

type Props = {
  filters: Filters;
  t: Messages["catalog"];
  example: string;
  categories: Messages["categories"];
  levels: Messages["levels"];
  languages: Messages["languages"];
};
type Select = { name: "category" | "price" | "level" | "language" | "sort"; label: string; first: string; options: string[][] };

export function CatalogFilters({ filters, t, example, categories, levels, languages }: Props) {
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
    <label key={name} className="flex items-baseline gap-2.5">{label}
      <select name={name} key={filters[name]} defaultValue={filters[name]} className="min-h-11 max-w-full min-w-0 cursor-pointer field-sizing-content bg-transparent font-bold text-brand">
        <option value="">{first}</option>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </label>
  );

  return (
    <form action={pathname} className="mt-8 sm:mt-10" onSubmit={(e) => { e.preventDefault(); apply(e.currentTarget); }}
      onChange={(e) => {
        const form = e.currentTarget;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => apply(form), (e.target as HTMLElement).tagName === "INPUT" ? 400 : 0);
      }}>
      <div className="bar flex text-[11vw] has-[input:focus-visible]:bg-ink sm:text-[clamp(2.6rem,6vw,5rem)]">
        <input ref={search} type="search" name="q" defaultValue={filters.q} placeholder={example} aria-label={t.search} autoComplete="off" enterKeyHint="search"
          className="h-[1.9em] min-w-0 flex-1 bg-transparent px-[0.35em] font-bold tracking-[-0.045em] caret-white outline-none placeholder:text-white/75" />
        <button aria-label={t.search} className="grid w-[1.9em] shrink-0 cursor-pointer place-items-center bg-ink transition-colors hover:bg-neutral-700 active:bg-neutral-700"><Search aria-hidden className="size-[0.55em]" /></button>
      </div>
      <div className="inset mt-6 text-lg">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:gap-x-10">{main.map(field)}</div>
        <details open={Boolean(filters.level || filters.language || filters.sort)}>
          <summary className="inline-flex min-h-11 items-center text-body transition-colors hover:text-brand">{t.more}</summary>
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:gap-x-10">{more.map(field)}</div>
        </details>
      </div>
    </form>
  );
}
