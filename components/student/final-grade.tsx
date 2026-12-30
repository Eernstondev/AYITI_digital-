import type { Messages } from "@/lib/i18n";
import { gradeParts, type Grading } from "@/lib/types";

export type Grade = Record<keyof Grading, number | null> & { total: number };

/** Note finale : chaque partie, son poids et la moyenne à atteindre. */
export function FinalGrade({ t, weights, grade, pass }: { t: Messages["grade"]; weights: Grading; grade: Grade; pass: number }) {
  return (
    <section className="mt-12">
      <h2 className="mb-4 text-2xl sm:text-3xl">{t.title}</h2>
      <dl className="flex flex-col gap-2">
        {gradeParts.filter((part) => weights[part] > 0).map((part) => (
          <div key={part} className="flex min-h-16 items-center justify-between gap-5 bg-soft px-5 py-3 text-lg">
            <dt><span className="font-medium">{t[part]}</span> <span className="text-body">{weights[part]} %</span></dt>
            <dd className={grade[part] === null || grade[part] === 0 ? "text-body" : "text-xl font-bold"}>{grade[part] || t.none}{grade[part] ? " %" : ""}</dd>
          </div>
        ))}
        <div className={`flex min-h-20 items-center justify-between gap-5 px-5 py-4 text-white ${grade.total >= pass ? "bg-brand" : "bg-ink"}`}>
          <dt className="text-lg">{t.total}<span className="block text-base">{t.pass.replace("{pass}", String(pass))}</span></dt><dd className="text-4xl font-bold tracking-[-0.04em]">{grade.total} %</dd>
        </div>
      </dl>
    </section>
  );
}
