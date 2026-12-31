import type { Messages } from "@/lib/i18n";
import { CopyText } from "./copy-text";

const bold = (text: string) => text.split(/(\*\*.+?\*\*|`[^`\n]+`)/g).map((part, i) =>
  i % 2 === 0 ? part : part[0] === "`" ? <code key={i} className="font-mono text-[0.88em]">{part.slice(1, -1)}</code> : <strong key={i}>{part.slice(2, -2)}</strong>);

/** Texte d'une leçon. Une ligne vide sépare les blocs, et le début d'un bloc dit ce qu'il est :
 * « # » un titre, « - » une liste, « > » un texte à copier (« > » peut ouvrir chaque ligne), « ! » à retenir, « ? » une question avec « = » devant sa réponse.
 * Entre deux lignes « ``` », du code : espaces et lignes vides gardés. Dans une phrase, `mot` pour un bout de code. */
export function LessonText({ text, t }: { text: string; t: Messages["player"] }) {
  const blocks = text.split(/(^```$[\s\S]*?^```$)/m).flatMap((part) => (part.startsWith("```") ? part : part.split(/\n\s*\n/)));
  return blocks.map((raw) => raw.trim()).filter(Boolean).map((block, i) => {
    if (block.startsWith("```\n")) {
      const code = block.slice(4, -4);
      return <div key={i} className="bg-soft"><pre tabIndex={0} className="overflow-x-auto bg-ink p-5 font-mono text-base leading-relaxed text-white sm:p-6">{code}</pre><div className="px-5 sm:px-6"><CopyText text={code} label={t.copy} done={t.copied} /></div></div>;
    }
    const lines = block.split("\n");
    const rest = block.slice(2);
    if (block.startsWith("# ") && lines.length === 1) return <h2 key={i} className="mt-4 text-2xl sm:text-3xl">{rest}</h2>;
    if (block.startsWith("> ")) {
      const quote = lines.map((l) => l.replace(/^> ?/, "")).join("\n");
      return <div key={i} className="bg-soft p-5 sm:p-6"><p className="whitespace-pre-line">{bold(quote)}</p><CopyText text={quote.replaceAll("**", "")} label={t.copy} done={t.copied} /></div>;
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
          <p className="mt-4 font-medium whitespace-pre-wrap">{bold(lines.slice(at).join("\n").slice(2))}</p>
        </details>
      );
    }
    if (lines.every((l) => l.startsWith("- "))) return <ul key={i} className={`flex flex-col gap-1 marker:text-brand ${/^- \*\*\d/.test(block) ? "" : "list-disc pl-6"}`}>{lines.map((l, j) => <li key={j}>{bold(l.slice(2))}</li>)}</ul>;
    return <p key={i} className="whitespace-pre-line">{bold(block)}</p>;
  });
}
