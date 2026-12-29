"use client";

import { useEffect, useRef } from "react";

const SHORT = 800; // Une notification qui passe n'est pas une sortie.

/**
 * Pendant l'examen : bloque la copie, l'impression et le clic droit, et signale chaque sortie de la page.
 * Un site ne peut pas empêcher une capture d'écran ou une photo : le nom affiché sur la question sert à ça.
 */
export function useExamGuard(active: boolean, fullscreen: boolean, onHide: () => void, onExit: () => void) {
  const calls = useRef({ onHide, onExit });
  useEffect(() => {
    calls.current = { onHide, onExit };
  });

  useEffect(() => {
    if (!active) return;
    let since = 0;
    const away = () => {
      if (since) return;
      since = Date.now();
      calls.current.onHide();
    };
    const back = () => {
      if (!since || document.hidden) return;
      const long = Date.now() - since > SHORT;
      since = 0;
      if (long) calls.current.onExit();
    };
    const visibility = () => (document.hidden ? away() : back());
    const screen = () => {
      if (document.fullscreenElement) return;
      calls.current.onHide();
      calls.current.onExit();
    };
    const block = (e: Event) => e.preventDefault();
    const keys = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && ["a", "c", "p", "s", "u", "x"].includes(e.key.toLowerCase())) e.preventDefault();
      if (e.key !== "PrintScreen") return;
      calls.current.onHide();
      navigator.clipboard?.writeText("").catch(() => null);
    };
    const blocked = ["copy", "cut", "contextmenu", "dragstart", "selectstart"];

    blocked.forEach((name) => document.addEventListener(name, block));
    document.addEventListener("keydown", keys, true);
    document.addEventListener("keyup", keys, true);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", away);
    window.addEventListener("focus", back);
    window.addEventListener("beforeunload", block);
    if (fullscreen) document.addEventListener("fullscreenchange", screen);
    return () => {
      blocked.forEach((name) => document.removeEventListener(name, block));
      document.removeEventListener("keydown", keys, true);
      document.removeEventListener("keyup", keys, true);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("blur", away);
      window.removeEventListener("focus", back);
      window.removeEventListener("beforeunload", block);
      document.removeEventListener("fullscreenchange", screen);
    };
  }, [active, fullscreen]);
}
