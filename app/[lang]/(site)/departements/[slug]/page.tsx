import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JoinForm } from "@/components/departments/join-form";
import { EventList } from "@/components/events/event-list";
import { PageIntro } from "@/components/layout/page-intro";
import { RedBar } from "@/components/layout/red-bar";
import { departments } from "@/lib/departments";
import { fill, getEvents } from "@/lib/events";
import { getLang, getMessages } from "@/lib/i18n";

type Props = PageProps<"/[lang]/departements/[slug]">;

export function generateStaticParams() {
  return departments.map(({ slug }) => ({ slug }));
}

async function load(params: Props["params"]) {
  const lang = await getLang(params);
  const { slug } = await params;
  const index = departments.findIndex((d) => d.slug === slug);
  if (index < 0) notFound();
  return { lang, department: departments[index], next: departments[(index + 1) % departments.length], m: getMessages(lang) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { department, m } = await load(params);
  return { title: department.name, description: m.departments.items[department.slug].intro };
}

export default async function DepartmentPage({ params }: Props) {
  const { lang, department, next, m } = await load(params);
  const t = m.departments;
  const item = t.items[department.slug];
  const community = department.slug === "community";

  return (
    <>
      <PageIntro title={department.name} text={item.intro} />
      <div className="inset pt-10 sm:pt-14">
        <div className="letter flex flex-col gap-[1em]">
          {item.work.map((w) => <p key={w.title}><strong className="font-semibold">{w.title}.</strong> {w.text}</p>)}
          <p><strong className="font-semibold">{t.who}.</strong> {item.who}</p>
          {department.slug === "academy" && <p><Link href={`/${lang}/formations`} className="link">{t.courses}</Link></p>}
        </div>
        {community && (
          <section className="pt-16 sm:pt-24">
            <span aria-hidden className="mark" />
            <h2 className="mt-8 mb-8 text-3xl sm:text-4xl">{m.events.next}</h2>
            <EventList events={await getEvents()} lang={lang} m={m} />
          </section>
        )}
        <section id="rejoindre" className="max-w-[44rem] py-16 sm:py-24">
          <span aria-hidden className="mark" />
          <h2 className="mt-8 text-3xl sm:text-4xl">{community ? m.join.communityTitle : fill(m.join.title, { name: department.name })}</h2>
          <p className="letter mt-4 mb-8">{community ? m.join.communityText : m.join.text}</p>
          <JoinForm department={department.slug} t={m.join} auth={m.auth} phone={m.events.phone} />
        </section>
      </div>
      <RedBar href={`/${lang}/departements/${next.slug}`} label={t.next} text={next.name} />
      <div className="h-16 sm:h-24" />
    </>
  );
}
