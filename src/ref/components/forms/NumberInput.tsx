// Ported from the reference (components/forms/NumberInput.tsx): the code is the reference's; only import paths differ.
"use client";

/**
 * A number input that always starts empty — never pre-filled with 1 or any other value
 * (known defect: a prefilled "1" meant typing "2" produced "12"). Emits `undefined` while
 * empty rather than coercing to 0, so required-field validation can tell "not entered yet"
 * from "entered zero".
 */
export function NumberInput({
  name,
  value,
  onChange,
  min,
  step,
  required,
  placeholder,
  className,
  inputMode = "decimal",
}: {
  name?: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  min?: number;
  step?: number;
  required?: boolean;
  placeholder?: string;
  className?: string;
  inputMode?: "decimal" | "numeric";
}) {
  return (
    <input
      name={name}
      type="number"
      inputMode={inputMode}
      value={value === undefined ? "" : value}
      min={min}
      step={step}
      required={required}
      placeholder={placeholder}
      onChange={(e) => {
        const raw = e.target.value;
        onChange(raw === "" ? undefined : Number(raw));
      }}
      className={
        className ??
        "rounded border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
      }
    />
  );
}
