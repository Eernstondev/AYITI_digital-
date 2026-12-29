const bold = (text: string) => text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));

/** Texte d'une leçon : une ligne vide sépare les paragraphes, « # » fait un titre, « - » une liste et **mot** du gras. */
export function LessonText({ text }: { text: string }) {
  return text.trim().split(/\n\s*\n/).filter(Boolean).map((block, i) => {
    const lines = block.trim().split("\n");
    if (lines[0].startsWith("# ") && lines.length === 1) return <h2 key={i} className="mt-4 text-2xl sm:text-3xl">{lines[0].slice(2)}</h2>;
    if (lines.every((l) => l.startsWith("- "))) return <ul key={i} className="flex list-disc flex-col gap-1 pl-6 marker:text-brand">{lines.map((l, j) => <li key={j}>{bold(l.slice(2))}</li>)}</ul>;
    return <p key={i} className="whitespace-pre-line">{bold(block.trim())}</p>;
  });
}
