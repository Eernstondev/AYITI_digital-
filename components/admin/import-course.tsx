"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { clearImport, importCourses, useImport } from "@/lib/import-courses";

export function ImportCourse({ base }: { base: string }) {
  const router = useRouter();
  const { step } = useImport();
  const here = useRef(false);
  useEffect(() => {
    here.current = true;
    return () => { here.current = false; };
  }, []);
  async function load(files: File[]) {
    const created = await importCourses(files);
    // Si la personne est partie sur une autre page, on ne la déplace pas.
    if (created && here.current) router.push(files.length > 1 ? `${base}/formations?vue=brouillons` : `${base}/formations/${created}`);
  }
  return (
    <label className={`btn-line ${step ? "pointer-events-none opacity-50" : ""} has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-brand`}>
      {step ? "Envoi en cours" : "Importer des formations"}
      <input type="file" multiple accept="application/json,.json" disabled={Boolean(step)} className="sr-only" onChange={(e) => { const files = [...(e.target.files ?? [])]; if (files.length) load(files); e.target.value = ""; }} />
    </label>
  );
}

/** Suit l'envoi sur toutes les pages de l'administration. */
export function ImportProgress() {
  const { step, message, notes } = useImport();
  if (!step && !message) return null;
  return (
    <div role="status" className={`fixed inset-x-0 bottom-16 z-30 max-h-[50vh] overflow-y-auto px-5 py-4 text-white lg:right-6 lg:bottom-6 lg:left-auto lg:w-[26rem] ${step ? "bg-brand" : "bg-ink"}`}>
      <p className="text-lg font-semibold">{step || message?.text}</p>
      {step && <p>Vous pouvez changer de page ici. Ne fermez pas cet onglet.</p>}
      {!step && notes.length > 0 && <ul className="mt-2 flex flex-col gap-1 [overflow-wrap:anywhere]">{notes.map((note) => <li key={note}>{note}</li>)}</ul>}
      {!step && <button type="button" onClick={clearImport} className="mt-2 min-h-11 font-semibold underline underline-offset-4">Fermer</button>}
    </div>
  );
}
