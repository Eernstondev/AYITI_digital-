"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";

type Props = { children: ReactNode; submit: string; done: string; next?: { href: string; label: string } };

/** Formulaire de l'étape 1 : il valide les champs mais n'envoie rien, et le dit. */
export function DemoForm({ children, submit, done, next }: Props) {
  const [sent, setSent] = useState(false);
  return (
    <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="flex flex-col gap-5">
      {children}
      <button className="btn min-h-14 font-sans text-lg">{submit}</button>
      <div role="status">
        {sent && (
          <p className="flex flex-col items-start gap-2 bg-soft p-5 font-sans text-base text-ink">
            {done}
            {next && <Link href={next.href} className="font-semibold text-brand hover:text-ink">{next.label}</Link>}
          </p>
        )}
      </div>
    </form>
  );
}
