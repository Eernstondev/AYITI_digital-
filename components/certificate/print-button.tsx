"use client";

export function PrintButton({ label }: { label: string }) {
  return <button type="button" onClick={() => window.print()} className="btn min-h-14 text-lg">{label}</button>;
}
