// Ported from the reference (components/forms/CurrencyInput.tsx): the code is the reference's; only import paths differ.
"use client";

import { NumberInput } from "@/ref/components/forms/NumberInput";

/** A ₹-denominated amount input. Always takes/returns rupees — paise conversion happens at the API edge. */
export function CurrencyInput({
  name,
  value,
  onChange,
  required,
}: {
  name?: string;
  value: number | undefined;
  onChange: (rupees: number | undefined) => void;
  required?: boolean;
}) {
  return (
    <div className="flex items-stretch overflow-hidden rounded border border-zinc-300 focus-within:border-zinc-500">
      <span className="flex items-center bg-zinc-50 px-2 text-sm text-zinc-500">₹</span>
      <NumberInput
        name={name}
        value={value}
        onChange={onChange}
        min={0}
        step={0.01}
        required={required}
        className="w-full border-0 px-2 py-2 text-sm focus:outline-none"
      />
    </div>
  );
}
