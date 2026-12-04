// Ported from the reference (components/logistics/BillSheet.tsx): the code is the reference's; only import paths differ.
"use client";

import { useEffect, useState } from "react";
import { readApiError } from "@/ref/lib/client/apiError";
import { billPdfFileName } from "@/ref/lib/billPdfName";
import { formatExpiry } from "@/ref/lib/dates";

/** L40.10 + v3.1 — the Open bill bottom sheet, as docs/dock-flow/logistics_desk_v7.html, buyer name on top. */

export interface BillSheetData {
  buyerName: string;
  destination: string;
  boxes: number;
  billNo: string;
  soNo: string;
  lotNo: string | null;
  trip?: string;
  bookWith?: string;
  hasPdf: boolean;
  lines: Array<{ sku: string; pack: string; boxes: number; batch: string | null; expiry: string | null }>;
}

const BTN = "flex min-h-11 items-center justify-center rounded border border-zinc-300 bg-white px-3 text-sm font-medium disabled:opacity-40";

function printPdf(url: string) {
  // Phone browsers cannot show a PDF inside a frame; open it in their viewer, which has Print.
  if (navigator.pdfViewerEnabled === false) {
    window.open(url, "_blank");
    return;
  }
  document.getElementById("marg-print-frame")?.remove();
  const frame = document.createElement("iframe");
  frame.id = "marg-print-frame";
  frame.style.cssText = "position:fixed;width:0;height:0;border:0";
  frame.onload = () => {
    try {
      frame.contentWindow!.focus();
      frame.contentWindow!.print();
    } catch {
      window.open(url, "_blank");
    }
  };
  frame.src = url;
  document.body.appendChild(frame);
}

export function BillSheetView({
  margBillId,
  data,
  error,
  onClose,
  onPrint,
}: {
  margBillId: string;
  data: BillSheetData | null;
  error: string | null;
  onClose: () => void;
  onPrint: (url: string) => void;
}) {
  const pdfUrl = `/api/logistics/bills/${margBillId}/pdf`;
  return (
    <div
      className="fixed inset-0 z-20 flex items-end justify-center bg-black/45"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div role="dialog" aria-modal="true" aria-label="Bill" className="flex max-h-[88vh] w-full max-w-md flex-col gap-3 overflow-y-auto rounded-t-2xl bg-zinc-50 p-4">
        <div className="mx-auto h-1.5 w-11 shrink-0 rounded-full bg-zinc-300" />
        {error && <p className="text-sm text-red-700">{error}</p>}
        {!data && !error && <p className="text-sm text-zinc-400">Loading…</p>}
        {data && (
          <>
            <div>
              <div className="text-sm font-semibold text-zinc-900">{data.buyerName}</div>
              <div className="flex items-start justify-between gap-2">
                <div className="text-lg font-bold">{data.destination}</div>
                <div className="whitespace-nowrap text-lg font-bold">{data.boxes} boxes</div>
              </div>
              <div className="font-mono text-xs text-zinc-400">{data.billNo} · Marg bill</div>
            </div>
            <dl className="grid grid-cols-[5rem_1fr] gap-y-1 text-xs">
              <dt className="text-zinc-400">SO</dt>
              <dd className="font-mono">{data.soNo}</dd>
              <dt className="text-zinc-400">Lot</dt>
              <dd className="font-mono">{data.lotNo ?? "—"}</dd>
              <dt className="text-zinc-400">Trip</dt>
              <dd>{data.trip ? `${data.trip} · booked with ${data.bookWith}` : "Not on a trip yet"}</dd>
            </dl>
            <div className="text-xs font-semibold uppercase text-zinc-400">Items</div>
            {data.lines.map((l, i) => (
              <div key={i} className="rounded-xl border border-zinc-200 bg-white p-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold">{l.sku}</span>
                  <span className="whitespace-nowrap rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">{l.boxes} boxes</span>
                </div>
                <div className="text-xs text-zinc-500">
                  Pack {l.pack} · batch <span className="font-mono">{l.batch ?? "—"}</span> · exp{" "}
                  <span className="font-mono">{l.expiry ? l.expiry.split(", ").map((m) => formatExpiry(m, null)).join(", ") : "—"}</span>
                </div>
              </div>
            ))}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <div className="text-zinc-400">Items</div>
                <b className="text-sm">{data.lines.length}</b>
              </div>
              <div>
                <div className="text-zinc-400">Total boxes</div>
                <b className="text-sm">{data.boxes}</b>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" disabled={!data.hasPdf} onClick={data.hasPdf ? () => onPrint(`${pdfUrl}?inline=1`) : undefined} className={BTN}>
                Print bill
              </button>
              {data.hasPdf ? (
                <a href={pdfUrl} download={billPdfFileName(data.billNo)} className={BTN}>
                  Download PDF
                </a>
              ) : (
                <button type="button" disabled className={BTN}>
                  Download PDF
                </button>
              )}
            </div>
            <p className="text-xs text-zinc-500">
              {data.hasPdf ? "Print and download give the Marg bill as uploaded by Accounts — the copy that travels with the goods." : "Marg PDF not uploaded by Accounts"}
            </p>
          </>
        )}
        <button type="button" onClick={onClose} className={`${BTN} w-full shrink-0`}>
          Close
        </button>
      </div>
    </div>
  );
}

/** Loads one bill and shows it. Mount with `key={margBillId}` so a new bill starts clean. */
export function BillSheet({ margBillId, onClose }: { margBillId: string; onClose: () => void }) {
  const [data, setData] = useState<BillSheetData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/logistics/bills/${margBillId}`, { cache: "no-store" });
      if (res.ok) {
        const body = await res.json();
        if (!cancelled) setData(body);
      } else {
        const { message } = await readApiError(res);
        if (!cancelled) setError(message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [margBillId]);

  return <BillSheetView margBillId={margBillId} data={data} error={error} onClose={onClose} onPrint={printPdf} />;
}
