import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/legal-page";
import { legal } from "@/content/legal";
import { getLang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/confidentialite">): Promise<Metadata> {
  return { title: legal[await getLang(params)].privacy.title };
}

export default async function PrivacyPage({ params }: PageProps<"/[lang]/confidentialite">) {
  return <LegalPage page={legal[await getLang(params)].privacy} />;
}
