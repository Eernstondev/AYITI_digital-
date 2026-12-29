"use client";

import { useState } from "react";

const LIMIT = 50; // Mo, limite du stockage.
const french = { sending: "Envoi, {n} %", tooBig: `Ce fichier dépasse ${LIMIT} Mo.`, failed: "Le fichier n'a pas pu être envoyé. Vérifiez son format et réessayez." };

type Props = { address: (file: File) => Promise<{ url: string; path: string } | null>; label: string; accept: string; t?: typeof french; onSent: (path: string, name: string) => void };

/** Envoie un fichier directement au stockage et rend son chemin. */
export function FileInput({ address, label, accept, t = french, onSent }: Props) {
  const [percent, setPercent] = useState<number>();
  const [error, setError] = useState("");

  async function send(file: File) {
    if (file.size > LIMIT * 1_000_000) return setError(t.tooBig);
    setError("");
    setPercent(0);
    const target = await address(file).catch(() => null);
    const sent = target && await new Promise<boolean>((resolve) => {
      const request = new XMLHttpRequest();
      request.upload.onprogress = (e) => setPercent(Math.round((e.loaded / e.total) * 100));
      request.onload = () => resolve(request.status === 200);
      request.onerror = () => resolve(false);
      request.open("PUT", target.url);
      request.setRequestHeader("content-type", file.type || "application/octet-stream");
      request.send(file);
    });
    setPercent(undefined);
    if (target && sent) onSent(target.path, file.name);
    else setError(t.failed);
  }
  return (
    <div>
      <label className={`btn-line ${percent === undefined ? "" : "pointer-events-none"} has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-brand`}>
        {percent === undefined ? label : t.sending.replace("{n}", String(percent))}
        <input type="file" accept={accept} disabled={percent !== undefined} className="sr-only" onChange={(e) => { const file = e.target.files?.[0]; if (file) send(file); e.target.value = ""; }} />
      </label>
      {error && <p role="alert" className="mt-3 bg-ink px-4 py-3 text-white">{error}</p>}
    </div>
  );
}
