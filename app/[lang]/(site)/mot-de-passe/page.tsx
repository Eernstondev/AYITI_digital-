import { DemoForm } from "@/components/forms/demo-form";
import { Field } from "@/components/forms/field";
import { PageIntro } from "@/components/layout/page-intro";
import { getLang, getMessages } from "@/lib/i18n";

export default async function ResetPage({ params }: PageProps<"/[lang]/mot-de-passe">) {
  const t = getMessages(await getLang(params)).auth;
  return (
    <>
      <PageIntro title={t.reset} text={t.resetText} />
      <div className="inset pt-10 pb-20 sm:pt-14 sm:pb-28">
        <div className="max-w-md">
          <DemoForm submit={t.resetSubmit} done={t.demoDone}>
            <Field label={t.email} name="email" type="email" autoComplete="email" required />
          </DemoForm>
        </div>
      </div>
    </>
  );
}
