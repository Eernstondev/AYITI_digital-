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
      <button className="btn min-h-12">{submit}</button>
      <div role="status">
        {sent && (
          <p className="flex flex-col items-start gap-2 bg-soft p-4 text-navy">
            {done}
            {next && <Link href={next.href} className="font-semibold text-blue hover:underline">{next.label}</Link>}
          </p>
        )}
      </div>
    </form>
  );
}
