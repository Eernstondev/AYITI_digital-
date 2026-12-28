export type DemoPayment = { reference: string; student: string; method: string; amount: number; status: "À vérifier" | "Validé" | "Refusé" };
export type DemoCertificate = { number: string; student: string; course: string };

export const demoStudents = [
  { name: "Étudiant exemple 1", country: "Haïti", courses: 2, joined: "05/01/2027" },
  { name: "Étudiant exemple 2", country: "Haïti", courses: 1, joined: "08/01/2027" },
  { name: "Étudiant exemple 3", country: "Rép. dominicaine", courses: 3, joined: "11/01/2027" },
];
export const demoPayments: DemoPayment[] = [
  { reference: "DEMO-0001", student: "Étudiant exemple 1", method: "MonCash", amount: 750, status: "À vérifier" },
  { reference: "DEMO-0002", student: "Étudiant exemple 2", method: "Virement", amount: 1000, status: "À vérifier" },
  { reference: "DEMO-0003", student: "Étudiant exemple 3", method: "NatCash", amount: 500, status: "Validé" },
];
export const demoCertificates: DemoCertificate[] = [
  { number: "AYD-2027-TEC-000001", student: "Étudiant exemple 1", course: "Bureautique pour débutants" },
  { number: "AYD-2027-LAN-000002", student: "Étudiant exemple 3", course: "Anglais professionnel" },
];
