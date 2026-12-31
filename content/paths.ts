import type { Lang } from "@/lib/langs";

type Text = { title: string; text: string };

/** Parcours : des formations du catalogue, dans l'ordre conseillé. Une formation qui n'est pas en ligne est simplement passée. */
export const paths: { id: string; courses: string[]; text: Record<Lang, Text> }[] = [
  {
    id: "ordinateur",
    courses: ["utilisation-internet-et-securite-numerique", "initiation-informatique-bureautique", "intelligence-artificielle-pour-debutants", "excel-avance-analyse-donnees"],
    text: {
      fr: { title: "Être à l’aise sur un ordinateur", text: "Pour ceux qui commencent, ou qui veulent travailler dans un bureau." },
      ht: { title: "Santi w alèz sou yon òdinatè", text: "Pou moun k ap kòmanse, oswa ki vle travay nan yon biwo." },
      en: { title: "Feel at ease on a computer", text: "For beginners, or anyone who wants to work in an office." },
    },
  },
  {
    id: "web",
    courses: ["initiation-programmation-python", "developpement-web-html-css-javascript", "initiation-aux-bases-de-donnees", "introduction-cybersecurite"],
    text: {
      fr: { title: "Devenir développeur web", text: "On apprend à penser en code, puis on construit un vrai site, avec ses données et sa sécurité." },
      ht: { title: "Vin devlopè web", text: "Ou aprann panse ak kòd, epi ou bati yon vrè sit, ak done li ak sekirite li." },
      en: { title: "Become a web developer", text: "Learn to think in code, then build a real site, with its data and its security." },
    },
  },
  {
    id: "entreprise",
    courses: ["bases-de-l-entrepreneuriat", "comment-creer-son-entreprise", "elaboration-d-un-business-plan", "gestion-petite-entreprise"],
    text: {
      fr: { title: "Lancer son entreprise", text: "De l’idée au plan, puis à la gestion de tous les jours." },
      ht: { title: "Lanse biznis ou", text: "Soti nan lide a, rive nan plan an, epi nan jesyon chak jou." },
      en: { title: "Start your business", text: "From the idea to the plan, then to running it every day." },
    },
  },
  {
    id: "vendre",
    courses: ["marketing-digital", "community-management", "techniques-de-vente-et-negociation", "e-commerce-vendre-en-ligne", "service-client-et-relation-commerciale"],
    text: {
      fr: { title: "Vendre et se faire connaître", text: "Pour un commerce, une marque, ou pour travailler chez quelqu’un qui vend." },
      ht: { title: "Vann epi fè moun konnen w", text: "Pou yon komès, yon mak, oswa pou travay kay yon moun k ap vann." },
      en: { title: "Sell and get known", text: "For a shop, a brand, or to work for someone who sells." },
    },
  },
  {
    id: "emploi",
    courses: ["techniques-de-communication", "redaction-professionnelle", "preparation-entretiens-embauche", "prise-de-parole-en-public", "anglais-pour-le-travail-debutant"],
    text: {
      fr: { title: "Trouver un emploi et y grandir", text: "Bien parler, bien écrire, et arriver prêt à l’entretien." },
      ht: { title: "Jwenn yon travay epi grandi ladan l", text: "Pale byen, ekri byen, epi rive tou pare nan entèvyou a." },
      en: { title: "Find a job and grow in it", text: "Speak well, write well, and arrive ready for the interview." },
    },
  },
];
