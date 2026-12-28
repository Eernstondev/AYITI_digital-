"use client";

import { useState } from "react";
import { Table } from "@/components/ui/table";
import type { DemoCertificate } from "@/lib/demo/admin";

export function CertificateManager({ initial }: { initial: DemoCertificate[] }) {
  const [revoked, setRevoked] = useState<string[]>([]);
  return (
    <Table head={["Numéro", "Étudiant", "Formation", "Statut", "Action"]} rows={initial.map((c) => {
      const off = revoked.includes(c.number);
      return [c.number, c.student, c.course, off ? "Révoqué" : "Valide",
        off ? "" : <button key="a" type="button" onClick={() => setRevoked([...revoked, c.number])} aria-label={`Révoquer ${c.number}`} className="min-h-9 cursor-pointer font-semibold text-[#b42318] hover:underline">Révoquer</button>];
    })} />
  );
}
