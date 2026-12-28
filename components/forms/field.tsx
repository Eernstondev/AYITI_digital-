import type { ComponentProps } from "react";

export function Field({ label, hint, ...input }: ComponentProps<"input"> & { label: string; hint?: string }) {
  return (
    <label className="flex flex-col gap-1.5 font-medium">
      {label}
      <input {...input} className="field font-normal" />
      {hint && <span className="text-sm font-normal text-body">{hint}</span>}
    </label>
  );
}
