import Link from "next/link";
import { SalesBars } from "@/components/admin/sales-bars";
import { Greeting } from "@/components/home/greeting";
import { formatDate, requireStaff, withoutVideo } from "@/lib/admin";
import { formatPrice } from "@/lib/format";
import { getLang } from "@/lib/i18n";
import { getProfile } from "@/lib/learning";

type Overview = {
  sales: { total: number; count: number; month: number; days: { day: string; amount: number }[]; recent: { user_id: string; name: string; title: string; amount: number; at: string }[] } | null;
  students: number; new_students: number; waiting: number; drafts: number; empty: number;
  top: { id: string; title: string; students: number }[];
};
const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;

export default async function AdminHome({ params }: PageProps<"/[lang]/admin">) {
  const base = `/${await getLang(params)}/admin`;
  const db = await requireStaff();
  const [{ data, error }, profile, messages, submitted, homework, requests, online, questions] = await Promise.all([
    db.rpc("admin_overview"),
    getProfile(),
    db.from("contact_messages").select("id", { count: "exact", head: true }).is("handled_at", null),
    db.from("courses").select("id, title").not("submitted_at", "is", null).eq("is_published", false),
    db.from("submissions").select("id", { count: "exact", head: true }).eq("status", "sent"),
    db.from("department_requests").select("id", { count: "exact", head: true }).is("handled_at", null),
    db.from("courses").select("id, modules(lessons(content:lesson_contents(video_path)))").eq("is_published", true).overrideTypes<{ id: string; modules: Parameters<typeof withoutVideo>[0] }[], { merge: false }>(),
    db.rpc("waiting_questions"),
  ]);
  if (error) throw new Error(error.message);
  const { sales, ...o } = data as Overview;
  const unread = messages.count ?? 0;
  const received = homework.count ?? 0;
  const silent = (online.data ?? []).filter((course) => course.modules.length > 0 && withoutVideo(course.modules) > 0).length;
  const joining = requests.count ?? 0;
  const asked = Number(questions.data ?? 0);
  const todo = [
    asked > 0 && { href: "/questions", strong: plural(asked, "question", "questions"), text: "d'étudiants, sans réponse." },
    joining > 0 && { href: "/demandes", strong: plural(joining, "demande", "demandes"), text: "pour rejoindre un département." },
    received > 0 && { href: "/devoirs", strong: plural(received, "devoir", "devoirs"), text: "à corriger." },
    unread > 0 && { href: "/messages", strong: plural(unread, "message", "messages"), text: "à traiter." },
    ...(submitted.data ?? []).map((course) => ({ href: `/formations/${course.id}`, strong: course.title, text: "attend votre accord pour être publiée." })),
    silent > 0 && { href: "/formations", strong: plural(silent, "formation en ligne", "formations en ligne"), text: "avec des modules sans vidéo." },
    o.waiting > 0 && { href: "/paiements", strong: plural(o.waiting, "paiement", "paiements"), text: "à vérifier." },
    o.empty > 0 && { href: "/formations", strong: plural(o.empty, "formation publiée", "formations publiées"), text: "sans leçon, donc pas encore en vente." },
    o.drafts > 0 && { href: "/formations?vue=brouillons", strong: plural(o.drafts, "brouillon", "brouillons"), text: "à finir ou à publier." },
  ].filter((item) => item !== false);

  return (
    <div className="pt-10 pb-16 sm:pt-16">
      <h1 className="px-5 text-[13vw] leading-[0.95] tracking-[-0.05em] [overflow-wrap:anywhere] sm:text-7xl lg:px-10">
        <Greeting morning="Bonjour," evening="Bonsoir," /><span className="block">{profile?.first_name || "l'équipe"}.</span>
      </h1>

      {sales && (
        <Link href={`${base}/paiements`} className="unfold mt-9 ml-5 block bg-brand px-5 py-7 text-white transition-colors hover:bg-ink sm:mt-12 sm:px-9 sm:py-10 lg:ml-10 focus-visible:-outline-offset-8 focus-visible:outline-white">
          <span className="block font-serif text-xl sm:text-2xl">Ventes de ce mois</span>
          <strong className="mt-2 block text-[14vw] leading-none tracking-[-0.05em] sm:text-[clamp(4rem,8vw,7.5rem)]">{formatPrice(sales.month)}</strong>
          <span className="mt-4 block text-lg">{formatPrice(sales.total)} depuis le début, en {plural(sales.count, "vente", "ventes")}.</span>
          <SalesBars days={sales.days} />
        </Link>
      )}

      <div className="px-5 lg:px-10">
        <p className="letter mt-10">
          <Link href={`${base}/etudiants`} className="link font-semibold">{plural(o.students, "compte", "comptes")}</Link>
          {o.new_students > 0 ? `, dont ${plural(o.new_students, "nouveau", "nouveaux")} cette semaine.` : ", aucun nouveau cette semaine."}
        </p>

        {todo.length > 0 && (
          <section className="mt-14">
            <span aria-hidden className="mark" />
            <h2 className="mt-8 mb-4 text-3xl">À faire</h2>
            <ul className="letter">
              {todo.map(({ href, strong, text }) => <li key={href} className="py-1.5"><Link href={`${base}${href}`} className="link font-semibold">{strong}</Link> {text}</li>)}
            </ul>
          </section>
        )}

        <div className="mt-16 grid gap-14 lg:grid-cols-2 lg:gap-10">
          {sales && sales.recent.length > 0 && (
            <section>
              <h2 className="mb-5 text-3xl">Dernières ventes</h2>
              <ul className="flex flex-col gap-2">
                {sales.recent.map((sale) => (
                  <li key={sale.at}>
                    <Link href={`${base}/etudiants/${sale.user_id}`} className="group flex items-center justify-between gap-4 bg-soft px-5 py-4 transition-colors hover:bg-ink hover:text-white">
                      <span className="min-w-0"><strong className="block">{sale.name || "Sans nom"}</strong><span className="text-body group-hover:text-white">{sale.title}</span></span>
                      <span className="shrink-0 text-right"><strong className="block">{formatPrice(sale.amount)}</strong><span className="text-body group-hover:text-white">{formatDate(sale.at)}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {o.top.length > 0 && (
            <section>
              <h2 className="mb-5 text-3xl">Les plus suivies</h2>
              <ol className="flex flex-col gap-2">
                {o.top.map((course) => (
                  <li key={course.id}>
                    <Link href={`${base}/formations/${course.id}`} className="relative flex min-h-[4.75rem] items-center justify-between gap-4 bg-soft px-5 py-4 transition-colors hover:bg-ink hover:text-white">
                      <span aria-hidden className="absolute bottom-0 left-0 h-1 bg-brand" style={{ width: `${(course.students / o.top[0].students) * 100}%` }} />
                      <strong className="min-w-0">{course.title}</strong><span className="shrink-0">{plural(course.students, "étudiant", "étudiants")}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
