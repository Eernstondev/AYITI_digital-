/** Discussion WhatsApp avec un numéro. Un numéro de huit chiffres est haïtien. */
export function whatsapp(phone: string, text: string) {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits.length === 8 ? `509${digits}` : digits}?text=${encodeURIComponent(text)}`;
}
