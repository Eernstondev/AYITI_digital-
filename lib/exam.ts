/** Ce que la base donne à l'étudiant pendant et après l'examen. Jamais les bonnes réponses. */
export type ExamRunning = { id: string; position: number; total: number; seconds: number; strict: boolean; exits: number; question: string; options: string[] };
export type ExamResult = { id: string; score: number; passed: boolean; reason: "sent" | "time" | "exits"; strict: boolean; exits: number; certificate: string | null };
export type ExamState = ExamRunning | ExamResult;
export type ExamInfo = { questions: number; minutes: number; pass: number; strict: boolean; lessons_done: boolean; left: number; again_at: string | null; open: ExamRunning | null };

/** Nombre de questions qu'il faut écrire avant d'ouvrir un examen, et de sorties permises en mode surveillé. */
export const MIN_QUESTIONS = 5;
export const MAX_EXITS = 3;
