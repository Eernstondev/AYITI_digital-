"use client";

import { useState } from "react";
import { certificatePdf } from "./pdf";

/** Télécharge le certificat affiché en PDF. Si le navigateur ne sait pas le faire, ouvre l'impression. */
export function DownloadButton({ label, name }: { label: string; name: string }) {
  const [busy, setBusy] = useState(false);
  async function download() {
    const svg = document.querySelector<SVGSVGElement>("svg.certificate");
    if (!svg) return;
    setBusy(true);
    try {
      const url = URL.createObjectURL(await certificatePdf(svg));
      const link = Object.assign(document.createElement("a"), { href: url, download: `${name}.pdf` });
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      console.error("Certificat", error);
      window.print();
    }
    setBusy(false);
  }
  return <button type="button" onClick={download} disabled={busy} aria-busy={busy} className="btn min-h-14 text-lg">{label}</button>;
}
