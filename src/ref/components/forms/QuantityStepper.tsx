// Ported from the reference (components/forms/QuantityStepper.tsx): the code is the reference's; only import paths differ.
"use client";

import { NumberInput } from "@/ref/components/forms/NumberInput";

/**
 * Touch-first alternative to typing a bounded small number: +/- buttons around a
 * NumberInput. Starts empty like NumberInput (no default quantity), so "not entered yet"
 * stays distinguishable from zero.
 */
export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max,
  step = 1,
}: {
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  function bump(delta: number) {
    const base = value ?? min - step;
    let next = Math.max(min, base + delta);
    if (max !== undefined) next = Math.min(max, next);
    onChange(next);
  }

  return (
    <div className="inline-flex items-stretch overflow-hidden rounded border border-zinc-300">
      <button
        type="button"
        onClick={() => bump(-step)}
        aria-label="Decrease quantity"
        className="flex min-h-11 w-11 items-center justify-center bg-zinc-50 text-base text-zinc-600 hover:bg-zinc-100 active:bg-zinc-200"
      >
        −
      </button>
      <NumberInput
        value={value}
        onChange={onChange}
        min={min}
        step={step}
        inputMode="numeric"
        className="min-h-11 w-14 border-0 text-center text-base focus:outline-none sm:text-sm"
      />
      <button
        type="button"
        onClick={() => bump(step)}
        aria-label="Increase quantity"
        className="flex min-h-11 w-11 items-center justify-center bg-zinc-50 text-base text-zinc-600 hover:bg-zinc-100 active:bg-zinc-200"
      >
        +
      </button>
    </div>
  );
}
