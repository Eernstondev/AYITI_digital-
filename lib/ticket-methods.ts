export type Row = {
  id: string; code: string; people: number; first_name: string; last_name: string; email: string; phone: string; amount_htg: number; status: "pending" | "paid" | "cancelled";
  method: keyof typeof ticketMethods; transaction: string | null; extra_transaction: string | null; is_test: boolean; entered: number; sent_at: string | null; created_at: string; type: { name: string };
};
export const ticketMethods = { moncash: "MonCash", natcash: "NatCash", cash: "Espèces", free: "Gratuit" };
