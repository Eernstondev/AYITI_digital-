import Link from "next/link";

/** Grand bloc rouge qui va jusqu'au bord droit : l'action principale de la page. Sans adresse, c'est une simple annonce. */
export function RedBar({ href, label, text }: { href?: string; label: string; text: string }) {
  const content = (
    <>
      <span className="block text-lg sm:text-xl">{label}</span>
      <span className="mt-1 block text-[10vw] leading-none font-bold tracking-[-0.045em] sm:text-[clamp(2.6rem,6vw,5rem)]">{text}</span>
    </>
  );
  const shape = "unfold bar block px-5 py-6 sm:px-8 sm:py-8";
  return href ? <Link href={href} className={`${shape} transition-colors hover:bg-ink active:bg-ink`}>{content}</Link> : <p className={shape}>{content}</p>;
}
