import { AccountPage } from "@/components/auth/account-page";
import { getLang, getMessages } from "@/lib/i18n";

export default async function SignupPage({ params }: PageProps<"/[lang]/inscription">) {
  const lang = await getLang(params);
  return <AccountPage auth={getMessages(lang).auth} lang={lang} start="signup" />;
}
