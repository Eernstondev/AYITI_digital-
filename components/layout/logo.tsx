import Link from "next/link";
import type { Lang } from "@/lib/i18n";

export function Logo({ lang }: { lang: Lang }) {
  return (
    <Link href={`/${lang}`} className="inline-flex min-h-11 shrink-0 items-center font-head text-xl font-semibold tracking-tight whitespace-nowrap">
      Ayiti Digital
    </Link>
  );
}
