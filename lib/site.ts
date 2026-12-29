/** Réglages de l'institution. Étape 2 : table site_settings de Supabase. */
export const site = {
  launchYear: 2027,
  /** Ex. { name: "Facebook", url: "https://..." } */
  socials: [] as { name: string; url: string }[],
};

/** Adresse publique du site. Elle suit le nom de domaine choisi dans Vercel. */
export const siteUrl = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "ayitidigital.vercel.app"}`;
