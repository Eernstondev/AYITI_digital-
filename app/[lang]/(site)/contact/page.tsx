import { ContactForm } from "@/components/forms/contact-form";
import { PageIntro } from "@/components/layout/page-intro";
import { getLang, getMessages } from "@/lib/i18n";

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const t = getMessages(await getLang(params)).contact;
  return (
    <>
      <PageIntro title={t.title} text={t.text} />
      <div className="inset pt-12 pb-20 sm:pt-16 sm:pb-28"><div className="max-w-[44rem] font-serif text-xl sm:text-2xl"><ContactForm t={t} /></div></div>
    </>
  );
}
