import { type Editor, formatDate } from "@/lib/admin";
import { AnswerForm } from "../answer-form";
import { Heading } from "../parts";

type Row = { id: string; student: string; question: string; answer: string | null; created_at: string; is_shared: boolean; lesson_id: string; lesson: string; course: string };

/** Questions posées sous les leçons, celles qui attendent en premier. */
export async function QuestionsScreen({ db, owner }: Editor) {
  const { data, error } = await db.rpc("question_list", { p_mine: Boolean(owner) });
  if (error) throw new Error(error.message);
  const list = data as Row[];
  return (
    <div className="space">
      <Heading>Questions</Heading>
      {list.length === 0 && <p className="letter">Aucune question pour le moment. Les étudiants peuvent en poser sous chaque leçon.</p>}
      <ul className="flex flex-col gap-3">
        {list.map((q) => (
          <li key={q.id} className="bg-soft p-5 sm:p-8">
            <p className="flex flex-wrap justify-between gap-x-6"><strong className="text-2xl tracking-[-0.03em]">{q.student}</strong><span className={q.answer ? "text-body" : "font-semibold text-brand"}>{q.answer ? "Répondu" : "Sans réponse"}</span></p>
            <p className="mt-1 text-body">{q.course}, « {q.lesson} », le {formatDate(q.created_at, "long")}</p>
            <p className="mt-4 max-w-3xl font-serif text-xl leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]">{q.question}</p>
            <AnswerForm id={q.id} answer={q.answer ?? ""} shared={q.is_shared} />
          </li>
        ))}
      </ul>
    </div>
  );
}
