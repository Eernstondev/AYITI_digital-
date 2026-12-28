import type { Module } from "../types";

export const officeModules: Module[] = [
  {
    title: "Les fichiers",
    lessons: [
      {
        id: "bur-1", title: "Fichier ou dossier ?",
        text: [
          "Un fichier contient une seule chose : une photo, une lettre ou une chanson. Un dossier contient plusieurs fichiers, comme une chemise en carton qui garde vos papiers.",
          "Donnez à chaque fichier un nom qui dit ce qu'il contient. « CV Marie 2027 » se retrouve plus vite que « Document 14 ».",
        ],
        quiz: { question: "Où rangez-vous plusieurs lettres ensemble ?", options: ["Dans un fichier", "Dans un dossier", "Dans une photo"], answer: 1, explanation: "Le dossier sert à regrouper plusieurs fichiers." },
      },
      {
        id: "bur-2", title: "Retrouver un fichier",
        text: [
          "Sur Android, ouvrez l'application Files. Sur iPhone, ouvrez Fichiers. Touchez la loupe et écrivez un mot du nom du fichier.",
          "Si vous venez de télécharger le document, regardez d'abord dans « Téléchargements » : c'est là que le téléphone le place le plus souvent.",
        ],
      },
    ],
  },
  {
    title: "Les documents",
    lessons: [
      {
        id: "bur-3", title: "Écrire une lettre",
        text: [
          "Une lettre comporte votre nom, la date, le nom du destinataire, l'objet, le message et votre signature.",
          "Écrivez d'abord tout le texte. Occupez-vous ensuite de la mise en forme : une seule police, une taille de 11 ou 12, et une ligne vide entre les paragraphes.",
        ],
        quiz: { question: "À quoi sert l'objet d'une lettre ?", options: ["À signer la lettre", "À donner la date", "À dire en une ligne le sujet de la lettre"], answer: 2, explanation: "Le lecteur sait tout de suite pourquoi vous écrivez." },
      },
      {
        id: "bur-4", title: "Un budget qui se calcule seul",
        text: [
          "Dans un tableur, chaque case a une adresse. La case de la colonne B, ligne 2, s'appelle B2.",
          "Écrivez vos dépenses de B2 à B5. Dans la case B6, écrivez =SUM(B2:B5). Sur certains téléphones en français, la formule s'écrit =SOMME(B2:B5).",
          "Changez une dépense : le total change tout de suite.",
        ],
        quiz: { question: "Que fait =SUM(B2:B5) ?", options: ["Elle additionne les cases B2 à B5", "Elle additionne seulement B2 et B5", "Elle efface les cases"], answer: 0, explanation: "Le signe : veut dire « de B2 jusqu'à B5 »." },
      },
    ],
  },
];
