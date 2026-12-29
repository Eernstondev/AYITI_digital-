"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type MouseEvent, type ReactNode, useEffect, useState } from "react";

type Scene = { href: string; from: string };
const EVENT = "ayd-open-course";

/** Carte d'une formation : au toucher, elle grandit jusqu'à couvrir l'écran puis s'ouvre sur le cours. */
export function OpenCourse({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  const open = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    const { top, right, bottom, left } = e.currentTarget.getBoundingClientRect();
    const from = [top, window.innerWidth - right, window.innerHeight - bottom, left].map((side) => `${Math.max(0, side)}px`).join(" ");
    window.dispatchEvent(new CustomEvent<Scene>(EVENT, { detail: { href, from } }));
  };
  return <Link href={href} onClick={open} className={className}>{children}</Link>;
}

export function CourseCover() {
  const router = useRouter();
  const pathname = usePathname();
  const [scene, setScene] = useState<Scene>();
  const arrived = scene?.href === pathname;

  useEffect(() => {
    let timers: ReturnType<typeof setTimeout>[] = [];
    const open = (e: Event) => {
      const next = (e as CustomEvent<Scene>).detail;
      timers.forEach(clearTimeout);
      router.prefetch(next.href);
      setScene(next);
      // La dernière minuterie libère l'écran si la page tarde trop.
      timers = [setTimeout(() => router.push(next.href), 420), setTimeout(() => setScene(undefined), 8000)];
    };
    window.addEventListener(EVENT, open);
    return () => {
      window.removeEventListener(EVENT, open);
      timers.forEach(clearTimeout);
    };
  }, [router]);

  useEffect(() => {
    if (!arrived) return;
    window.scrollTo(0, 0);
    const end = setTimeout(() => setScene(undefined), 700);
    return () => clearTimeout(end);
  }, [arrived]);

  if (!scene) return null;
  return <div aria-hidden className={`fixed inset-0 z-50 bg-brand ${arrived ? "cover-out" : "cover-in"}`} style={{ "--from": scene.from } as React.CSSProperties} />;
}
