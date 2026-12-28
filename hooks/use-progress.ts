"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Course } from "@/lib/types";

export type Progress = Record<string, { done: string[]; last: string }>;

// Étape 1 : la progression reste dans le navigateur. Étape 4 : table lesson_progress de Supabase.
const KEY = "ayd-progress";
const EVENT = "ayd-progress";

function subscribe(notify: () => void) {
  window.addEventListener(EVENT, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(EVENT, notify);
    window.removeEventListener("storage", notify);
  };
}
let memory = "{}";
function read() {
  try {
    return localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}
function parse(raw: string): Progress {
  try {
    return JSON.parse(raw) as Progress;
  } catch {
    return {};
  }
}

export function useProgress() {
  const raw = useSyncExternalStore(subscribe, read, () => "{}");
  const progress = useMemo(() => parse(raw), [raw]);
  const save = (slug: string, value: Progress[string]) => {
    memory = JSON.stringify({ ...parse(read()), [slug]: value });
    try {
      localStorage.setItem(KEY, memory);
    } catch {
      // Stockage bloqué : la progression dure jusqu'au rechargement.
    }
    window.dispatchEvent(new Event(EVENT));
  };
  return { progress, save };
}

export function percentDone(course: Course, progress: Progress) {
  const ids = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
  const done = progress[course.slug]?.done.filter((id) => ids.includes(id)).length ?? 0;
  return ids.length ? Math.round((done / ids.length) * 100) : 0;
}
