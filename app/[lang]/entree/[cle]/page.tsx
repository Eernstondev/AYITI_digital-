import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DoorScanner } from "@/components/events/door-scanner";
import type { Door } from "@/lib/actions/tickets";
import { getVisitor } from "@/lib/supabase/visitor";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Entrée", robots: { index: false }, referrer: "no-referrer" };

/** Scanner de l'entrée. L'adresse est secrète : elle remplace le compte pour l'équipe d'accueil. */
export default async function DoorPage({ params }: PageProps<"/[lang]/entree/[cle]">) {
  const { cle } = await params;
  if (!/^[0-9a-f-]{36}$/.test(cle)) notFound();
  const { data } = (await getVisitor()?.rpc("door_event", { p_door: cle })) ?? { data: null };
  if (!data) notFound();
  return <DoorScanner cle={cle} start={data as Door} />;
}
