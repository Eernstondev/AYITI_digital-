import { DemoForm } from "@/components/forms/demo-form";
import { Field } from "@/components/forms/field";
import { getLang, getMessages } from "@/lib/i18n";

export default async function ResetPage({ params }: PageProps<"/[lang]/mot-de-passe">) {
  const t = getMessages(await getLang(params)).auth;
  return (
    <div className="wrap max-w-md py-16">
      <h1 className="mb-2 text-4xl">{t.reset}</h1>
      <p className="mb-8 text-body">{t.resetText}</p>
      <DemoForm submit={t.resetSubmit} done={t.demoDone}>
        <Field label={t.email} name="email" type="email" autoComplete="email" required />
      </DemoForm>
    </div>
  );
}
