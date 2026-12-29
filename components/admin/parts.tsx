import type { ComponentProps, ReactNode } from "react";

export function Notice({ message }: { message?: { text: string; bad: boolean } }) {
  return <p role="status" className={message?.bad ? "bg-ink px-4 py-3 text-white" : "min-h-6 font-medium"}>{message?.text}</p>;
}
export function Area({ label, hint, ...props }: ComponentProps<"textarea"> & { label: string; hint?: string }) {
  return (
    <label className="flex flex-col gap-1.5 font-medium">{label}
      <textarea rows={3} {...props} className="field h-auto py-3 leading-relaxed font-normal field-sizing-content" />
      {hint && <span className="text-sm font-normal text-body">{hint}</span>}
    </label>
  );
}
export function Choice({ label, options, ...props }: ComponentProps<"select"> & { label: string; options: string[][] }) {
  return (
    <label className="flex flex-col gap-1.5 font-medium">{label}
      <select {...props} className="field font-normal">{options.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select>
    </label>
  );
}
export function Heading({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><h1 className="text-4xl [overflow-wrap:anywhere] sm:text-5xl">{children}</h1>{action}</div>;
}
export function Table({ head, rows, empty }: { head: string[]; rows: ReactNode[][]; empty: string }) {
  if (rows.length === 0) return <p className="font-serif text-xl text-body">{empty}</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[40rem] text-left">
        <thead className="border-b-2 border-ink text-sm"><tr>{head.map((h) => <th key={h} scope="col" className="py-3 pr-4 font-medium">{h}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i} className="border-b border-line">{row.map((cell, k) => <td key={k} className="py-3 pr-4">{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
