import type { Messages } from "@/lib/i18n";
import { CopyText } from "./copy-text";

const bold = (text: string) => text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));

/** Texte d'une leçon. Une ligne vide sépare les blocs, et le début d'un bloc dit ce qu'il est :
 * « # » un titre, « - » une liste, « > » un texte à copier, « ! » à retenir, « ? » une question avec « = » devant sa réponse. */
export function LessonText({ text, t }: { text: string; t: Messages["player"] }) {
  return text.trim().split(/\n\s*\n/).filter(Boolean).map((raw, i) => {
    const block = raw.trim();
    const lines = block.split("\n");
    const rest = block.slice(2);
    if (block.startsWith("# ") && lines.length === 1) return <h2 key={i} className="mt-4 text-2xl sm:text-3xl">{rest}</h2>;
    if (block.startsWith("> ")) {
      return <div key={i} className="bg-soft p-5 sm:p-6"><p className="whitespace-pre-line">{bold(rest)}</p><CopyText text={rest.replaceAll("**", "")} label={t.copy} done={t.copied} /></div>;
    }
    if (block.startsWith("! ")) return <p key={i} className="bg-ink p-5 text-white sm:p-6"><strong className="mb-1 block font-sans text-base">{t.keep}</strong>{bold(rest)}</p>;
    const at = lines.findIndex((l) => l.startsWith("= "));
    if (block.startsWith("? ") && at > 0) {
      return (
        <details key={i} className="group border-l-8 border-brand bg-soft p-5 sm:p-6">
          <summary className="cursor-pointer list-none whitespace-pre-line [&::-webkit-details-marker]:hidden">
            <strong className="mb-1 block font-sans text-base text-brand">{t.tryIt}</strong>{bold(lines.slice(0, at).join("\n").slice(2))}
            <span className="link mt-3 flex min-h-11 items-center font-sans text-base font-medium group-open:hidden">{t.answer}</span>
          </summary>
          <p className="mt-4 font-medium whitespace-pre-line">{bold(lines.slice(at).join("\n").slice(2))}</p>
        </details>
      );
    }
    if (lines.every((l) => l.startsWith("- "))) return <ul key={i} className={`flex flex-col gap-1 marker:text-brand ${/^- \*\*\d/.test(block) ? "" : "list-disc pl-6"}`}>{lines.map((l, j) => <li key={j}>{bold(l.slice(2))}</li>)}</ul>;
    return <p key={i} className="whitespace-pre-line">{bold(block)}</p>;
  });
}
