import type { Metadata, Viewport } from "next";
import { Curtain } from "@/components/motion/curtain";
import { getLang, langs } from "@/lib/i18n";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "AYITI DIGITAL", template: "%s | AYITI DIGITAL" },
  description: "Ansanm pou yon Ayiti dijital.",
};
export const viewport: Viewport = { themeColor: "#000000" };

export function generateStaticParams() {
  return langs.map((lang) => ({ lang }));
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const lang = await getLang(params);
  return (
    <html lang={lang}>
      <body className="flex min-h-dvh flex-col">{children}<Curtain /></body>
    </html>
  );
}
