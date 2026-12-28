export const langs = ["fr", "ht", "en"] as const;
export type Lang = (typeof langs)[number];

export const defaultLang: Lang = "fr";
export const langNames: Record<Lang, string> = { fr: "Français", ht: "Kreyòl", en: "English" };
export const isLang = (value: string | undefined): value is Lang => langs.includes(value as Lang);
