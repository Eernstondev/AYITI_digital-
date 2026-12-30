/** Devoir vu par l'étudiant. `status` absent : rien n'a été envoyé. */
export type Homework = { id: string; title: string; due: string | null; required: boolean; status?: "sent" | "accepted" | "redo" };

export const HOMEWORK_FILES = ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.jpg,.jpeg,.png,.webp,.mp3,.m4a,.wav,.ogg,.opus,.mp4,.mov,.webm,.3gp";

const day = (date: string) => new Date(date).toLocaleDateString("en-CA", { timeZone: "America/Port-au-Prince" });
/** En retard : envoyé après le jour demandé, à l'heure d'Haïti. */
export const isLate = (sent: string, due: string | null) => due !== null && day(sent) > day(due);
export const dueValue = (due: string | null) => (due ? day(due) : "");
