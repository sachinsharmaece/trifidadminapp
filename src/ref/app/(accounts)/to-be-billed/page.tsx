// Ported from the reference (app/(accounts)/to-be-billed/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";

interface Line {
  skuId: string;
  label: string;
  boxes: number;
  unitsPerBox: number;
  rateDisplay: string;
  valueDisplay: string;
  valuePaise: number;
}
interface SoRow {
  salesOrderId: string;
  humanNumber: string;
  partyName: string;
  place: string;
  lines: Line[];
  totalDisplay: string;
}

const RULES = [
  "Only orders that are paid and inspection-passed appear here.",
  "Bill only accepted boxes, at the order's rate. Rate is per unit, tax-inclusive.",
  "One bill per buyer. Marg bill number + PDF required.",
  "Once saved, the order goes to Logistics for dispatch.",
];

export default function ToBeBilledPage() {
  const [rows, setRows] = useState<SoRow[]>([]);
  const [billNo, setBillNo] = useState<Record<string, string>>({});
  const [file, setFile] = useState<Record<string, File | null>>({});
  const [billedBoxes, setBilledBoxes] = useState<Record<string, Record<string, string>>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<Record<string, boolean>>({});

  async function load() {
    const res = await fetch("/api/accounts/to-be-billed").then((r) => r.json());
    setRows(res.rows ?? []);
  }

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, []);

  function boxesFor(soId: string, line: Line) {
    return billedBoxes[soId]?.[line.skuId] ?? String(line.boxes);
  }

  async function saveBill(row: SoRow) {
    setErrors((e) => ({ ...e, [row.salesOrderId]: "" }));
    const no = billNo[row.salesOrderId]?.trim();
    const pdf = file[row.salesOrderId];
    if (!no) {
      setErrors((e) => ({ ...e, [row.salesOrderId]: "Marg bill number is required" }));
      return;
    }
    if (!pdf) {
      setErrors((e) => ({ ...e, [row.salesOrderId]: "Marg bill PDF is required" }));
      return;
    }
    setBusyId(row.salesOrderId);

    const form = new FormData();
    form.append("file", pdf);
    const uploadRes = await apiFetch("/api/uploads", { method: "POST", body: form });
    if (!uploadRes.ok) {
      setBusyId(null);
      const { message } = await readApiError(uploadRes);
      setErrors((e) => ({ ...e, [row.salesOrderId]: message }));
      return;
    }
    const { fileId } = await uploadRes.json();

    const lines = row.lines.map((l) => ({ skuId: l.skuId, billedBoxes: Number(boxesFor(row.salesOrderId, l)) }));
    const totalPaise = row.lines.reduce((a, l) => {
      const boxes = Number(boxesFor(row.salesOrderId, l));
      const ratePaise = Math.round(l.valuePaise / l.boxes / l.unitsPerBox) || 0;
      return a + boxes * l.unitsPerBox * ratePaise;
    }, 0);

    const res = await apiFetch(`/api/accounts/to-be-billed/${row.salesOrderId}/save-bill`, {
      method: "POST",
      body: JSON.stringify({ margBillNumber: no, margBillFileId: fileId, lines, totalPaise }),
    });
    setBusyId(null);
    if (!res.ok) {
      const { message } = await readApiError(res);
      setErrors((e) => ({ ...e, [row.salesOrderId]: message }));
      return;
    }
    setDone((d) => ({ ...d, [row.salesOrderId]: true }));
    await load();
  }

  return (
    <div className="mx-auto max-w-4xl p-8">
      <h1 className="mb-1 text-lg font-semibold text-zinc-900">To be billed</h1>
      <p className="mb-4 text-sm text-zinc-500">
        Every order that is <b>paid</b> and whose goods have <b>passed inspection</b>. Type it into Marg, key the bill number back.
      </p>

      <div className="flex flex-col gap-4">
        {rows.map((row) => (
          <div key={row.salesOrderId} className="rounded border border-zinc-200 bg-white p-4">
            <div className="mb-2 flex items-baseline justify-between">
              <div>
                <span className="font-mono text-sm font-semibold">{row.humanNumber}</span>{" "}
                <span className="font-medium">{row.partyName}</span>
                <span className="ml-2 text-xs text-zinc-400">{row.place}</span>
              </div>
              <span className="text-sm font-semibold">{row.totalDisplay}</span>
            </div>
            <table className="w-full text-sm">
              <thead className="text-xs uppercase text-zinc-400">
                <tr>
                  <th className="py-1 text-left">Goods</th>
                  <th className="py-1 text-right">Units/box</th>
                  <th className="py-1 text-right">Rate/unit</th>
                  <th className="py-1 text-right">Accepted boxes</th>
                  <th className="py-1 text-right">Billed boxes</th>
                  <th className="py-1 text-right">Value</th>
                </tr>
              </thead>
              <tbody>
                {row.lines.map((l) => (
                  <tr key={l.skuId} className="border-t border-zinc-100">
                    <td className="py-1">{l.label}</td>
                    <td className="py-1 text-right">{l.unitsPerBox}</td>
                    <td className="py-1 text-right">{l.rateDisplay}</td>
                    <td className="py-1 text-right">{l.boxes}</td>
                    <td className="py-1 text-right">
                      <input
                        value={boxesFor(row.salesOrderId, l)}
                        onChange={(e) =>
                          setBilledBoxes((b) => ({ ...b, [row.salesOrderId]: { ...b[row.salesOrderId], [l.skuId]: e.target.value } }))
                        }
                        className="w-16 rounded border border-zinc-300 px-1 text-right"
                      />
                    </td>
                    <td className="py-1 text-right">{l.valueDisplay}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {done[row.salesOrderId] ? (
              <p className="mt-2 text-sm font-semibold text-emerald-700">Billed · sent to Logistics</p>
            ) : (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input
                  placeholder="Marg bill no."
                  value={billNo[row.salesOrderId] ?? ""}
                  onChange={(e) => setBillNo((b) => ({ ...b, [row.salesOrderId]: e.target.value }))}
                  className="min-h-11 w-44 rounded border border-zinc-300 px-2 text-sm"
                />
                <label className="flex min-h-11 items-center rounded border border-zinc-300 px-3 text-sm text-zinc-600">
                  {file[row.salesOrderId]?.name ?? "Choose PDF…"}
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => e.target.files?.[0] && setFile((f) => ({ ...f, [row.salesOrderId]: e.target.files![0] }))}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  disabled={busyId === row.salesOrderId}
                  onClick={() => saveBill(row)}
                  className="min-h-11 rounded bg-zinc-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                  Save bill
                </button>
              </div>
            )}
            {errors[row.salesOrderId] && <p className="mt-1 text-xs text-red-600">{errors[row.salesOrderId]}</p>}
          </div>
        ))}
        {rows.length === 0 && <p className="rounded border border-zinc-200 bg-white px-4 py-6 text-center text-sm text-zinc-400">Nothing here.</p>}
      </div>

      <div className="mt-4 rounded border border-zinc-200 border-l-4 border-l-emerald-700 bg-white p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">Rules</p>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-zinc-700">
          {RULES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}
