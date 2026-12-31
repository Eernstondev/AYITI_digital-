"use server";

import { randomUUID } from "node:crypto";
import { act, fail, pick, type Result, slugify, text, whole } from "@/lib/act";
import { fromLocal } from "@/lib/events";

type Form = Record<string, string>;
const problems = {
  SOLD_OUT: "Il ne reste plus assez de places pour ce tarif.", BAD_GROUP: "Un ticket est pour 1 à 5 personnes.", CLOSED: "Ce tarif n'existe plus.",
};

export async function handleRequest(id: string, done: boolean): Promise<Result> {
  return act((db) => db.from("department_requests").update({ handled_at: done ? new Date().toISOString() : null }).eq("id", id).select("id").single());
}

function dates(form: Form) {
  const start = fromLocal(text(form.starts_at, 16));
  const end = form.ends_at ? fromLocal(text(form.ends_at, 16)) : null;
  if (!start) return null;
  return { starts_at: start.toISOString(), ends_at: end && end > start ? end.toISOString() : null, wrongEnd: Boolean(form.ends_at) && !(end && end > start) };
}

export async function createEvent(form: Form): Promise<Result> {
  const title = text(form.title, 120);
  const when = dates(form);
  if (title.length < 3) return fail("Donnez un nom à l'événement.");
  if (!when) return fail("Choisissez la date et l'heure.");
  return act((db) => db.from("events").insert({ title, slug: `${slugify(title).slice(0, 80) || "evenement"}-${randomUUID().slice(0, 4)}`, starts_at: when.starts_at, kind: pick(form.kind, ["meeting", "training"]) }).select("id").single());
}

export async function saveEvent(id: string, form: Form): Promise<Result> {
  const title = text(form.title, 120);
  const when = dates(form);
  if (title.length < 3) return fail("Donnez un nom à l'événement.");
  if (!when) return fail("Choisissez la date et l'heure.");
  if (when.wrongEnd) return fail("L'heure de fin doit être après l'heure de début.");
  return act((db) => db.from("events").update({ title, kind: pick(form.kind, ["meeting", "training"]), place: text(form.place, 200), description: text(form.description, 3000), starts_at: when.starts_at, ends_at: when.ends_at }).eq("id", id).select("id").single());
}

export async function setEvent(id: string, change: "publish" | "hide" | "open" | "close" | "cancel" | "restore" | "newKey"): Promise<Result> {
  const values = {
    publish: { is_published: true }, hide: { is_published: false }, open: { sales_open: true }, close: { sales_open: false },
    cancel: { cancelled_at: new Date().toISOString() }, restore: { cancelled_at: null }, newKey: { door_key: randomUUID() },
  }[change];
  if (!values) return fail("Action inconnue.");
  return act(async (db) => {
    if (change === "publish") {
      const { count } = await db.from("ticket_types").select("id", { count: "exact", head: true }).eq("event_id", id);
      if (!count) return { error: { code: "NO_TYPE", message: "" } };
    }
    return db.from("events").update(values).eq("id", id).select("id").single();
  }, { NO_TYPE: "Ajoutez d'abord un tarif, même gratuit." });
}

export async function saveType(event: string, id: string | null, form: Form): Promise<Result> {
  const name = text(form.name, 40);
  const price = whole(form.price, 0, 1_000_000);
  const places = whole(form.places, 1, 100_000);
  if (!name) return fail("Donnez un nom au tarif, par exemple Standard.");
  if (price === null) return fail("Le prix doit être un nombre entier de gourdes, 0 pour gratuit.");
  if (places === null) return fail("Indiquez le nombre de places.");
  const values = { name, price_htg: price, places };
  return act((db) => (id ? db.from("ticket_types").update(values).eq("id", id) : db.from("ticket_types").insert({ ...values, event_id: event, position: Math.floor(Date.now() / 1000) % 1_000_000_000 })).select("id").single(), { "23505": "Ce tarif existe déjà." });
}
export async function removeType(id: string): Promise<Result> {
  return act((db) => db.from("ticket_types").delete().eq("id", id).select("id").single(), { "23503": "Des tickets utilisent ce tarif : il ne peut plus être retiré. Mettez ses places au nombre déjà vendu pour l'arrêter." });
}

/** Vente à la main, payée en espèces. Rend le code du ticket. */
export async function sellTicket(form: Form): Promise<Result> {
  return act(async (db) => {
    const { data, error } = await db.rpc("sell_ticket", { p_type: form.type, p_people: Number(form.people), p_first: text(form.first_name, 60), p_last: text(form.last_name, 60), p_email: text(form.email, 254), p_phone: text(form.phone, 30) });
    return { error: error && { code: error.message in problems ? error.message : error.code, message: error.message }, data: { id: data } };
  }, { ...problems, "23514": "Vérifiez le nom et le téléphone." });
}
export async function changeTicket(id: string, action: "cancel" | "reset"): Promise<Result> {
  return act((db) => db.rpc("change_ticket", { p_ticket: id, p_action: action }));
}
export async function markSent(id: string): Promise<Result> {
  return act((db) => db.from("tickets").update({ sent_at: new Date().toISOString() }).eq("id", id).select("id").single());
}
