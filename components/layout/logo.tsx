import Link from "next/link";
import type { Lang } from "@/lib/i18n";

export function Logo({ lang, name = "Ayiti Digital" }: { lang: Lang; name?: string }) {
  return (
    <Link href={`/${lang}`} className="inline-flex min-h-11 shrink-0 items-center font-head text-2xl font-bold tracking-[-0.02em] whitespace-nowrap">
      {name}
    </Link>
  );
}
