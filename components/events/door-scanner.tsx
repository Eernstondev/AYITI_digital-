"use client";

import jsQR from "jsqr";
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { type Door, findTicket, type Found, type Scan, scanTicket } from "@/lib/actions/tickets";

const texts: Record<Scan["result"], string> = {
  ok: "Entrez", used: "Déjà utilisé", choose: "Combien entrent ?", unpaid: "Pas payé", cancelled: "Ticket annulé", unknown: "Ticket inconnu", other_event: "Autre événement", closed: "Lien fermé", offline: "Pas de connexion",
};
const persons = (n: number) => `${n} personne${n > 1 ? "s" : ""}`;
const hour = (date: string) => new Date(date).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
/** Le QR contient l'adresse du ticket. Le code tapé à la main peut avoir des tirets. */
const readCode = (value: string) => value.match(/([0-9A-F]{12})\/?$/i)?.[1] ?? value.replace(/[^0-9A-F]/gi, "").match(/^[0-9A-F]{12}$/i)?.[0];

export function DoorScanner({ cle, start }: { cle: string; start: Door }) {
  const video = useRef<HTMLVideoElement>(null);
  const busy = useRef(false);
  const last = useRef({ code: "", at: 0 });
  const [door, setDoor] = useState(start);
  const [camera, setCamera] = useState<"off" | "on" | "refused">("off");
  const [scan, setScan] = useState<Scan>();
  const [found, setFound] = useState<Found[]>();
  const [typed, setTyped] = useState("");

  const check = useCallback(async (code: string, people?: number) => {
    busy.current = true;
    const answer = await scanTicket(cle, code, people).catch(() => ({ scan: { result: "offline" } as Scan, door: null }));
    if (answer.door) setDoor(answer.door);
    setScan({ ...answer.scan, code });
    navigator.vibrate?.(answer.scan.result === "ok" ? 120 : [80, 60, 80, 60, 80]);
  }, [cle]);

  const next = useCallback(() => {
    setScan(undefined);
    setFound(undefined);
    setTyped("");
    last.current.at = Date.now();
    busy.current = false;
  }, []);

  // Lit une image de la caméra huit fois par seconde.
  useEffect(() => {
    if (camera !== "on") return;
    let stream: MediaStream | undefined;
    let stopped = false;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } } }).then((s) => {
      if (stopped) return s.getTracks().forEach((track) => track.stop());
      stream = s;
      if (video.current) video.current.srcObject = s;
    }).catch(() => setCamera("refused"));
    const timer = setInterval(() => {
      const view = video.current;
      if (busy.current || !view?.videoWidth || !ctx) return;
      const scale = Math.min(1, 640 / view.videoWidth);
      canvas.width = Math.round(view.videoWidth * scale);
      canvas.height = Math.round(view.videoHeight * scale);
      ctx.drawImage(view, 0, 0, canvas.width, canvas.height);
      const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const value = jsQR(image.data, image.width, image.height, { inversionAttempts: "dontInvert" })?.data;
      if (!value) return;
      const code = readCode(value) ?? "";
      // Le même ticket reste souvent devant la caméra : il n'est pas relu tout de suite.
      if (code === last.current.code && Date.now() - last.current.at < 5000) return;
      last.current = { code, at: Date.now() };
      if (code) check(code);
      else { busy.current = true; setScan({ result: "unknown" }); }
    }, 125);
    return () => {
      stopped = true;
      clearInterval(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [camera, check]);

  // Une entrée acceptée s'efface seule, pour garder la file rapide.
  useEffect(() => {
    if (scan?.result !== "ok" || scan.test) return;
    const timer = setTimeout(next, 2500);
    return () => clearTimeout(timer);
  }, [scan, next]);

  async function search(e: FormEvent) {
    e.preventDefault();
    const code = readCode(typed.trim());
    if (code) return check(code);
    setFound(await findTicket(cle, typed).catch(() => []));
  }

  const left = (scan?.people ?? 0) - (scan?.entered ?? 0);
  const choices = scan?.result === "choose" ? [5, 4, 3, 2, 1].filter((n) => n <= left) : [];
  return (
    <main className="flex min-h-dvh flex-col bg-ink text-white [&_:focus-visible]:outline-white">
      <header className="flex items-start justify-between gap-4 px-5 py-4">
        <h1 className="min-w-0 text-xl leading-tight [overflow-wrap:anywhere]">{door.title}</h1>
        <p className="shrink-0 text-right leading-tight"><strong className="block text-3xl tracking-[-0.04em]">{door.entered} / {door.expected}</strong>entrés</p>
      </header>

      <div className="relative flex min-h-[55dvh] flex-1 items-center justify-center overflow-hidden bg-neutral-900">
        {camera === "on" ? (
          <>
            <video ref={video} autoPlay muted playsInline className="absolute inset-0 size-full object-cover" />
            <span aria-hidden className="relative size-60 border-4 border-white" />
          </>
        ) : (
          <div className="flex flex-col items-center gap-4 px-6 text-center">
            <button type="button" onClick={() => setCamera("on")} className="btn min-h-16 text-xl">Ouvrir la caméra</button>
            {camera === "refused" && <p role="alert" className="max-w-sm">La caméra est bloquée. Autorisez-la dans les réglages du navigateur, ou tapez le code du ticket.</p>}
          </div>
        )}
      </div>

      <form onSubmit={search} className="flex flex-col gap-3 px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <label className="font-medium" htmlFor="recherche">Pas de QR ? Code, nom ou téléphone</label>
        <div className="flex gap-3">
          <input id="recherche" value={typed} onChange={(e) => setTyped(e.target.value)} required minLength={3} maxLength={60} autoComplete="off" className="field" />
          <button className="btn shrink-0 px-5">Chercher</button>
        </div>
        {found?.length === 0 && <p role="status">Aucun ticket payé ne correspond.</p>}
        <ul className="flex flex-col gap-2">
          {found?.map((f) => (
            <li key={f.code}>
              <button type="button" onClick={() => check(f.code)} className="flex min-h-16 w-full cursor-pointer items-center justify-between gap-4 bg-white px-4 py-2 text-left text-ink">
                <span className="min-w-0"><strong className="block">{f.name}</strong>Tél. …{f.phone}</span><span className="shrink-0">{f.entered} / {f.people}</span>
              </button>
            </li>
          ))}
        </ul>
      </form>

      {scan && (
        <div role="alertdialog" aria-label={texts[scan.result]} className={`fixed inset-0 z-10 flex flex-col justify-between overflow-y-auto p-6 ${scan.result === "choose" || (scan.result === "ok" && scan.test) ? "bg-ink" : scan.result === "ok" ? "bg-ok" : "bg-brand"}`}>
          <div className="pt-[8dvh]">
            <p className="text-[17vw] leading-[0.95] font-bold tracking-[-0.05em] sm:text-8xl">{texts[scan.result]}</p>
            {scan.name && <p className="mt-6 text-3xl font-semibold [overflow-wrap:anywhere]">{scan.name}</p>}
            {scan.type && <p className="mt-1 text-2xl">{scan.type}, {persons(scan.people ?? 1)}</p>}
            {scan.result === "ok" && (scan.people ?? 1) > 1 && <p className="mt-4 text-2xl font-semibold">{persons(scan.now ?? 1)} maintenant. Reste {left}.</p>}
            {scan.result === "used" && scan.at && <p className="mt-4 text-2xl">Entrée à {hour(scan.at)}. Ne laissez pas passer.</p>}
            {scan.result === "offline" && <p className="mt-4 text-2xl">Vérifiez Internet, puis scannez à nouveau.</p>}
            {scan.test && <p className="mt-4 bg-white px-4 py-3 text-xl font-semibold text-ink">Ticket d&apos;essai : aucun argent n&apos;a été reçu.</p>}
          </div>
          <div className="mt-8 flex flex-col gap-3">
            {choices.map((n) => (
              <button key={n} type="button" onClick={() => check(scan.code ?? "", n)} className={n === left ? "btn min-h-16 text-xl" : "btn-line min-h-14 text-lg"}>{n === left && n > 1 ? `Les ${n} entrent` : persons(n)}</button>
            ))}
            <button type="button" autoFocus={scan.result !== "choose"} onClick={next} className="min-h-16 w-full cursor-pointer border-2 border-white text-xl font-semibold">{scan.result === "choose" ? "Annuler" : "Suivant"}</button>
          </div>
        </div>
      )}
    </main>
  );
}
