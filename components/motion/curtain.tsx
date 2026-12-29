"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Scene = { href: string; line: string; title: string };
const EVENT = "ayd-curtain";

/** Couvre l'écran, affiche le titre, change de page puis se lève. */
export const openCurtain = (scene: Scene) => window.dispatchEvent(new CustomEvent(EVENT, { detail: scene }));

const panels = ["bg-ink", "bg-white", "bg-brand"];

export function Curtain() {
  const router = useRouter();
  const pathname = usePathname();
  const [scene, setScene] = useState<Scene>();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let timers: ReturnType<typeof setTimeout>[] = [];
    const open = (e: Event) => {
      const next = (e as CustomEvent<Scene>).detail;
      timers.forEach(clearTimeout);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return router.push(next.href);
      router.prefetch(next.href);
      setLeaving(false);
      setScene(next);
      // La dernière minuterie libère l'écran si la page tarde trop.
      timers = [setTimeout(() => router.push(next.href), 2300), setTimeout(() => setScene(undefined), 9000)];
    };
    window.addEventListener(EVENT, open);
    return () => {
      window.removeEventListener(EVENT, open);
      timers.forEach(clearTimeout);
    };
  }, [router]);

  useEffect(() => {
    if (!scene || pathname !== scene.href) return;
    const leave = setTimeout(() => {
      window.scrollTo(0, 0);
      setLeaving(true);
    }, 350);
    const end = setTimeout(() => setScene(undefined), 1500);
    return () => {
      clearTimeout(leave);
      clearTimeout(end);
    };
  }, [scene, pathname]);

  if (!scene) return null;
  return (
    <div data-curtain role="status" className="fixed inset-0 z-50 overflow-hidden text-white">
      {panels.map((color, i) => (
        <span key={color} aria-hidden className={`absolute inset-0 ${color} ${leaving ? "curtain-out" : "curtain-in"}`} style={{ animationDelay: `${(leaving ? panels.length - 1 - i : i) * 110}ms` }} />
      ))}
      <div className={`relative flex h-full flex-col justify-center px-6 transition-opacity duration-200 sm:px-[12vw] ${leaving ? "opacity-0" : ""}`}>
        <p className="overflow-hidden font-serif text-2xl sm:text-4xl"><span className="rise block pb-1" style={{ animationDelay: "650ms" }}>{scene.line}</span></p>
        <p className="mt-3 text-[14vw] leading-[0.98] font-bold tracking-[-0.05em] sm:text-[clamp(4rem,10vw,9rem)]">
          {scene.title.split(" ").map((word, i) => (
            <span key={i} className="mr-[0.22em] inline-block overflow-hidden pb-[0.14em] align-top"><span className="rise block" style={{ animationDelay: `${800 + i * 130}ms` }}>{word}</span></span>
          ))}
        </p>
        <span aria-hidden className="fill-line mt-8 block h-1.5 w-full origin-left bg-white" />
      </div>
    </div>
  );
}
