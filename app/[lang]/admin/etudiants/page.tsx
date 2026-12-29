import { Heading, Table } from "@/components/admin/parts";
import { formatDate, requireStaff } from "@/lib/admin";

const LIMIT = 200;

export default async function AdminStudents() {
  const db = await requireStaff();
  const { data, error, count } = await db.from("profiles").select("id, first_name, last_name, phone, country, created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(LIMIT);
  if (error) throw new Error(error.message);
  const { data: enrolled } = await db.from("enrollments").select("user_id, course:courses(title)").in("user_id", data.map((p) => p.id)).overrideTypes<{ user_id: string; course: { title: string } }[], { merge: false }>();
  const courses = Map.groupBy(enrolled ?? [], (e) => e.user_id);
  return (
    <>
      <Heading>Étudiants</Heading>
      <Table empty="Aucun compte pour le moment." head={["Nom", "Téléphone", "Pays", "Formations", "Inscription"]} rows={data.map((p) => [
        `${p.first_name} ${p.last_name}`.trim() || "Sans nom", p.phone, p.country, courses.get(p.id)?.map((e) => e.course.title).join(", ") ?? "", formatDate(p.created_at),
      ])} />
      {(count ?? 0) > LIMIT && <p className="mt-4 text-body">Les {LIMIT} comptes les plus récents, sur {count}.</p>}
    </>
  );
}
