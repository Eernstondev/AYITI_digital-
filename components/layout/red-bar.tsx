import Link from "next/link";

/** Grand bloc rouge cliquable qui va jusqu'au bord droit : l'action principale de la page. */
export function RedBar({ href, label, text }: { href: string; label: string; text: string }) {
  return (
    <Link href={href} className="unfold bar block px-5 py-6 transition-colors hover:bg-ink active:bg-ink sm:px-8 sm:py-8">
      <span className="block text-lg sm:text-xl">{label}</span>
      <span className="mt-1 block text-[10vw] leading-none font-bold tracking-[-0.045em] sm:text-[clamp(2.6rem,6vw,5rem)]">{text}</span>
    </Link>
  );
}
