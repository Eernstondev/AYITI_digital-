import type { Lang } from "@/lib/langs";

/** `sections` : le titre, puis les paragraphes. */
export type Legal = { title: string; intro: string; updated: string; sections: string[][] };

export const legal: Record<Lang, { terms: Legal; privacy: Legal }> = {
  "fr": {
    "terms": {
      "title": "Conditions.",
      "intro": "Les règles simples entre vous et AYITI DIGITAL quand vous utilisez le site ou achetez une formation.",
      "updated": "Dernière mise à jour : 29 décembre 2026.",
      "sections": [
        [
          "Qui sommes-nous",
          "AYITI DIGITAL est une plateforme de formation en ligne dirigée par Elien Ernston, en Haïti. Pour toute question, utilisez la page Contact."
        ],
        [
          "Votre compte",
          "Donnez votre vrai nom : il sera écrit sur vos certificats. Le compte est personnel. Gardez votre mot de passe pour vous.",
          "Si vous avez moins de 18 ans, demandez l’accord d’un parent ou d’un responsable avant de créer un compte ou d’acheter."
        ],
        [
          "Prix et paiement",
          "Les prix sont en gourdes haïtiennes et affichés avant le paiement. Vous payez une seule fois par formation, avec MonCash ou NatCash.",
          "Le paiement est traité par Tranzak. La formation s’ouvre dès que le paiement est confirmé, et vous recevez un numéro de reçu."
        ],
        [
          "Accès à la formation",
          "L’accès reste ouvert tant que la plateforme existe, même si la formation n’est plus en vente. Nous pouvons corriger et améliorer les leçons.",
          "Il vous faut un téléphone ou un ordinateur, et une connexion Internet. Ces frais sont à votre charge."
        ],
        [
          "Remboursement",
          "Nous remboursons si vous avez payé deux fois la même formation, ou si la formation payée ne s’ouvre pas et que nous ne pouvons pas régler le problème.",
          "Écrivez-nous avec votre numéro de reçu. Le remboursement se fait par le même moyen de paiement."
        ],
        [
          "Devoirs, examens et certificats",
          "Le travail que vous envoyez doit être le vôtre. Copier, partager les questions d’un examen ou faire passer l’examen par quelqu’un d’autre peut annuler le résultat et le certificat.",
          "Le certificat est délivré par AYITI DIGITAL. Ce n’est pas un diplôme d’État."
        ],
        [
          "Ce qui est interdit",
          "Vous pouvez utiliser les leçons pour apprendre. Vous ne pouvez pas les copier pour les vendre ou les publier, ni donner l’accès de votre compte à d’autres personnes.",
          "En cas de fraude, nous pouvons fermer le compte, après vous avoir écrit."
        ],
        [
          "Changements",
          "Si ces conditions changent, la nouvelle version paraît sur cette page. Un achat déjà fait garde les conditions du jour de l’achat."
        ]
      ]
    },
    "privacy": {
      "title": "Vos données.",
      "intro": "Ce que nous gardons sur vous, pourquoi, et comment le faire corriger ou effacer.",
      "updated": "Dernière mise à jour : 31 décembre 2026.",
      "sections": [
        [
          "Ce que nous gardons",
          "Votre compte : nom, e-mail, téléphone, pays et langue.",
          "Votre apprentissage : formations, leçons finies, devoirs envoyés, questions posées, notes d’examen et certificats.",
          "Vos achats : formation, montant, moyen de paiement et numéro de transaction. Nous ne voyons jamais votre code MonCash ou NatCash.",
          "Vos messages envoyés par la page Contact et vos demandes pour rejoindre un département.",
          "Vos tickets : nom, e-mail, téléphone, paiement et heure d’entrée. À la porte, l’équipe d’accueil voit votre nom et les quatre derniers chiffres de votre numéro."
        ],
        [
          "Pourquoi",
          "Pour ouvrir vos formations, suivre votre progression, corriger vos devoirs, délivrer vos certificats et vous répondre. Nous ne vendons pas vos données et nous n’affichons pas de publicité."
        ],
        [
          "Qui peut les voir",
          "L’équipe d’AYITI DIGITAL, pour vous aider. Le formateur d’un cours voit votre nom, votre progression, vos devoirs, vos questions et vos notes dans ce cours, mais pas votre téléphone ni votre e-mail. Il peut montrer une question et sa réponse aux autres étudiants du cours, sans votre nom.",
          "Toute personne qui a le numéro de votre certificat peut voir votre nom, la formation et la date : c’est ce qui prouve qu’il est vrai."
        ],
        [
          "Nos fournisseurs",
          "Supabase garde la base de données et les fichiers, aux États-Unis. Vercel héberge le site. Tranzak traite les paiements. Google envoie les e-mails. Si vous ouvrez une vidéo YouTube, YouTube reçoit les informations habituelles d’une visite."
        ],
        [
          "Pendant un examen",
          "Nous comptons les fois où vous quittez la page, et nous affichons votre nom et votre téléphone sur la question. Nous n’utilisons ni votre caméra ni votre micro."
        ],
        [
          "Cookies",
          "Seulement ceux qui font marcher le site : votre connexion, votre langue et votre paiement en cours."
        ],
        [
          "Combien de temps",
          "Tant que votre compte existe. Les paiements et les certificats sont gardés plus longtemps, pour la comptabilité et la vérification."
        ],
        [
          "Vos choix",
          "Vous pouvez corriger votre profil dans votre espace. Pour recevoir une copie de vos données ou fermer votre compte, écrivez-nous par la page Contact."
        ]
      ]
    }
  },
  "ht": {
    "terms": {
      "title": "Kondisyon.",
      "intro": "Règ senp ant ou menm ak AYITI DIGITAL lè w ap sèvi ak sit la oswa w ap achte yon fòmasyon.",
      "updated": "Dènye chanjman : 29 desanm 2026.",
      "sections": [
        [
          "Kiyès nou ye",
          "AYITI DIGITAL se yon platfòm fòmasyon sou entènèt Elien Ernston ap dirije, ann Ayiti. Pou nenpòt kesyon, sèvi ak paj Kontak la."
        ],
        [
          "Kont ou",
          "Bay vrè non ou : se li k ap ekri sou sètifika ou yo. Kont lan se pou ou sèl. Kenbe modpas ou pou tèt ou.",
          "Si ou poko gen 18 an, mande yon paran oswa yon responsab pèmisyon anvan ou kreye yon kont oswa ou achte."
        ],
        [
          "Pri ak peman",
          "Pri yo an goud epi ou wè yo anvan ou peye. Ou peye yon sèl fwa pou chak fòmasyon, ak MonCash oswa NatCash.",
          "Se Tranzak ki trete peman an. Fòmasyon an louvri depi peman an konfime, epi ou resevwa yon nimewo resi."
        ],
        [
          "Aksè nan fòmasyon an",
          "Aksè a rete louvri toutotan platfòm lan egziste, menm si fòmasyon an pa vann ankò. Nou ka korije ak amelyore leson yo.",
          "Ou bezwen yon telefòn oswa yon òdinatè, ak entènèt. Se ou ki peye frè sa yo."
        ],
        [
          "Ranbousman",
          "Nou ranbouse si ou peye menm fòmasyon an de fwa, oswa si fòmasyon ou peye a pa louvri epi nou pa ka rezoud pwoblèm nan.",
          "Ekri nou ak nimewo resi ou. Nou ranbouse ak menm mwayen peman an."
        ],
        [
          "Devwa, egzamen ak sètifika",
          "Travay ou voye a dwe travay pa ou. Kopye, pataje kesyon egzamen, oswa fè yon lòt moun fè egzamen an pou ou ka anile rezilta a ak sètifika a.",
          "Se AYITI DIGITAL ki bay sètifika a. Se pa yon diplòm Leta."
        ],
        [
          "Sa ki entèdi",
          "Ou ka sèvi ak leson yo pou aprann. Ou pa ka kopye yo pou vann oswa pibliye yo, ni bay lòt moun aksè nan kont ou.",
          "Si gen fwod, nou ka fèmen kont lan, apre nou fin ekri ou."
        ],
        [
          "Chanjman",
          "Si kondisyon sa yo chanje, nouvo vèsyon an parèt sou paj sa a. Yon acha ki fèt deja kenbe kondisyon jou acha a."
        ]
      ]
    },
    "privacy": {
      "title": "Done ou yo.",
      "intro": "Sa nou kenbe sou ou, poukisa, ak kijan pou fè korije oswa efase yo.",
      "updated": "Dènye chanjman : 31 desanm 2026.",
      "sections": [
        [
          "Sa nou kenbe",
          "Kont ou : non, imèl, telefòn, peyi ak lang.",
          "Aprantisaj ou : fòmasyon, leson ou fini, devwa ou voye, kesyon ou poze, nòt egzamen ak sètifika.",
          "Acha ou yo : fòmasyon, montan, mwayen peman ak nimewo tranzaksyon. Nou pa janm wè kòd MonCash oswa NatCash ou.",
          "Mesaj ou voye nan paj Kontak la.",
          "Demann ou voye pou antre nan yon depatman, ak tikè ou yo : non, imèl, telefòn, peman ak lè ou antre. Nan pòt la, ekip akèy la wè non w ak kat dènye chif nimewo w."
        ],
        [
          "Poukisa",
          "Pou louvri fòmasyon ou yo, swiv pwogrè ou, korije devwa ou, bay sètifika ou epi reponn ou. Nou pa vann done ou epi nou pa mete piblisite."
        ],
        [
          "Kiyès ki ka wè yo",
          "Ekip AYITI DIGITAL la, pou ede ou. Fòmatè yon kou wè non ou, pwogrè ou, devwa ou, kesyon ou ak nòt ou nan kou sa a, men li pa wè telefòn ou ni imèl ou. Li ka montre lòt etidyan nan kou a yon kesyon ak repons li, san non ou.",
          "Nenpòt moun ki gen nimewo sètifika ou ka wè non ou, fòmasyon an ak dat la : se sa ki pwouve li vre."
        ],
        [
          "Founisè nou yo",
          "Supabase kenbe baz done a ak fichye yo, Ozetazini. Vercel mete sit la sou entènèt. Tranzak trete peman yo. Google voye imèl yo. Si ou louvri yon videyo YouTube, YouTube resevwa enfòmasyon nòmal yon vizit."
        ],
        [
          "Pandan yon egzamen",
          "Nou konte konbyen fwa ou kite paj la, epi nou mete non ou ak telefòn ou sou kesyon an. Nou pa sèvi ak kamera ou ni mikwo ou."
        ],
        [
          "Cookies",
          "Sèlman sa ki fè sit la mache : koneksyon ou, lang ou ak peman ki ankou."
        ],
        [
          "Konbyen tan",
          "Toutotan kont ou egziste. Nou kenbe peman ak sètifika pi lontan, pou kontablite ak verifikasyon."
        ],
        [
          "Chwa ou",
          "Ou ka korije pwofil ou nan espas ou. Pou resevwa yon kopi done ou oswa fèmen kont ou, ekri nou nan paj Kontak la."
        ]
      ]
    }
  },
  "en": {
    "terms": {
      "title": "Terms.",
      "intro": "The simple rules between you and AYITI DIGITAL when you use the site or buy a course.",
      "updated": "Last updated: 29 December 2026.",
      "sections": [
        [
          "Who we are",
          "AYITI DIGITAL is an online learning platform run by Elien Ernston in Haiti. For any question, use the Contact page."
        ],
        [
          "Your account",
          "Give your real name: it will be written on your certificates. The account is personal. Keep your password to yourself.",
          "If you are under 18, ask a parent or guardian for permission before creating an account or buying."
        ],
        [
          "Prices and payment",
          "Prices are in Haitian gourdes and shown before payment. You pay once per course, with MonCash or NatCash.",
          "Tranzak processes the payment. The course opens as soon as the payment is confirmed, and you receive a receipt number."
        ],
        [
          "Access to the course",
          "Access stays open as long as the platform exists, even if the course is no longer sold. We may correct and improve the lessons.",
          "You need a phone or computer and an internet connection. Those costs are yours."
        ],
        [
          "Refunds",
          "We refund you if you paid twice for the same course, or if a course you paid for does not open and we cannot fix it.",
          "Write to us with your receipt number. Refunds use the same payment method."
        ],
        [
          "Assignments, exams and certificates",
          "The work you send must be your own. Copying, sharing exam questions or having someone else take the exam can cancel the result and the certificate.",
          "The certificate is issued by AYITI DIGITAL. It is not a state diploma."
        ],
        [
          "What is not allowed",
          "You may use the lessons to learn. You may not copy them to sell or publish them, or give others access to your account.",
          "In case of fraud, we may close the account after writing to you."
        ],
        [
          "Changes",
          "If these terms change, the new version appears on this page. A purchase already made keeps the terms of the day it was made."
        ]
      ]
    },
    "privacy": {
      "title": "Your data.",
      "intro": "What we keep about you, why, and how to have it corrected or erased.",
      "updated": "Last updated: 31 December 2026.",
      "sections": [
        [
          "What we keep",
          "Your account: name, email, phone, country and language.",
          "Your learning: courses, finished lessons, assignments sent, questions asked, exam scores and certificates.",
          "Your purchases: course, amount, payment method and transaction number. We never see your MonCash or NatCash PIN.",
          "Messages you send from the Contact page.",
          "Your requests to join a department, and your tickets: name, email, phone, payment and entry time. At the door, the welcome team sees your name and the last four digits of your number."
        ],
        [
          "Why",
          "To open your courses, follow your progress, review your assignments, issue your certificates and answer you. We do not sell your data and we do not show advertising."
        ],
        [
          "Who can see it",
          "The AYITI DIGITAL team, to help you. The instructor of a course sees your name, progress, assignments, questions and scores in that course, but not your phone or email. They can show a question and its answer to the other students of the course, without your name.",
          "Anyone who has your certificate number can see your name, the course and the date: that is what proves it is real."
        ],
        [
          "Our providers",
          "Supabase stores the database and files, in the United States. Vercel hosts the site. Tranzak processes payments. Google sends the emails. If you open a YouTube video, YouTube receives the usual information of a visit."
        ],
        [
          "During an exam",
          "We count the times you leave the page, and we show your name and phone on the question. We do not use your camera or microphone."
        ],
        [
          "Cookies",
          "Only those that make the site work: your login, your language and your current payment."
        ],
        [
          "How long",
          "As long as your account exists. Payments and certificates are kept longer, for accounting and verification."
        ],
        [
          "Your choices",
          "You can correct your profile in your space. To receive a copy of your data or close your account, write to us from the Contact page."
        ]
      ]
    }
  }
};
