"use client";

import { useState } from "react";
import { Table } from "@/components/ui/table";
import { formatPrice } from "@/lib/format";

type Row = { slug: string; title: string; category: string; price: number };

export function CourseManager({ courses }: { courses: Row[] }) {
  const [query, setQuery] = useState("");
  const [hidden, setHidden] = useState<string[]>([]);
  const toggle = (slug: string) => setHidden((now) => (now.includes(slug) ? now.filter((s) => s !== slug) : [...now, slug]));
  const shown = courses.filter((c) => c.title.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="flex flex-col gap-5">
      <label className="flex max-w-sm flex-col gap-1.5 font-medium">Rechercher une formation<input type="search" value={query} onChange={(e) => setQuery(e.target.value)} className="field" /></label>
      <Table head={["Formation", "Catégorie", "Prix", "Statut", "Action"]} rows={shown.map((c) => {
        const published = !hidden.includes(c.slug);
        return [c.title, c.category, c.price === 0 ? "Gratuit" : formatPrice(c.price), published ? "Publiée" : "Brouillon",
          <button key="a" type="button" onClick={() => toggle(c.slug)} aria-label={`${published ? "Dépublier" : "Publier"} : ${c.title}`} className="min-h-9 cursor-pointer font-semibold text-brand hover:underline">{published ? "Dépublier" : "Publier"}</button>];
      })} />
    </div>
  );
}
