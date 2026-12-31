import { getAdmin } from "./supabase/admin";
import { tranzakKeys, verifyPayment } from "./tranzak";

/**
 * Contrôle un paiement chez Tranzak, puis valide le ticket ou ouvre la formation dans la base.
 * Peut être rappelé sans risque : la base ne valide qu'une fois chaque transaction.
 */
export async function settlePayment(transaction: string): Promise<"paid" | "pending" | "failed"> {
  const payment = await verifyPayment(transaction);
  if (payment?.status === "failed") return "failed";
  if (payment?.status !== "completed" || payment.currency !== "HTG") return "pending";

  const admin = getAdmin();
  if (!admin) {
    console.error("SUPABASE_SECRET_KEY manque : paiement non enregistré", transaction);
    return "pending";
  }
  const ticket = await admin.rpc("confirm_ticket_payment", {
    p_ticket: payment.reference, p_provider: payment.payment_method, p_transaction: payment.transaction_id, p_amount: Number(payment.amount), p_test: tranzakKeys()?.key.startsWith("tk_test_") ?? false,
  });
  const { data, error } = ticket.error || ticket.data !== "not_ticket" ? ticket : await admin.rpc("confirm_gateway_payment", {
    p_order: payment.reference, p_provider: payment.payment_method, p_transaction: payment.transaction_id, p_amount: Number(payment.amount),
  });
  // L'argent est reçu : on n'annonce jamais un échec ici, pour ne pas faire payer deux fois.
  if (error) console.error("Paiement non enregistré", transaction, error.message);
  else if (data === "duplicate") console.error("Commande payée deux fois, à rembourser", transaction);
  return error ? "pending" : "paid";
}
