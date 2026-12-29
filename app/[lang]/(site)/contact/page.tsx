import { DemoForm } from "@/components/forms/demo-form";
import { Field } from "@/components/forms/field";
import { PageIntro } from "@/components/layout/page-intro";
import { getLang, getMessages } from "@/lib/i18n";

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const m = getMessages(await getLang(params));
  return (
    <>
      <PageIntro title={m.contact.title} text={m.contact.text} />
      <div className="wrap pt-16 pb-28">
        <div className="max-w-xl">
          <DemoForm submit={m.contact.submit} done={m.contact.done}>
            <Field label={m.auth.firstName} name="name" autoComplete="name" required />
            <Field label={m.auth.email} name="email" type="email" autoComplete="email" required />
            <label className="flex flex-col gap-1.5 font-medium">{m.contact.message}
              <textarea name="message" required rows={6} className="field h-auto py-3 font-normal" />
            </label>
          </DemoForm>
        </div>
      </div>
    </>
  );
}
