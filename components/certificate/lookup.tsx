import type { Lang, Messages } from "@/lib/i18n";

/** Recherche d'un certificat par son numéro. */
export function CertificateLookup({ lang, t, value }: { lang: Lang; t: Messages["certificate"]; value?: string }) {
  return (
    <form action={`/${lang}/certificat`} className="flex max-w-xl flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-lg font-medium">{t.number}
        <input name="numero" defaultValue={value} required maxLength={40} placeholder="AYD-2027-TEC-1A2B3C4D" autoCapitalize="characters" autoComplete="off" spellCheck={false} className="field h-16 text-xl font-normal uppercase placeholder:normal-case" />
      </label>
      <button className="btn min-h-14 self-start text-lg">{t.check}</button>
    </form>
  );
}
