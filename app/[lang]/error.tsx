"use client";

import { useParams } from "next/navigation";

const texts = {
  fr: { title: "Un problème est survenu.", text: "Rien n’est perdu. Vérifiez votre connexion, puis réessayez.", retry: "Réessayer" },
  ht: { title: "Gen yon pwoblèm.", text: "Ou pa pèdi anyen. Verifye koneksyon ou, epi eseye ankò.", retry: "Eseye ankò" },
  en: { title: "Something went wrong.", text: "Nothing is lost. Check your connection, then try again.", retry: "Try again" },
};

/** Remplace une page qui n'a pas pu se charger, par exemple quand la connexion coupe. */
export default function PageError({ retry }: { error: Error; retry: () => void }) {
  const t = texts[useParams<{ lang: keyof typeof texts }>().lang] ?? texts.fr;
  return (
    <main className="wrap flex flex-1 flex-col items-start justify-center gap-5 py-20">
      <h1 className="title">{t.title}</h1>
      <p role="alert" className="letter">{t.text}</p>
      <button type="button" onClick={retry} className="btn min-h-14 text-lg">{t.retry}</button>
    </main>
  );
}
