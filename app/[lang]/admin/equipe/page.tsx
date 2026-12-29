import { notFound } from "next/navigation";
import { Heading } from "@/components/admin/parts";
import { type Member, Team } from "@/components/admin/team";
import { getStaff } from "@/lib/admin";

export default async function AdminTeam() {
  const staff = await getStaff();
  if (!staff?.roles.includes("super_admin")) notFound();
  const { data, error } = await staff.supabase.rpc("team_list");
  if (error) throw new Error(error.message);
  return <div className="space"><Heading>Équipe</Heading><Team members={data as Member[]} /></div>;
}
