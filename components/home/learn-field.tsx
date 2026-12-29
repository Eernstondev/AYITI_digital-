"use client";

import { useEffect, useRef } from "react";

/** Champ de recherche dont l'exemple s'écrit tout seul, une fois, jusqu'à ce que le visiteur le touche. */
export function LearnField({ examples, className }: { examples: string[]; className: string }) {
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = input.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout>;
    const words = [...examples, examples[0]];
    let word = 0;
    let length = words[0].length;
    let erasing = true;

    const step = () => {
      length += erasing ? -1 : 1;
      el.placeholder = words[word].slice(0, length);
      if (erasing && length === 0) {
        erasing = false;
        word += 1;
      } else if (!erasing && length === words[word].length) {
        if (word === words.length - 1) return;
        erasing = true;
        timer = setTimeout(step, 1500);
        return;
      }
      timer = setTimeout(step, erasing ? 45 : 95);
    };
    const stop = () => {
      clearTimeout(timer);
      el.placeholder = examples[0];
    };

    timer = setTimeout(step, 1800);
    el.addEventListener("focus", stop, { once: true });
    return () => {
      stop();
      el.removeEventListener("focus", stop);
    };
  }, [examples]);

  return <input ref={input} id="q" type="search" name="q" placeholder={examples[0]} autoComplete="off" enterKeyHint="search" className={className} />;
}
