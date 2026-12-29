import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Checkout } from "@/components/checkout/checkout";
import { getCourse } from "@/lib/courses";
import { formatDuration, formatPrice } from "@/lib/format";
import { getLang, getMessages } from "@/lib/i18n";
import { getLearning } from "@/lib/learning";
import { getSession } from "@/lib/supabase/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/formations/[slug]/achat">): Promise<Metadata> {
  return { title: (await getCourse((await params).slug))?.title, robots: { index: false } };
}

export default async function CheckoutPage({ params, searchParams }: PageProps<"/[lang]/formations/[slug]/achat">) {
  const { slug } = await params;
  const lang = await getLang(params);
  const course = await getCourse(slug);
  if (!course) notFound();

  const { paiement } = await searchParams;
  const signedIn = Boolean(await getSession());
  // Formation déjà ouverte : rien à acheter une deuxième fois.
  if (signedIn && paiement !== "retour" && (await getLearning()).some((item) => item.course.slug === slug)) redirect(`/${lang}/espace/cours/${slug}`);
  if (!course.ready && !paiement) redirect(`/${lang}/formations/${slug}`);

  const m = getMessages(lang);
  const free = course.price === 0;
  return (
    <Checkout
      t={m.checkout}
      auth={m.auth}
      lang={lang}
      slug={slug}
      title={course.title}
      duration={formatDuration(course.hours)}
      price={free ? m.course.free : formatPrice(course.price)}
      free={free}
      signedIn={signedIn}
      returning={paiement === "retour" || paiement === "annule" ? paiement : undefined}
      back={`/${lang}/formations/${slug}`}
      next={free ? `/${lang}/espace/cours/${slug}` : `/${lang}/espace`}
    />
  );
}
