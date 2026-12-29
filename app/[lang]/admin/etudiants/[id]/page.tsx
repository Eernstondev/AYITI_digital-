import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Heading, Table } from "@/components/admin/parts";
import { StudentAccess } from "@/components/admin/student-access";
import { formatDate, providers, requireStaff } from "@/lib/admin";
import { formatPrice } from "@/lib/format";
import { getLang } from "@/lib/i18n";

type Enrolled = { course: { id: string; title: string; modules: { lessons: { id: string; is_ready: boolean }[] }[] } };
type Order = { course_id: string | null; amount_htg: number; course: { title: string } | null; payments: { provider: keyof typeof providers; reference: string; status: string; reviewed_at: string }[] };

/** Numéro pour WhatsApp : les numéros haïtiens de 8 chiffres reçoivent l'indicatif 509. */
const whatsapp = (phone: string) => { const digits = phone.replace(/\D/g, "").replace(/^00/, ""); return digits.length === 8 ? `509${digits}` : digits; };

export default async function AdminStudent({ params }: PageProps<"/[lang]/admin/etudiants/[id]">) {
  const { id } = await params;
  const base = `/${await getLang(params)}/admin/etudiants`;
  const db = await requireStaff();
  const [{ data: person }, email, enrolled, progress, orders, all] = await Promise.all([
    db.from("profiles").select("first_name, last_name, phone, country, created_at").eq("id", id).maybeSingle(),
    db.rpc("student_email", { p_user: id }),
    db.from("enrollments").select("course:courses(id, title, modules(lessons(id, is_ready)))").eq("user_id", id).order("created_at", { ascending: false }).overrideTypes<Enrolled[], { merge: false }>(),
    db.from("lesson_progress").select("lesson_id").eq("user_id", id).not("completed_at", "is", null),
    db.from("orders").select("course_id, amount_htg, course:courses(title), payments(provider, reference, status, reviewed_at)").eq("user_id", id).eq("status", "paid").order("created_at", { ascending: false }).overrideTypes<Order[], { merge: false }>(),
    db.from("courses").select("id, title").is("deleted_at", null).order("title"),
  ]);
  if (!person) notFound();
  const name = `${person.first_name} ${person.last_name}`.trim() || "Sans nom";
  const done = new Set((progress.data ?? []).map((p) => p.lesson_id));
  const paid = new Set((orders.data ?? []).map((o) => o.course_id));
  const courses = (enrolled.data ?? []).map(({ course }) => {
    const lessons = course.modules.flatMap((m) => m.lessons).filter((l) => l.is_ready);
    return { id: course.id, title: course.title, total: lessons.length, done: lessons.filter((l) => done.has(l.id)).length, paid: paid.has(course.id) };
  });
  const others = (all.data ?? []).filter((c) => !courses.some((mine) => mine.id === c.id)).map((c) => [c.id, c.title]);
  const phone = whatsapp(person.phone);
  return (
    <div className="space">
      <Link href={base} className="link mb-6 inline-flex min-h-11 items-center gap-2"><ArrowLeft aria-hidden className="size-5" />Étudiants</Link>
      <Heading>{name}</Heading>
      <div className="letter">
        <p>Compte créé le {formatDate(person.created_at, "long")}{person.country && `, ${person.country}`}.</p>
        {email.data && <p className="[overflow-wrap:anywhere]"><a href={`mailto:${email.data}`} className="link font-semibold">{email.data}</a></p>}
        {phone.length >= 10 ? <p><a href={`https://wa.me/${phone}`} target="_blank" rel="noreferrer" className="link font-semibold">{person.phone}</a>, écrire sur WhatsApp.</p> : <p>{person.phone}</p>}
      </div>
      <h2 className="mt-14 mb-5 text-3xl">Ses formations</h2>
      <StudentAccess user={id} name={name} courses={courses} others={others} />
      <h2 className="mt-14 mb-5 text-3xl">Ses paiements</h2>
      <Table empty="Aucun paiement." head={["Date", "Formation", "Montant", "Moyen", "Numéro"]} rows={(orders.data ?? []).map((o) => {
        const payment = o.payments.find((p) => p.status === "approved");
        return [payment ? formatDate(payment.reviewed_at) : "", o.course?.title ?? "Abonnement", formatPrice(o.amount_htg), payment ? providers[payment.provider] : "", payment?.reference ?? ""];
      })} />
    </div>
  );
}
