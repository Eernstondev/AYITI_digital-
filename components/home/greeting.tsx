"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const isMorning = () => {
  const hour = new Date().getHours();
  return hour >= 4 && hour < 12;
};

/** « Bonjour » le matin, « Bonsoir » à partir de midi, selon l'heure du visiteur. */
export function Greeting({ morning, evening }: { morning: string; evening: string }) {
  return useSyncExternalStore(subscribe, isMorning, () => true) ? morning : evening;
}
