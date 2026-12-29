import { DemoForm } from "@/components/forms/demo-form";
import { PageIntro } from "@/components/layout/page-intro";
import { getLang, getMessages } from "@/lib/i18n";

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const t = getMessages(await getLang(params)).contact;
  const line = "flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4";
  return (
    <>
      <PageIntro title={t.title} text={t.text} />
      <div className="inset pt-12 pb-20 sm:pt-16 sm:pb-28">
        <div className="max-w-[44rem] font-serif text-xl sm:text-2xl">
          <DemoForm submit={t.submit} done={t.done}>
            <label className={line}><span className="shrink-0">{t.name}</span><input name="name" autoComplete="name" required className="field sm:text-xl" /></label>
            <label className={line}><span className="shrink-0">{t.email}</span><input name="email" type="email" autoComplete="email" required className="field sm:text-xl" /></label>
            <label className="flex flex-col gap-2">{t.message}<textarea name="message" required rows={6} className="field h-auto py-3 sm:text-xl" /></label>
          </DemoForm>
        </div>
      </div>
    </>
  );
}
