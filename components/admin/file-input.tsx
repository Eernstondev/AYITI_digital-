"use client";

import { useState } from "react";
import { uploadAddress } from "@/lib/actions/admin";

const LIMIT = 50; // Mo, limite du stockage.

/** Envoie un fichier directement au stockage et rend son chemin. */
export function FileInput({ lesson, label, accept, onSent }: { lesson: string; label: string; accept: string; onSent: (path: string) => void }) {
  const [percent, setPercent] = useState<number>();
  const [error, setError] = useState("");

  async function send(file: File) {
    if (file.size > LIMIT * 1_000_000) return setError(`Ce fichier dépasse ${LIMIT} Mo. Pour une longue vidéo, utilisez un lien YouTube.`);
    setError("");
    setPercent(0);
    const target = await uploadAddress(lesson, file.type).catch(() => null);
    const sent = target && await new Promise<boolean>((resolve) => {
      const request = new XMLHttpRequest();
      request.upload.onprogress = (e) => setPercent(Math.round((e.loaded / e.total) * 100));
      request.onload = () => resolve(request.status === 200);
      request.onerror = () => resolve(false);
      request.open("PUT", target.url);
      request.setRequestHeader("content-type", file.type);
      request.send(file);
    });
    setPercent(undefined);
    if (target && sent) onSent(target.path);
    else setError("Le fichier n'a pas pu être envoyé. Vérifiez son format et réessayez.");
  }
  return (
    <div>
      <label className={`btn-line ${percent === undefined ? "" : "pointer-events-none"} has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-brand`}>
        {percent === undefined ? label : `Envoi, ${percent} %`}
        <input type="file" accept={accept} disabled={percent !== undefined} className="sr-only" onChange={(e) => { const file = e.target.files?.[0]; if (file) send(file); e.target.value = ""; }} />
      </label>
      {error && <p role="alert" className="mt-3 bg-ink px-4 py-3 text-white">{error}</p>}
    </div>
  );
}
