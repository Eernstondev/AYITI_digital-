import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { getLang, getMessages } from "@/lib/i18n";

export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const lang = await getLang(params);
  const m = getMessages(lang);
  return (
    <>
      <Header lang={lang} t={m.nav} />
      <main className="flex-1">{children}</main>
      <Footer lang={lang} m={m} />
    </>
  );
}
