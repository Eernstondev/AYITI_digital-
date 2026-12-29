import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/legal-page";
import { legal } from "@/content/legal";
import { getLang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/conditions">): Promise<Metadata> {
  return { title: legal[await getLang(params)].terms.title };
}

export default async function TermsPage({ params }: PageProps<"/[lang]/conditions">) {
  return <LegalPage page={legal[await getLang(params)].terms} />;
}
