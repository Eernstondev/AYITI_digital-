"use client";

import { useState } from "react";

export function CopyText({ text, label, done }: { text: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true), () => null)} className="link min-h-11 cursor-pointer font-sans text-base font-medium">
      {copied ? done : label}
    </button>
  );
}
