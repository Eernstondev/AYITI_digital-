import { ProgressBar } from "@/components/ui/progress-bar";
import type { Messages } from "@/lib/i18n";
import type { Learning } from "@/lib/learning";

export function Results({ t, exam, items }: { t: Messages["space"]; exam: string; items: Learning[] }) {
  return (
    <ul className="flex flex-col gap-10">
      {items.map(({ course, done, total, score }) => (
        <li key={course.id}>
          <h2 className="text-2xl sm:text-3xl">{course.title}</h2>
          <p className="mt-1 mb-4 font-serif text-xl text-body">{t.lessonsDone.replace("{done}", String(done.length)).replace("{total}", String(total))}</p>
          <ProgressBar value={Math.round((done.length / total) * 100)} label={course.title} />
          {score !== undefined && <p className="mt-4 text-lg">{exam} <strong className="text-brand">{score} %</strong></p>}
        </li>
      ))}
    </ul>
  );
}
