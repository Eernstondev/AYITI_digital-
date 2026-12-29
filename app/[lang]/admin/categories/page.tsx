import { Categories } from "@/components/admin/categories";
import { Heading } from "@/components/admin/parts";
import { requireStaff } from "@/lib/admin";

export default async function AdminCategories() {
  const { data, error } = await (await requireStaff()).from("categories").select("id, slug, name").order("position");
  if (error) throw new Error(error.message);
  return <><Heading>Catégories</Heading><Categories items={data} /></>;
}
