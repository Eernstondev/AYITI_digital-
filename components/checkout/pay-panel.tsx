"use client";

import { Lock } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { startPayment } from "@/lib/actions/payment";
import type { Lang, Messages } from "@/lib/i18n";

export const providers = { moncash: "MonCash", natcash: "NatCash" };
type Provider = keyof typeof providers;
type Props = {
  t: Messages["checkout"]; lang: Lang; slug: string; title: string; duration: string; price: string;
  customer: Record<string, string>; notice?: string; onPaid: () => void;
};

/** Choix de MonCash ou NatCash, puis départ vers la page de paiement sécurisée. */
export function PayPanel({ t, lang, slug, title, duration, price, customer, notice, onPaid }: Props) {
  const [provider, setProvider] = useState<Provider>("moncash");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(notice);

  // Retour avec le bouton « précédent » du navigateur : le formulaire redevient utilisable.
  useEffect(() => {
    const reset = () => setBusy(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  async function pay(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      const result = await startPayment({ slug, lang, method: provider, name: customer.first_name ? `${customer.first_name} ${customer.last_name ?? ""}` : "", email: customer.email ?? "", phone: customer.phone ?? "" });
      if ("url" in result) return window.location.assign(result.url);
      if ("paid" in result) return onPaid();
    } catch {
      // Connexion coupée : même message que pour un refus.
    }
    setBusy(false);
    setError(t.payError);
  }

  return (
    <form onSubmit={pay} className="relative isolate overflow-hidden bg-brand px-4 py-10 text-white sm:px-[18vw] sm:py-16 [&_:focus-visible]:outline-white">
      <span aria-hidden className="drift absolute -top-24 -right-20 -z-10 size-80 rounded-full bg-black/70 blur-3xl" />
      <span aria-hidden className="drift absolute -bottom-32 -left-24 -z-10 size-96 rounded-full bg-[#6d0a10] blur-3xl [animation-delay:-7s]" />
      <div className="glass max-w-xl rounded-[2rem] p-6 sm:p-10">
        <p className="text-lg font-medium">{title}<span className="block font-normal text-white/85">{duration}</span></p>
        <p className="mt-3 text-[13vw] leading-none font-bold tracking-[-0.05em] sm:text-7xl">{price}</p>
        <fieldset className="mt-9">
          <legend className="mb-3 text-lg">{t.payText}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {(Object.keys(providers) as Provider[]).map((p) => (
              <label key={p} className="glass flex min-h-20 cursor-pointer items-center justify-center rounded-2xl text-2xl font-bold tracking-[-0.03em] transition-[background-color,color,scale] duration-300 active:scale-[0.97] has-checked:bg-white has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-white">
                <input type="radio" name="provider" value={p} checked={provider === p} onChange={() => setProvider(p)} disabled={busy} className="sr-only" />{providers[p]}
              </label>
            ))}
          </div>
        </fieldset>
        {error && <p role="alert" className="mt-5 rounded-2xl bg-black/50 px-4 py-3">{error}</p>}
        <button disabled={busy} className="mt-5 flex min-h-16 w-full cursor-pointer items-center justify-center rounded-2xl bg-ink px-6 text-lg font-medium transition-[background-color,scale] hover:bg-neutral-800 active:scale-[0.98] disabled:cursor-wait">
          <span role="status">{busy ? t.opening.replace("{provider}", providers[provider]) : t.confirmPay}</span>
        </button>
        <p className="mt-5 flex items-center justify-center gap-2"><Lock aria-hidden className="size-4" />{t.secure}</p>
      </div>
    </form>
  );
}
