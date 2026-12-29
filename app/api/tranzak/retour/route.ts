import { type NextRequest, NextResponse } from "next/server";
import { getCourse } from "@/lib/courses";
import { isLang } from "@/lib/langs";
import { readOrder, saveOrder } from "@/lib/orders";
import { methods, readPayment, signatureOk, tranzakKeys } from "@/lib/tranzak";

const FRESH = 30 * 60; // Un ancien lien de retour ne doit pas resservir.

/** Retour du client après MonCash ou NatCash. Ce passage ne prouve rien : la page suivante vérifie le paiement. */
export async function GET(request: NextRequest) {
  const keys = tranzakKeys();
  const query = request.url.split("?")[1] ?? "";
  const cut = query.lastIndexOf("&signature=");
  if (!keys || cut < 0 || !signatureOk(query.slice(0, cut), query.slice(cut + 11), keys.secret)) return new NextResponse(null, { status: 403 });

  const { searchParams } = request.nextUrl;
  const id = searchParams.get("transaction_id") ?? "";
  let order = await readOrder();

  // Retour dans un autre navigateur : la commande est retrouvée chez Tranzak.
  if (order?.transaction !== id && Math.abs(Date.now() / 1000 - Number(searchParams.get("timestamp"))) < FRESH) {
    const payment = await readPayment(id);
    const course = getCourse(String(payment?.metadata?.slug));
    const lang = String(payment?.metadata?.lang);
    const method = methods.find((m) => m === payment?.payment_method);
    if (payment?.reference && course && method && isLang(lang)) {
      order = {
        reference: payment.reference, transaction: id, slug: course.slug, lang, price: course.price,
        method, name: payment.customer?.name ?? "", url: "", created: 0,
      };
      await saveOrder(order);
    }
  }
  const path = order?.transaction === id ? `/${order.lang}/formations/${order.slug}/achat?paiement=retour` : "/formations";
  return NextResponse.redirect(new URL(path, request.url));
}
