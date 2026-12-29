"use client";

import { useState } from "react";
import { Table } from "@/components/ui/table";
import type { DemoPayment } from "@/lib/demo/admin";
import { formatPrice } from "@/lib/format";

export function PaymentManager({ initial }: { initial: DemoPayment[] }) {
  const [payments, setPayments] = useState(initial);
  const decide = (reference: string, status: DemoPayment["status"]) =>
    setPayments((now) => now.map((p) => (p.reference === reference ? { ...p, status } : p)));
  return (
    <Table head={["Référence", "Étudiant", "Moyen", "Montant", "Statut", "Action"]} rows={payments.map((p) => [
      p.reference, p.student, p.method, formatPrice(p.amount), p.status,
      p.status === "À vérifier" ? (
        <span key="a" className="flex gap-4">
          <button type="button" onClick={() => decide(p.reference, "Validé")} aria-label={`Valider ${p.reference}`} className="min-h-9 cursor-pointer font-semibold text-brand hover:underline">Valider</button>
          <button type="button" onClick={() => decide(p.reference, "Refusé")} aria-label={`Refuser ${p.reference}`} className="min-h-9 cursor-pointer font-semibold text-[#b42318] hover:underline">Refuser</button>
        </span>
      ) : "",
    ])} />
  );
}
