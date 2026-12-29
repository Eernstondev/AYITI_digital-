import Link from "next/link";
import { MyCourses } from "@/components/student/my-courses";
import { getCourse, getEnrolledCourses } from "@/lib/courses";
import { formatPrice } from "@/lib/format";
import { getLang, getMessages } from "@/lib/i18n";
import { readPurchases } from "@/lib/orders";

export default async function StudentHome({ params }: PageProps<"/[lang]/espace">) {
  const lang = await getLang(params);
  const t = getMessages(lang).space;
  const bought = (await readPurchases()).flatMap((purchase) => {
    const course = getCourse(purchase.slug);
    return course ? [{ ...purchase, course }] : [];
  });
  return (
    <>
      <h1 className="mb-1 text-3xl">{t.hello}</h1>
      <p className="mb-8 text-body">{t.welcome}</p>
      {bought.length > 0 && (
        <ul className="mb-4 flex flex-col gap-4">
          {bought.map(({ transaction, amount, date, course }) => (
            <li key={transaction} className="flex flex-col items-start gap-3 bg-brand p-6 text-white sm:p-8 [&_:focus-visible]:outline-white">
              <h2 className="text-3xl leading-tight sm:text-5xl">{course.title}</h2>
              <p>{t.paidOn.replace("{amount}", formatPrice(amount)).replace("{date}", new Date(date).toLocaleDateString(lang === "en" ? "en-GB" : "fr-FR", { dateStyle: "long", timeZone: "America/Port-au-Prince" }))}</p>
              <p className="font-serif text-xl">{t.lessonsSoon}</p>
              <Link href={`/${lang}/formations/${course.slug}`} className="mt-2 inline-flex min-h-12 items-center bg-white px-6 font-medium text-ink transition-colors hover:bg-ink hover:text-white">{t.seeCourse}</Link>
            </li>
          ))}
        </ul>
      )}
      <MyCourses lang={lang} t={t} courses={getEnrolledCourses()} />
    </>
  );
}
