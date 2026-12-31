import { eventDay, eventTime, getEvent } from "@/lib/events";
import { getLang } from "@/lib/i18n";
import { shareImage, shareSize } from "@/lib/share-image";

export const size = shareSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const lang = await getLang(params);
  const event = await getEvent((await params).slug);
  if (!event) return shareImage({ title: "Ayiti Digital" });
  const day = eventDay(event.starts_at, lang);
  return shareImage({ title: event.title, text: day[0].toUpperCase() + day.slice(1), tag: eventTime(event.starts_at, lang) });
}
