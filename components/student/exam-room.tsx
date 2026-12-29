"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useExamGuard } from "@/hooks/use-exam-guard";
import { answerExam, leaveExam, startExam } from "@/lib/actions/exam";
import { type ExamInfo, type ExamRunning, type ExamState, MAX_EXITS } from "@/lib/exam";
import type { Lang, Messages } from "@/lib/i18n";

type Props = { t: Messages["exam"]; lang: Lang; course: string; title: string; back: string; info: ExamInfo; student: string; certificate?: string };
const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, key) => String(values[key]));
const fullScreen = () => document.documentElement.requestFullscreen?.().catch(() => null);
const leaveFullScreen = () => document.fullscreenElement && document.exitFullscreen().catch(() => null);

/** Nom de l'étudiant répété en travers de la page : une photo de la question montre qui l'a prise. */
const watermark = (name: string) => {
  const text = name.replace(/[<>&"']/g, "");
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="170"><text x="10" y="110" transform="rotate(-24 150 85)" font-family="Arial" font-size="17" fill="#000" fill-opacity="0.11">${text}</text></svg>`)}")`;
};

export function ExamRoom({ t, lang, course, title, back, info, student, certificate }: Props) {
  const [resumed] = useState(info.open);
  const [state, setState] = useState<ExamState | null>(resumed);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  // Un examen déjà commencé s'ouvre caché : la reprise demande un geste et compte comme une sortie.
  const [hidden, setHidden] = useState(resumed !== null);
  const running = state && "position" in state ? state : null;

  async function send(action: () => Promise<ExamState | null>) {
    setBusy(true);
    setFailed(false);
    const next = await action().catch(() => null);
    setBusy(false);
    if (!next) return setFailed(true);
    setState(next);
    if ("score" in next) {
      setHidden(false);
      leaveFullScreen();
    }
  }
  const leave = (id: string) => send(() => leaveExam(id));
  useExamGuard(running !== null, running?.strict ?? false, () => setHidden(true), () => running && leave(running.id));

  const counted = useRef(false);
  useEffect(() => {
    if (!resumed || counted.current) return;
    counted.current = true;
    leaveExam(resumed.id).then((next) => next && setState(next)).catch(() => null);
  }, [resumed]);

  if (running) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-white select-none [-webkit-touch-callout:none] print:hidden">
        {hidden
          ? <Away t={t} exam={running} onBack={() => { if (running.strict) fullScreen(); setHidden(false); }} />
          : <Question key={running.position} t={t} exam={running} busy={busy} failed={failed} mark={watermark(student)}
              onAnswer={(choice) => send(() => answerExam(running.id, running.position, choice))} onTime={() => send(() => answerExam(running.id, -1, null))} />}
      </div>
    );
  }

  if (state && "score" in state) {
    const needed = fill(t.needed, { pass: info.pass });
    return (
      <div className="space arrive">
        <p className="text-lg text-body">{title}</p>
        <h1 className="mt-3 text-[13vw] leading-[0.95] tracking-[-0.05em] sm:text-8xl">{state.passed ? t.passed : t.notPassed}</h1>
        <p className="mt-6 inline-block bg-brand px-6 py-4 text-6xl font-bold tracking-[-0.05em] text-white sm:text-8xl">{state.score} %</p>
        <p className="letter mt-8">{state.passed ? t.passedText : state.reason === "exits" ? t.byExits : state.reason === "time" ? `${t.byTime} ${needed}` : needed}</p>
        <div className="mt-9 flex flex-wrap gap-3">
          {state.certificate && <Link href={`/${lang}/certificat/${state.certificate}`} className="btn min-h-14 text-lg">{t.seeCertificate}</Link>}
          <Link href={back} className={state.passed ? "btn-line min-h-14 text-lg" : "btn min-h-14 text-lg"}>{t.backToCourse}</Link>
        </div>
      </div>
    );
  }

  if (certificate) {
    return (
      <div className="space">
        <h1 className="text-[13vw] leading-[0.95] tracking-[-0.05em] sm:text-8xl">{t.passed}</h1>
        <p className="letter mt-6">{t.passedText}</p>
        <Link href={`/${lang}/certificat/${certificate}`} className="btn mt-9 min-h-14 text-lg">{t.seeCertificate}</Link>
      </div>
    );
  }

  const rules = [
    fill(t.ruleQuestions, { questions: info.questions, minutes: info.minutes }), fill(t.rulePass, { pass: info.pass }), t.ruleOne,
    info.strict ? fill(t.ruleStrict, { max: MAX_EXITS }) : t.ruleExits, t.ruleCopy, fill(t.ruleTries, { left: info.left }),
  ];
  return (
    <div className="space">
      <Link href={back} className="link inline-flex min-h-11 items-center gap-2"><ArrowLeft aria-hidden className="size-5" />{title}</Link>
      <h1 className="mt-6 text-[14vw] leading-[0.95] tracking-[-0.05em] sm:text-8xl">{t.title}</h1>
      <ul className="letter mt-8 flex flex-col gap-3">{rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
      <div className="mt-10">
        {info.left > 0
          ? <button type="button" disabled={busy} onClick={() => { if (info.strict) fullScreen(); send(() => startExam(course)); }} className="btn min-h-16 px-10 text-xl">{busy ? t.wait : t.start}</button>
          : <p className="bg-soft p-6 font-serif text-xl">{fill(t.tomorrow, { time: new Date(info.again_at!).toLocaleString(lang === "en" ? "en-GB" : "fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "America/Port-au-Prince" }) })}</p>}
        {failed && <p role="alert" className="mt-4 bg-ink px-4 py-3 text-white">{t.startError}</p>}
      </div>
    </div>
  );
}

function Away({ t, exam, onBack }: { t: Messages["exam"]; exam: ExamRunning; onBack: () => void }) {
  return (
    <div className="flex min-h-full flex-col justify-center bg-ink px-6 py-12 text-white sm:px-[12vw] [&_:focus-visible]:outline-white">
      <p className="text-[13vw] leading-[0.95] font-bold tracking-[-0.05em] sm:text-8xl">{t.awayTitle}</p>
      <p role="status" className="mt-6 max-w-xl font-serif text-xl leading-relaxed sm:text-2xl">
        {exam.strict ? fill(t.awayStrict, { exits: exam.exits, max: MAX_EXITS }) : t.awayText}
      </p>
      <button type="button" autoFocus onClick={onBack} className="btn mt-10 min-h-16 self-start px-10 text-xl hover:bg-white hover:text-ink">{t.resume}</button>
    </div>
  );
}

type QuestionProps = { t: Messages["exam"]; exam: ExamRunning; busy: boolean; failed: boolean; mark: string; onAnswer: (choice: number | null) => void; onTime: () => void };

function Question({ t, exam, busy, failed, mark, onAnswer, onTime }: QuestionProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="arrive relative min-h-full overflow-x-clip pb-16">
      <div aria-hidden className="pointer-events-none absolute inset-0 z-10" style={{ backgroundImage: mark }} />
      <div aria-hidden className="h-2 bg-soft"><div className="h-full bg-brand transition-[width]" style={{ width: `${(exam.position / exam.total) * 100}%` }} /></div>
      <form className="mx-auto max-w-4xl px-5 pt-5 sm:px-10 sm:pt-8" onSubmit={(e) => { e.preventDefault(); if (!busy && picked !== null) onAnswer(picked); }}>
        <div className="flex items-baseline justify-between gap-4 text-lg">
          <p>{fill(t.position, { n: exam.position + 1, total: exam.total })}</p>
          <Clock t={t} seconds={exam.seconds} onEnd={onTime} />
        </div>
        <fieldset className="mt-8 sm:mt-12">
          <legend className="contents"><h1 ref={heading} tabIndex={-1} className="mb-8 text-[8vw] leading-[1.05] outline-none [overflow-wrap:anywhere] sm:text-5xl">{exam.question}</h1></legend>
          <div className="flex flex-col gap-2">
            {exam.options.map((option, i) => (
              <label key={i} className="flex min-h-16 cursor-pointer items-center gap-4 bg-soft px-5 py-3 text-lg transition-colors has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-brand sm:text-xl">
                <input type="radio" name="answer" checked={picked === i} onChange={() => setPicked(i)} className="size-5 shrink-0 accent-brand outline-none" /><span className="min-w-0 [overflow-wrap:anywhere]">{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button disabled={busy || picked === null} className="btn min-h-16 px-10 text-xl">{exam.position + 1 === exam.total ? t.finish : t.next}</button>
          <button type="button" disabled={busy} onClick={() => onAnswer(null)} className="min-h-12 cursor-pointer px-3 font-medium text-body hover:text-brand">{t.skip}</button>
        </div>
        {failed && <p role="alert" className="mt-5 bg-ink px-4 py-3 text-white">{t.offline}</p>}
        <p className="mt-8 text-body">{t.noBack}</p>
      </form>
    </div>
  );
}

/** Temps restant. L'heure de fin est gardée par le serveur : ce compteur ne fait que l'afficher. */
function Clock({ t, seconds, onEnd }: { t: Messages["exam"]; seconds: number; onEnd: () => void }) {
  const [left, setLeft] = useState(seconds);
  const end = useRef(onEnd);
  useEffect(() => {
    end.current = onEnd;
  });
  useEffect(() => {
    const stop = Date.now() + seconds * 1000;
    const tick = setInterval(() => setLeft(Math.max(0, Math.ceil((stop - Date.now()) / 1000))), 500);
    // Le serveur laisse cinq secondes de marge aux connexions lentes, puis ferme l'examen.
    const over = setTimeout(() => end.current(), seconds * 1000 + 6000);
    return () => {
      clearInterval(tick);
      clearTimeout(over);
    };
  }, [seconds]);
  return (
    <p role="timer" aria-label={t.timeLeft} className={`text-3xl font-bold tracking-[-0.03em] tabular-nums ${left <= 60 ? "text-brand" : ""}`}>
      {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
    </p>
  );
}
