import type { Legal } from "@/content/legal";
import { PageIntro } from "./page-intro";

export function LegalPage({ page }: { page: Legal }) {
  return (
    <>
      <PageIntro title={page.title} text={page.intro} />
      <div className="inset pt-12 pb-20 sm:pt-16 sm:pb-28">
        <div className="max-w-[40rem]">
          {page.sections.map(([title, ...paragraphs]) => (
            <section key={title} className="mb-10">
              <h2 className="mb-3 text-2xl sm:text-3xl">{title}</h2>
              <div className="flex flex-col gap-3 font-serif text-lg leading-relaxed sm:text-xl">{paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
            </section>
          ))}
          <p className="text-body">{page.updated}</p>
        </div>
      </div>
    </>
  );
}
