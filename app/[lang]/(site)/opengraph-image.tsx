import { getLang, getMessages } from "@/lib/i18n";
import { shareImage, shareSize } from "@/lib/share-image";

export const size = shareSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  return shareImage({ title: getMessages(await getLang(params)).about.title });
}
