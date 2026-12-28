"use client";

import { type FormEvent, useState } from "react";

export function CategoryManager({ initial }: { initial: string[] }) {
  const [names, setNames] = useState(initial);
  const [error, setError] = useState(false);
  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const name = String(new FormData(form).get("name")).trim();
    const exists = names.some((n) => n.toLowerCase() === name.toLowerCase());
    setError(exists);
    if (!name || exists) return;
    setNames([...names, name]);
    form.reset();
  };
  return (
    <div className="flex max-w-xl flex-col gap-6">
      <form onSubmit={add} className="flex items-end gap-3">
        <label className="flex flex-1 flex-col gap-1.5 font-medium">Nouvelle catégorie<input name="name" required maxLength={60} className="field" /></label>
        <button className="btn">Ajouter</button>
      </form>
      {error && <p role="alert" className="text-[#b42318]">Cette catégorie existe déjà.</p>}
      <ul className="card">{names.map((n) => <li key={n} className="border-b border-line px-4 py-3 last:border-0">{n}</li>)}</ul>
    </div>
  );
}
