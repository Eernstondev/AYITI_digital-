import { getCourse } from "@/lib/courses";
import { formatPrice } from "@/lib/format";
import { getLang, getMessages } from "@/lib/i18n";
import { shareImage, shareSize } from "@/lib/share-image";

export const size = shareSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const m = getMessages(await getLang(params));
  const course = await getCourse((await params).slug);
  if (!course) return shareImage({ title: "Ayiti Digital" });
  return shareImage({ title: course.title, text: `${m.levels[course.level]}, ${course.hours} h`, tag: course.price === 0 ? m.course.free : formatPrice(course.price).replaceAll("\u00a0", " ") });
}
