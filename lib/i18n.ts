import { notFound } from "next/navigation";
import { en } from "@/messages/en";
import { fr, type Messages } from "@/messages/fr";
import { ht } from "@/messages/ht";
import { isLang, type Lang } from "./langs";

export * from "./langs";
export type { Messages };

const messages: Record<Lang, Messages> = { fr, ht, en };

export const getMessages = (lang: Lang) => messages[lang];

export async function getLang(params: Promise<{ lang: string }>): Promise<Lang> {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return lang;
}
