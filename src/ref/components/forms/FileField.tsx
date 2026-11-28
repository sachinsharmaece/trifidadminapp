// Ported from the reference (components/forms/FileField.tsx): the code is the reference's; only import paths differ.
"use client";

/** Button-style file picker (camera-capturing on photo fields), same pattern as FunnelBoard's. */
export function FileField({
  label,
  accept,
  onFile,
  fileName,
  capture,
}: {
  label: string;
  accept: string;
  onFile: (file: File) => void;
  fileName: string | null;
  capture?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs text-zinc-600">
      {label}
      <span className="relative flex min-h-11 w-full items-center justify-between rounded border border-zinc-300 px-3 py-2 text-sm text-zinc-700">
        <span>{fileName ?? "Choose file…"}</span>
        <input
          type="file"
          accept={accept}
          capture={capture ? "environment" : undefined}
          onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </span>
    </label>
  );
}
