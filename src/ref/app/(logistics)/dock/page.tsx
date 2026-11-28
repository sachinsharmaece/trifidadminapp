// Ported from the reference (app/(logistics)/dock/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/ref/lib/client/fetchWithIdempotency";
import { readApiError } from "@/ref/lib/client/apiError";
import { FileField } from "@/ref/components/forms/FileField";
import { QuantityStepper } from "@/ref/components/forms/QuantityStepper";

/**
 * DOCK-FLOW (LOCK-40 v3) A6/B4/C — the Logistics desk. One mobile-first page with bottom
 * tabs (Coming · Arrived · Inspect · Billed · Trips · Vehicles), matching
 * docs/dock-flow/logistics_desk_v7.html's screens/fields/wording/order/states, built with
 * this app's own component/Tailwind conventions rather than the mock's raw CSS.
 */

type Tab = "coming" | "arrived" | "inspect" | "billed" | "trips" | "vehicles";

interface InwardInfo {
  mode: string | null;
  driverMobile: string | null;
  busDetails: string | null;
  photoFileId: string | null;
  lrPhotoFileId: string | null;
  note: string | null;
}
interface LotLine {
  poLineId: string;
  productName: string;
  packLabel: string;
  boxes: number;
  batchDeclared: string | null;
  expiryDeclared: string | null;
  shortExpiryAgreed: boolean;
}
interface InspectionLineRow {
  poLineId: string;
  casesOnPo: number;
  casesCountShort: number;
  casesAccepted: number;
  batchFound: string;
  expiryFound: string;
  batchDiffers: boolean;
  expiryDiffers: boolean;
  belowShelfLife: boolean;
  rejections: Array<{ code: "EXTERNAL_DAMAGE" | "LEAKAGE"; cases: number }>;
}
interface Lot {
  poId: string;
  humanNumber: string;
  from: string;
  left: string;
  daysOnRoad: number;
  overdue: boolean;
  inward: InwardInfo;
  lines: LotLine[];
  totalOrdered: number;
  arrivedAt: string | null;
  casesCountedAtArrival: number | null;
  sellerBillWithGoods: boolean | null;
  inspectDueBy: string | null;
  inspection: { id: string; savedAt: string | null; note: string | null; lines: InspectionLineRow[]; photoCount: number } | null;
}
interface BilledBill {
  margBillId: string;
  poHumanNumber: string;
  soHumanNumber: string;
  destination: string;
  boxes: number;
  items: Array<{ productName: string; packLabel: string; boxes: number }>;
}
interface TripBillRow {
  tripBillId: string;
  margBillId: string;
  destination: string;
  boxes: number;
  bookWith: string;
  podDone: boolean;
  podRef: string | null;
  poHumanNumber: string;
  soHumanNumber: string;
}
interface TripRow {
  id: string;
  code: string;
  plannedDate: string;
  status: "PLANNED" | "OUT" | "CLOSED";
  checkedOutAt: string | null;
  closedAt: string | null;
  vehicle: { vehicleNo: string; owner: string; mobile: string; type: string };
  bills: TripBillRow[];
}
interface VehicleRow {
  id: string;
  owner: string;
  mobile: string;
  vehicleNo: string;
  type: string;
  seatingArea: string | null;
  aadhaarLast4: string | null;
  licenceNo: string | null;
  hasDriverPhoto: boolean;
  hasVehiclePhoto: boolean;
}
interface Transporter {
  id: string;
  name: string;
}

async function uploadFile(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/uploads", { method: "POST", body: form });
  if (!res.ok) {
    const { message } = await readApiError(res);
    throw new Error(message);
  }
  const data = await res.json();
  return data.fileId as string;
}

function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

const TABS: { id: Tab; label: string }[] = [
  { id: "coming", label: "Coming" },
  { id: "arrived", label: "Arrived" },
  { id: "inspect", label: "Inspect" },
  { id: "billed", label: "Billed" },
  { id: "trips", label: "Trips" },
  { id: "vehicles", label: "Vehicles" },
];

export default function DockPage() {
  const [tab, setTab] = useState<Tab>("coming");
  const [coming, setComing] = useState<Lot[]>([]);
  const [arrived, setArrived] = useState<Lot[]>([]);
  const [inspected, setInspected] = useState<Lot[]>([]);
  const [bills, setBills] = useState<BilledBill[]>([]);
  const [trips, setTrips] = useState<TripRow[]>([]);
  const [vehicles, setVehicles] = useState<VehicleRow[]>([]);
  const [transporters, setTransporters] = useState<Transporter[]>([]);
  const [inspectPoId, setInspectPoId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadDockQueue = useCallback(async () => {
    const res = await fetch("/api/logistics/dock-queue", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    setComing(data.coming ?? []);
    setArrived(data.arrived ?? []);
    setInspected(data.inspected ?? []);
  }, []);
  const loadBilled = useCallback(async () => {
    const res = await fetch("/api/logistics/billed", { cache: "no-store" });
    if (res.ok) setBills((await res.json()).bills ?? []);
  }, []);
  const loadTrips = useCallback(async () => {
    const res = await fetch("/api/logistics/trips", { cache: "no-store" });
    if (res.ok) setTrips((await res.json()).trips ?? []);
  }, []);
  const loadVehicles = useCallback(async () => {
    const res = await fetch("/api/logistics/vehicles", { cache: "no-store" });
    if (res.ok) setVehicles((await res.json()).vehicles ?? []);
  }, []);
  const loadTransporters = useCallback(async () => {
    const res = await fetch("/api/masters/transporters", { cache: "no-store" });
    if (res.ok) setTransporters((await res.json()).transporters ?? []);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (cancelled) return;
      await Promise.all([loadDockQueue(), loadBilled(), loadTrips(), loadVehicles(), loadTransporters()]);
    })();
    return () => {
      cancelled = true;
    };
  }, [loadDockQueue, loadBilled, loadTrips, loadVehicles, loadTransporters]);

  async function withBusy(fn: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-zinc-50 sm:border-x sm:border-zinc-200">
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white px-4 py-3">
        <h1 className="text-sm font-semibold text-zinc-900">TriFid · Logistics</h1>
        <p className="text-xs text-zinc-500">Indore dock · anyone in Logistics can act</p>
      </header>

      <main className="flex-1 overflow-y-auto px-3 pb-20 pt-3">
        {error && <p className="mb-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}

        {tab === "coming" && <ComingTab lots={coming} busy={busy} withBusy={withBusy} reload={loadDockQueue} />}
        {tab === "arrived" && (
          <ArrivedTab
            lots={arrived}
            onInspect={(poId) => {
              setInspectPoId(poId);
              setTab("inspect");
            }}
          />
        )}
        {tab === "inspect" && (
          <InspectTab
            arrived={arrived}
            inspected={inspected}
            openPoId={inspectPoId}
            setOpenPoId={setInspectPoId}
            busy={busy}
            withBusy={withBusy}
            reload={loadDockQueue}
          />
        )}
        {tab === "billed" && (
          <BilledTab
            bills={bills}
            trips={trips}
            transporters={transporters}
            busy={busy}
            withBusy={withBusy}
            reloadBilled={loadBilled}
            reloadTrips={loadTrips}
            reloadTransporters={loadTransporters}
            vehicles={vehicles}
          />
        )}
        {tab === "trips" && (
          <TripsTab trips={trips} busy={busy} withBusy={withBusy} reload={loadTrips} />
        )}
        {tab === "vehicles" && <VehiclesTab vehicles={vehicles} busy={busy} withBusy={withBusy} reload={loadVehicles} />}
      </main>

      <nav className="fixed bottom-0 left-1/2 w-full max-w-md -translate-x-1/2 border-t border-zinc-200 bg-white">
        <div className="grid grid-cols-6">
          {TABS.map((t) => {
            const count = t.id === "coming" ? coming.length : t.id === "arrived" ? arrived.length : t.id === "billed" ? bills.length : 0;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                  tab === t.id ? "text-blue-700" : "text-zinc-500"
                }`}
              >
                {t.label}
                {count > 0 && (
                  <span className="absolute right-2 top-1 rounded-full bg-zinc-900 px-1 text-[9px] text-white">{count}</span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function Card({ children, highlight }: { children: React.ReactNode; highlight?: boolean }) {
  return <div className={`mb-3 flex flex-col gap-2 rounded-xl border bg-white p-3 ${highlight ? "border-blue-400 border-2" : "border-zinc-200"}`}>{children}</div>;
}

function Pill({ children, tone = "mu" }: { children: React.ReactNode; tone?: "mu" | "ok" | "warn" | "bad" | "info" }) {
  const tones: Record<string, string> = {
    mu: "bg-zinc-100 text-zinc-600",
    ok: "bg-emerald-50 text-emerald-700",
    warn: "bg-amber-50 text-amber-800",
    bad: "bg-red-50 text-red-700",
    info: "bg-blue-50 text-blue-700",
  };
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${tones[tone]}`}>{children}</span>;
}

/* ------------------------------- Coming ------------------------------- */

function ComingTab({ lots, busy, withBusy, reload }: { lots: Lot[]; busy: boolean; withBusy: (fn: () => Promise<void>) => Promise<void>; reload: () => Promise<void> }) {
  const [openPoId, setOpenPoId] = useState<string | null>(null);
  const [cases, setCases] = useState<number | undefined>(undefined);
  const [billWithGoods, setBillWithGoods] = useState(true);
  const [photoFileId, setPhotoFileId] = useState<string | null>(null);

  async function saveArrival(lot: Lot) {
    if (!photoFileId) {
      throw new Error("A photo is required");
    }
    const res = await apiFetch(`/api/purchase-orders/${lot.poId}/arrival`, {
      method: "POST",
      body: JSON.stringify({ casesCounted: cases ?? lot.totalOrdered, sellerBillWithGoods: billWithGoods, photoFileId }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      throw new Error(message);
    }
    setOpenPoId(null);
    setCases(undefined);
    setPhotoFileId(null);
    await reload();
  }

  return (
    <div className="flex flex-col gap-1">
      <p className="mb-2 text-xs text-zinc-500">On the road to Indore. Red after a few days.</p>
      {lots.length === 0 && <p className="text-sm text-zinc-400">Nothing on the road.</p>}
      {lots.map((lot) => (
        <Card key={lot.poId} highlight={openPoId === lot.poId}>
          <div className="flex items-start justify-between">
            <div>
              <div className="text-base font-bold text-zinc-900">From {lot.from}</div>
              <div className="font-mono text-xs text-zinc-400">{lot.humanNumber} · left {fmtDate(lot.left)}</div>
            </div>
            <div className="text-right text-base font-bold text-zinc-900">{lot.totalOrdered} cases</div>
          </div>
          <Pill tone={lot.overdue ? "bad" : "mu"}>{lot.overdue ? `${lot.daysOnRoad.toFixed(1)} days · overdue` : `${lot.daysOnRoad.toFixed(1)} days`}</Pill>

          <dl className="grid grid-cols-2 gap-y-1 text-xs">
            <dt className="text-zinc-400">Mode</dt>
            <dd>{lot.inward.mode ?? "—"}</dd>
            {lot.inward.driverMobile && (
              <>
                <dt className="text-zinc-400">Driver</dt>
                <dd>{lot.inward.driverMobile}</dd>
              </>
            )}
            {lot.inward.note && (
              <>
                <dt className="text-zinc-400">Note</dt>
                <dd>{lot.inward.note}</dd>
              </>
            )}
          </dl>
          <div className="flex flex-col gap-1 text-xs">
            {lot.lines.map((l) => (
              <div key={l.poLineId} className="rounded bg-zinc-50 px-2 py-1">
                {l.productName} · {l.packLabel} · {l.boxes} cases ·{" "}
                {l.batchDeclared ? (
                  <span className="font-mono">{l.batchDeclared} · {l.expiryDeclared}</span>
                ) : (
                  <span className="italic text-zinc-400">batch/expiry not declared</span>
                )}
                {l.shortExpiryAgreed && <Pill tone="warn">short expiry agreed</Pill>}
              </div>
            ))}
          </div>

          {openPoId === lot.poId ? (
            <div className="flex flex-col gap-2 border-t border-zinc-100 pt-2">
              <label className="flex flex-col gap-1 text-xs text-zinc-600">
                Cases counted
                <QuantityStepper min={0} value={cases ?? lot.totalOrdered} onChange={setCases} />
              </label>
              <label className="flex items-center gap-2 text-xs text-zinc-600">
                <input type="checkbox" checked={billWithGoods} onChange={(e) => setBillWithGoods(e.target.checked)} />
                Seller&apos;s bill came with goods
              </label>
              <FileField
                label="Truck / cases photo"
                accept="image/jpeg,image/png"
                capture
                fileName={photoFileId ? "Photo selected" : null}
                onFile={async (f) => setPhotoFileId(await uploadFile(f))}
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => withBusy(() => saveArrival(lot))}
                  className="min-h-11 flex-1 rounded bg-blue-700 text-sm font-semibold text-white disabled:opacity-50"
                >
                  Save arrival
                </button>
                <button type="button" onClick={() => setOpenPoId(null)} className="min-h-11 rounded border border-zinc-300 px-4 text-sm">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setOpenPoId(lot.poId);
                setCases(lot.totalOrdered);
              }}
              className="min-h-11 rounded border border-zinc-300 text-sm font-medium"
            >
              Record arrival
            </button>
          )}
        </Card>
      ))}
    </div>
  );
}

/* ------------------------------- Arrived ------------------------------- */

function ArrivedTab({ lots, onInspect }: { lots: Lot[]; onInspect: (poId: string) => void }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="mb-2 text-xs text-zinc-500">At the dock, not inspected. A short count carries into inspection automatically.</p>
      {lots.length === 0 && <p className="text-sm text-zinc-400">Nothing waiting at the dock.</p>}
      {lots.map((lot) => {
        const short = lot.totalOrdered - (lot.casesCountedAtArrival ?? lot.totalOrdered);
        return (
          <Card key={lot.poId}>
            <div className="flex items-start justify-between">
              <div>
                <div className="text-base font-bold text-zinc-900">From {lot.from}</div>
                <div className="font-mono text-xs text-zinc-400">{lot.humanNumber}</div>
              </div>
              <div className="text-right text-base font-bold text-zinc-900">{lot.casesCountedAtArrival} cases</div>
            </div>
            {lot.inspectDueBy && <Pill tone="warn">Inspect by {fmtDate(lot.inspectDueBy)}</Pill>}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded bg-zinc-50 p-2">
                <div className="text-zinc-400">Expected</div>
                <div className="text-base font-semibold">{lot.totalOrdered}</div>
              </div>
              <div className="rounded bg-zinc-50 p-2">
                <div className="text-zinc-400">Counted</div>
                <div className={`text-base font-semibold ${short > 0 ? "text-red-600" : ""}`}>{lot.casesCountedAtArrival}</div>
              </div>
            </div>
            {short > 0 && <Pill tone="warn">{short} cases short on arrival. Inspection will mark them Count short.</Pill>}
            <button type="button" onClick={() => onInspect(lot.poId)} className="min-h-11 rounded bg-blue-700 text-sm font-semibold text-white">
              Inspect
            </button>
          </Card>
        );
      })}
    </div>
  );
}

/* ------------------------------- Inspect ------------------------------- */

interface LineDraft {
  batchFound: string;
  expiryFound: string;
  externalDamage: number;
  leakage: number;
}

function InspectTab({
  arrived,
  inspected,
  openPoId,
  setOpenPoId,
  busy,
  withBusy,
  reload,
}: {
  arrived: Lot[];
  inspected: Lot[];
  openPoId: string | null;
  setOpenPoId: (id: string | null) => void;
  busy: boolean;
  withBusy: (fn: () => Promise<void>) => Promise<void>;
  reload: () => Promise<void>;
}) {
  const lot = [...arrived, ...inspected].find((l) => l.poId === openPoId);

  if (!openPoId || !lot) {
    return (
      <div className="flex flex-col gap-1">
        <p className="mb-2 text-xs text-zinc-500">Pick a lot that has arrived.</p>
        {arrived.length === 0 && inspected.length === 0 && <p className="text-sm text-zinc-400">Nothing to inspect. Record arrival first.</p>}
        {arrived.map((l) => (
          <Card key={l.poId}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-base font-bold">From {l.from}</div>
                <div className="font-mono text-xs text-zinc-400">{l.humanNumber}</div>
              </div>
              <Pill tone="warn">Waiting</Pill>
            </div>
            <button type="button" onClick={() => setOpenPoId(l.poId)} className="min-h-11 rounded border border-zinc-300 text-sm font-medium">
              Open
            </button>
          </Card>
        ))}
        {inspected.map((l) => (
          <Card key={l.poId}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-base font-bold">From {l.from}</div>
                <div className="font-mono text-xs text-zinc-400">{l.humanNumber}</div>
              </div>
              <Pill tone="ok">Inspected</Pill>
            </div>
            <button type="button" onClick={() => setOpenPoId(l.poId)} className="min-h-11 rounded border border-zinc-300 text-sm font-medium">
              View
            </button>
          </Card>
        ))}
      </div>
    );
  }

  return <InspectDetail key={lot.poId} lot={lot} setOpenPoId={setOpenPoId} busy={busy} withBusy={withBusy} reload={reload} />;
}

function InspectDetail({
  lot,
  setOpenPoId,
  busy,
  withBusy,
  reload,
}: {
  lot: Lot;
  setOpenPoId: (id: string | null) => void;
  busy: boolean;
  withBusy: (fn: () => Promise<void>) => Promise<void>;
  reload: () => Promise<void>;
}) {
  const [drafts, setDrafts] = useState<Record<string, LineDraft>>(() => {
    const next: Record<string, LineDraft> = {};
    for (const l of lot.lines) {
      next[l.poLineId] = { batchFound: l.batchDeclared ?? "", expiryFound: l.expiryDeclared ?? "", externalDamage: 0, leakage: 0 };
    }
    return next;
  });
  const [photoIds, setPhotoIds] = useState<string[]>([]);
  const [note, setNote] = useState("");

  const done = lot.inspection !== null;
  const countedTotal = lot.casesCountedAtArrival ?? lot.totalOrdered;
  const totalShort = Math.max(0, lot.totalOrdered - countedTotal);

  // Pure (no mutation): cumulative boxes before/through each line, clamped to totalShort,
  // gives each line's auto-short allocation without a running counter.
  const lineCalc = lot.lines.map((line, idx) => {
    const boxesBefore = lot.lines.slice(0, idx).reduce((s, l) => s + l.boxes, 0);
    const allocatedBefore = Math.min(totalShort, boxesBefore);
    const allocatedThrough = Math.min(totalShort, boxesBefore + line.boxes);
    const autoShort = allocatedThrough - allocatedBefore;
    const draft = drafts[line.poLineId];
    const manual = (draft?.externalDamage ?? 0) + (draft?.leakage ?? 0);
    const accepted = Math.max(0, line.boxes - autoShort - manual);
    return { line, autoShort, accepted, rejected: autoShort + manual };
  });

  const acceptedTotal = lineCalc.reduce((s, l) => s + l.accepted, 0);
  const rejectedTotal = lineCalc.reduce((s, l) => s + l.rejected, 0);

  let outcome: { tone: "ok" | "bad" | "warn"; title: string; points: string[] };
  if (acceptedTotal === lot.totalOrdered) {
    outcome = { tone: "ok", title: `${acceptedTotal} of ${lot.totalOrdered} passed`, points: ["Seller s5→s6, buyer b7→b8 together.", "Seller paid in full.", "Accounts can enter the Marg bill."] };
  } else if (acceptedTotal === 0) {
    outcome = {
      tone: "bad",
      title: `0 of ${lot.totalOrdered} passed`,
      points: ["Nothing moves to b8. Seller side closes Dock rejected + a strike.", "Return note for cases present, due in 30 days.", "Full refund to the buyer queued. Sales can reopen."],
    };
  } else {
    outcome = {
      tone: "warn",
      title: `${acceptedTotal} of ${lot.totalOrdered} passed · ${rejectedTotal} rejected`,
      points: [`Seller paid for ${acceptedTotal} cases only.`, "Count-short: nothing to return. Damaged/leaking: return note, due in 30 days.", `Refund for ${rejectedTotal} cases queued; Marg bill may carry at most ${acceptedTotal} cases.`],
    };
  }

  async function saveInspection() {
    if (photoIds.length === 0) throw new Error("At least one photo is required");
    const body = {
      lines: lot.lines.map((l) => {
        const d = drafts[l.poLineId];
        return {
          poLineId: l.poLineId,
          batchFound: d?.batchFound || "—",
          expiryFound: d?.expiryFound || "2099-01",
          rejections: { EXTERNAL_DAMAGE: d?.externalDamage ?? 0, LEAKAGE: d?.leakage ?? 0 },
        };
      }),
      photoFileIds: photoIds,
      note: note || undefined,
    };
    const res = await apiFetch(`/api/purchase-orders/${lot.poId}/inspection`, { method: "POST", body: JSON.stringify(body) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      throw new Error(message);
    }
    setOpenPoId(null);
    await reload();
  }

  return (
    <div className="flex flex-col gap-2">
      <button type="button" onClick={() => setOpenPoId(null)} className="self-start text-xs text-zinc-500">
        ← All lots
      </button>
      <div>
        <h2 className="text-base font-bold">
          Inspect <span className="font-mono">{lot.humanNumber}</span>
        </h2>
        <p className="text-xs text-zinc-500">
          From {lot.from} · arrived {fmtDate(lot.arrivedAt)} · counted {lot.casesCountedAtArrival}
        </p>
      </div>

      {done && lot.inspection?.savedAt && <div className="rounded bg-emerald-50 p-2 text-xs text-emerald-800">Inspection saved {fmtDate(lot.inspection.savedAt)}. Final.</div>}

      {lineCalc.map(({ line, autoShort, accepted, rejected }) => {
        const d = drafts[line.poLineId];
        const existingLine = lot.inspection?.lines.find((il) => il.poLineId === line.poLineId);
        return (
          <Card key={line.poLineId}>
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">{line.productName}</div>
              <Pill>{line.boxes} on PO</Pill>
            </div>
            <div className="text-xs text-zinc-500">
              On PO: {line.batchDeclared ? <span className="font-mono">{line.batchDeclared} · {line.expiryDeclared}</span> : <span className="italic">not declared</span>}
              {line.shortExpiryAgreed && <span className="ml-1 font-semibold">· short expiry agreed</span>}
            </div>

            {done ? (
              <dl className="grid grid-cols-2 gap-y-1 text-xs">
                <dt className="text-zinc-400">Batch found</dt>
                <dd>{existingLine?.batchFound}</dd>
                <dt className="text-zinc-400">Expiry found</dt>
                <dd>{existingLine?.expiryFound}</dd>
              </dl>
            ) : (
              <>
                <label className="flex flex-col gap-1 text-xs text-zinc-600">
                  Batch on cases
                  <input
                    value={d?.batchFound ?? ""}
                    onChange={(e) => setDrafts((p) => ({ ...p, [line.poLineId]: { ...p[line.poLineId], batchFound: e.target.value } }))}
                    className="min-h-11 rounded border border-zinc-300 px-3 text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs text-zinc-600">
                  Expiry on cases (YYYY-MM)
                  <input
                    value={d?.expiryFound ?? ""}
                    placeholder="2028-06"
                    onChange={(e) => setDrafts((p) => ({ ...p, [line.poLineId]: { ...p[line.poLineId], expiryFound: e.target.value } }))}
                    className="min-h-11 rounded border border-zinc-300 px-3 text-sm"
                  />
                </label>
              </>
            )}

            <div className="flex items-center justify-between border-t border-zinc-100 pt-2 text-xs">
              <span>Count short <Pill>auto from arrival</Pill></span>
              <b>{existingLine?.casesCountShort ?? autoShort}</b>
            </div>
            {(["EXTERNAL_DAMAGE", "LEAKAGE"] as const).map((code) => {
              const label = code === "EXTERNAL_DAMAGE" ? "External damage" : "Leakage";
              const key = code === "EXTERNAL_DAMAGE" ? "externalDamage" : "leakage";
              const existing = existingLine?.rejections.find((r) => r.code === code)?.cases ?? 0;
              return (
                <div key={code} className="flex items-center justify-between text-xs">
                  <span>{label}</span>
                  {done ? (
                    <b>{existing}</b>
                  ) : (
                    <QuantityStepper
                      min={0}
                      max={line.boxes}
                      value={d?.[key] ?? 0}
                      onChange={(v) => setDrafts((p) => ({ ...p, [line.poLineId]: { ...p[line.poLineId], [key]: v ?? 0 } }))}
                    />
                  )}
                </div>
              );
            })}

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded bg-zinc-50 p-2">
                <div className="text-zinc-400">On PO</div>
                <div className="font-semibold">{line.boxes}</div>
              </div>
              <div className="rounded bg-zinc-50 p-2">
                <div className="text-zinc-400">Rejected</div>
                <div className="font-semibold">{done ? existingLine ? existingLine.casesOnPo - existingLine.casesAccepted : 0 : rejected}</div>
              </div>
              <div className="rounded bg-zinc-50 p-2">
                <div className="text-zinc-400">Accepted</div>
                <div className="font-semibold text-emerald-700">{done ? existingLine?.casesAccepted : accepted}</div>
              </div>
            </div>
          </Card>
        );
      })}

      {!done && (
        <Card>
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Photos</span>
            <Pill tone={photoIds.length ? "ok" : "bad"}>{photoIds.length ? `${photoIds.length} added` : "At least 1 needed"}</Pill>
          </div>
          <FileField
            label="Add photo"
            accept="image/jpeg,image/png"
            capture
            fileName={null}
            onFile={async (f) => {
              const fileId = await uploadFile(f);
              setPhotoIds((p) => [...p, fileId]);
            }}
          />
        </Card>
      )}

      {!done && (
        <Card>
          <label className="flex flex-col gap-1 text-xs text-zinc-600">
            Note (optional)
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="rounded border border-zinc-300 p-2 text-sm" />
          </label>
        </Card>
      )}

      <Card highlight>
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">When you save</span>
          <Pill tone={outcome.tone}>{outcome.title}</Pill>
        </div>
        <ul className="list-disc pl-4 text-xs text-zinc-600">
          {outcome.points.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
      </Card>

      {!done && (
        <button
          type="button"
          disabled={busy || photoIds.length === 0}
          onClick={() => withBusy(saveInspection)}
          className="min-h-11 rounded bg-blue-700 text-sm font-semibold text-white disabled:opacity-50"
        >
          Save inspection
        </button>
      )}
    </div>
  );
}

/* ------------------------------- Billed ------------------------------- */

function BilledTab({
  bills,
  trips,
  transporters,
  busy,
  withBusy,
  reloadBilled,
  reloadTrips,
  reloadTransporters,
  vehicles,
}: {
  bills: BilledBill[];
  trips: TripRow[];
  transporters: Transporter[];
  busy: boolean;
  withBusy: (fn: () => Promise<void>) => Promise<void>;
  reloadBilled: () => Promise<void>;
  reloadTrips: () => Promise<void>;
  reloadTransporters: () => Promise<void>;
  vehicles: VehicleRow[];
}) {
  const planned = trips.filter((t) => t.status === "PLANNED");
  const [loadTripId, setLoadTripId] = useState<string | null>(planned[0]?.id ?? null);
  const [bookWith, setBookWith] = useState<Record<string, string>>({});
  const [newTripOpen, setNewTripOpen] = useState(false);
  const [newVehicleId, setNewVehicleId] = useState("");
  const [newTransporterName, setNewTransporterName] = useState("");

  const loadingTrip = trips.find((t) => t.id === loadTripId) ?? planned[0] ?? null;

  async function createTrip() {
    if (!newVehicleId) throw new Error("Pick a vehicle");
    const res = await apiFetch("/api/logistics/trips", { method: "POST", body: JSON.stringify({ plannedDate: new Date().toISOString(), vehicleOwnerId: newVehicleId }) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      throw new Error(message);
    }
    const { tripId } = await res.json();
    setNewTripOpen(false);
    setLoadTripId(tripId);
    await reloadTrips();
  }

  async function addToTrip(bill: BilledBill) {
    if (!loadingTrip) throw new Error("No trip is loading");
    const bw = bookWith[bill.margBillId];
    const res = await apiFetch(`/api/logistics/trips/${loadingTrip.id}/bills`, {
      method: "POST",
      body: JSON.stringify(bw === "BUS" || !bw ? { margBillId: bill.margBillId, bookWithBus: true } : { margBillId: bill.margBillId, transporterId: bw }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      throw new Error(message);
    }
    await Promise.all([reloadBilled(), reloadTrips()]);
  }

  async function addTransporter() {
    if (!newTransporterName.trim()) return;
    const res = await apiFetch("/api/masters/transporters", { method: "POST", body: JSON.stringify({ name: newTransporterName.trim() }) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      throw new Error(message);
    }
    setNewTransporterName("");
    await reloadTransporters();
  }

  return (
    <div className="flex flex-col gap-1">
      <p className="mb-2 text-xs text-zinc-500">Everything here is billed in Marg and goes out. Bills are added to the trip below.</p>

      {loadingTrip ? (
        <Card highlight>
          <div className="text-xs font-semibold uppercase text-blue-700">Loading into</div>
          <div className="text-lg font-bold">
            {loadingTrip.code} · <span className="font-mono text-base">{loadingTrip.vehicle.vehicleNo}</span>
          </div>
          <div className="text-xs text-zinc-500">
            {loadingTrip.vehicle.owner} · {loadingTrip.vehicle.mobile} · {loadingTrip.vehicle.type}
          </div>
          {planned.length > 1 && (
            <div className="flex gap-1">
              {planned.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setLoadTripId(t.id)}
                  className={`rounded px-2 py-1 text-xs ${t.id === loadingTrip.id ? "bg-zinc-900 text-white" : "border border-zinc-300"}`}
                >
                  {t.code} · {t.vehicle.vehicleNo}
                </button>
              ))}
            </div>
          )}
          <div className="text-xs text-zinc-500">{loadingTrip.bills.length} bills loaded</div>
          <button type="button" onClick={() => setNewTripOpen(true)} className="min-h-9 rounded border border-zinc-300 text-xs">
            + Another trip
          </button>
        </Card>
      ) : (
        <Card highlight>
          <div className="text-sm font-semibold">No trip is loading</div>
          <p className="text-xs text-zinc-500">Create a trip and pick its vehicle, then add bills here.</p>
          <button type="button" onClick={() => setNewTripOpen(true)} className="min-h-11 rounded bg-blue-700 text-sm font-semibold text-white">
            + Create trip
          </button>
        </Card>
      )}

      {newTripOpen && (
        <Card>
          <div className="text-sm font-semibold">New trip</div>
          <label className="flex flex-col gap-1 text-xs text-zinc-600">
            Vehicle
            <select value={newVehicleId} onChange={(e) => setNewVehicleId(e.target.value)} className="min-h-11 rounded border border-zinc-300 px-2 text-sm">
              <option value="">Select…</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.vehicleNo} · {v.owner} · {v.type}
                </option>
              ))}
            </select>
          </label>
          <div className="flex gap-2">
            <button type="button" disabled={busy} onClick={() => withBusy(createTrip)} className="min-h-11 flex-1 rounded bg-blue-700 text-sm font-semibold text-white disabled:opacity-50">
              Create trip
            </button>
            <button type="button" onClick={() => setNewTripOpen(false)} className="min-h-11 rounded border border-zinc-300 px-4 text-sm">
              Cancel
            </button>
          </div>
        </Card>
      )}

      {bills.length === 0 && <p className="text-sm text-zinc-400">Nothing waiting. Every billed order is on a trip.</p>}
      {bills.map((bill) => (
        <Card key={bill.margBillId}>
          <div className="flex items-start justify-between">
            <div>
              <div className="text-base font-bold">{bill.destination}</div>
              <div className="font-mono text-xs text-zinc-400">
                {bill.poHumanNumber} · {bill.soHumanNumber} · {bill.items.length} item{bill.items.length > 1 ? "s" : ""}
              </div>
            </div>
            <div className="text-base font-bold">{bill.boxes} boxes</div>
          </div>
          {loadingTrip && (
            <>
              <label className="flex flex-col gap-1 text-xs text-zinc-600">
                Book with
                <select
                  value={bookWith[bill.margBillId] ?? "BUS"}
                  onChange={(e) => setBookWith((p) => ({ ...p, [bill.margBillId]: e.target.value }))}
                  className="min-h-11 rounded border border-zinc-300 px-2 text-sm"
                >
                  <option value="BUS">Bus (parcel)</option>
                  {transporters.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                disabled={busy}
                onClick={() => withBusy(() => addToTrip(bill))}
                className="min-h-11 rounded bg-blue-700 text-sm font-semibold text-white disabled:opacity-50"
              >
                Add to {loadingTrip.code} · {loadingTrip.vehicle.vehicleNo}
              </button>
            </>
          )}
        </Card>
      ))}

      <Card>
        <div className="text-xs font-semibold">Add a transporter</div>
        <div className="flex gap-2">
          <input value={newTransporterName} onChange={(e) => setNewTransporterName(e.target.value)} placeholder="Transporter name" className="min-h-11 flex-1 rounded border border-zinc-300 px-2 text-sm" />
          <button type="button" onClick={() => withBusy(addTransporter)} className="min-h-11 rounded border border-zinc-300 px-3 text-sm">
            Add
          </button>
        </div>
      </Card>

      <p className="text-[11px] text-zinc-400">No firm names and no money on this desk.</p>
    </div>
  );
}

/* ------------------------------- Trips ------------------------------- */

function TripsTab({ trips, busy, withBusy, reload }: { trips: TripRow[]; busy: boolean; withBusy: (fn: () => Promise<void>) => Promise<void>; reload: () => Promise<void> }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [podDrafts, setPodDrafts] = useState<Record<string, { ref: string; date: string; photoFileId: string | null }>>({});
  const trip = trips.find((t) => t.id === openId) ?? trips[0] ?? null;

  async function checkOut(t: TripRow) {
    const res = await apiFetch(`/api/logistics/trips/${t.id}/checkout`, { method: "POST", body: JSON.stringify({}) });
    if (!res.ok) {
      const { message } = await readApiError(res);
      throw new Error(message);
    }
    const { waLink } = await res.json();
    await reload();
    window.open(waLink, "_blank");
  }

  async function uploadPod(t: TripRow, bill: TripBillRow) {
    const draft = podDrafts[bill.tripBillId];
    if (!draft?.ref || !draft?.photoFileId) throw new Error("LR/receipt number and photo are required");
    const res = await apiFetch(`/api/logistics/trips/${t.id}/pod`, {
      method: "POST",
      body: JSON.stringify({ margBillId: bill.margBillId, ref: draft.ref, date: new Date().toISOString(), photoFileId: draft.photoFileId }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      throw new Error(message);
    }
    await reload();
  }

  if (!trip) return <p className="text-sm text-zinc-400">No trips yet.</p>;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-zinc-500">A trip is one vehicle&apos;s round from the dock. It closes when every bill has its LR.</p>
      <div className="flex gap-1 overflow-x-auto">
        {trips.map((t) => (
          <button
            key={t.id}
            onClick={() => setOpenId(t.id)}
            className={`whitespace-nowrap rounded px-2 py-1 text-xs ${t.id === trip.id ? "bg-zinc-900 text-white" : "border border-zinc-300"}`}
          >
            {t.code} · {t.status.toLowerCase()}
          </button>
        ))}
      </div>

      <Card>
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold">
            {trip.code} · {fmtDate(trip.plannedDate)}
          </div>
          <Pill tone={trip.status === "CLOSED" ? "ok" : trip.status === "OUT" ? "warn" : "mu"}>{trip.status}</Pill>
        </div>
        <div className="text-xs text-zinc-500">
          {trip.vehicle.vehicleNo} · {trip.vehicle.owner} · {trip.vehicle.mobile} · {trip.vehicle.type}
        </div>
      </Card>

      {trip.status === "PLANNED" && (
        <Card>
          <div className="text-sm font-semibold">Check out</div>
          <p className="text-xs text-zinc-500">Marks the vehicle out of the dock and opens WhatsApp. Bills can no longer be added after this.</p>
          <button
            type="button"
            disabled={busy || trip.bills.length === 0}
            onClick={() => withBusy(() => checkOut(trip))}
            className="min-h-11 rounded bg-emerald-700 text-sm font-semibold text-white disabled:opacity-50"
          >
            Check out · send WhatsApp
          </button>
        </Card>
      )}

      {trip.bills.map((b) => {
        const draft = podDrafts[b.tripBillId] ?? { ref: "", date: "", photoFileId: null };
        return (
          <Card key={b.tripBillId}>
            <div className="flex items-start justify-between">
              <div>
                <div className="text-base font-bold">{b.destination}</div>
                <div className="font-mono text-xs text-zinc-400">
                  {b.poHumanNumber} · {b.soHumanNumber}
                </div>
              </div>
              <div className="text-base font-bold">{b.boxes} boxes</div>
            </div>
            <Pill tone={b.podDone ? "ok" : trip.status === "PLANNED" ? "mu" : "warn"}>{b.podDone ? "LR in · b9" : trip.status === "PLANNED" ? "Loading" : "LR pending"}</Pill>
            <div className="text-xs text-zinc-500">Booked with <b>{b.bookWith}</b></div>

            {!b.podDone && trip.status === "OUT" && (
              <>
                <label className="flex flex-col gap-1 text-xs text-zinc-600">
                  {b.bookWith === "Bus (parcel)" ? "Receipt / bus no." : "LR number"}
                  <input
                    value={draft.ref}
                    onChange={(e) => setPodDrafts((p) => ({ ...p, [b.tripBillId]: { ...draft, ref: e.target.value } }))}
                    className="min-h-11 rounded border border-zinc-300 px-2 text-sm"
                  />
                </label>
                <FileField
                  label="LR / receipt photo"
                  accept="image/jpeg,image/png"
                  capture
                  fileName={draft.photoFileId ? "Photo selected" : null}
                  onFile={async (f) => {
                    const fileId = await uploadFile(f);
                    setPodDrafts((p) => ({ ...p, [b.tripBillId]: { ...draft, photoFileId: fileId } }));
                  }}
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => withBusy(() => uploadPod(trip, b))}
                  className="min-h-11 rounded bg-blue-700 text-sm font-semibold text-white disabled:opacity-50"
                >
                  Upload as POD
                </button>
              </>
            )}
            {b.podDone && b.podRef && <div className="text-xs font-mono text-zinc-500">{b.podRef}</div>}
          </Card>
        );
      })}
    </div>
  );
}

/* ------------------------------- Vehicles ------------------------------- */

function VehiclesTab({ vehicles, busy, withBusy, reload }: { vehicles: VehicleRow[]; busy: boolean; withBusy: (fn: () => Promise<void>) => Promise<void>; reload: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", mobile: "", vehicleNumber: "", vehicleType: "", seatingArea: "", aadhaar: "", licenceNo: "" });
  const [driverPhotoFileId, setDriverPhotoFileId] = useState<string | null>(null);
  const [vehiclePhotoFileId, setVehiclePhotoFileId] = useState<string | null>(null);

  async function save() {
    const res = await apiFetch("/api/logistics/vehicles", {
      method: "POST",
      body: JSON.stringify({ ...form, driverPhotoFileId: driverPhotoFileId ?? undefined, vehiclePhotoFileId: vehiclePhotoFileId ?? undefined }),
    });
    if (!res.ok) {
      const { message } = await readApiError(res);
      throw new Error(message);
    }
    setOpen(false);
    setForm({ name: "", mobile: "", vehicleNumber: "", vehicleType: "", seatingArea: "", aadhaar: "", licenceNo: "" });
    setDriverPhotoFileId(null);
    setVehiclePhotoFileId(null);
    await reload();
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <p className="text-xs text-zinc-500">Vehicle owners who carry TriFid goods. No login — instructions go on WhatsApp/phone.</p>
        <button type="button" onClick={() => setOpen(true)} className="min-h-9 rounded border border-zinc-300 px-2 text-xs">
          + Add
        </button>
      </div>

      {open && (
        <Card highlight>
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Vehicle no." value={form.vehicleNumber} onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })} className="min-h-11 rounded border border-zinc-300 px-2 text-sm" />
            <input placeholder="Type" value={form.vehicleType} onChange={(e) => setForm({ ...form, vehicleType: e.target.value })} className="min-h-11 rounded border border-zinc-300 px-2 text-sm" />
          </div>
          <input placeholder="Owner / driver name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="min-h-11 rounded border border-zinc-300 px-2 text-sm" />
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Mobile (10 digits)" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="min-h-11 rounded border border-zinc-300 px-2 text-sm" />
            <input placeholder="Seating area" value={form.seatingArea} onChange={(e) => setForm({ ...form, seatingArea: e.target.value })} className="min-h-11 rounded border border-zinc-300 px-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Aadhaar (12 digits)" value={form.aadhaar} onChange={(e) => setForm({ ...form, aadhaar: e.target.value })} className="min-h-11 rounded border border-zinc-300 px-2 text-sm" />
            <input placeholder="Licence no." value={form.licenceNo} onChange={(e) => setForm({ ...form, licenceNo: e.target.value })} className="min-h-11 rounded border border-zinc-300 px-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <FileField label="Driver photo" accept="image/jpeg,image/png" capture fileName={driverPhotoFileId ? "Added" : null} onFile={async (f) => setDriverPhotoFileId(await uploadFile(f))} />
            <FileField label="Vehicle photo" accept="image/jpeg,image/png" capture fileName={vehiclePhotoFileId ? "Added" : null} onFile={async (f) => setVehiclePhotoFileId(await uploadFile(f))} />
          </div>
          <p className="text-[11px] text-zinc-400">Aadhaar shows masked (last 4) everywhere after saving.</p>
          <div className="flex gap-2">
            <button type="button" disabled={busy} onClick={() => withBusy(save)} className="min-h-11 flex-1 rounded bg-blue-700 text-sm font-semibold text-white disabled:opacity-50">
              Save vehicle
            </button>
            <button type="button" onClick={() => setOpen(false)} className="min-h-11 rounded border border-zinc-300 px-4 text-sm">
              Cancel
            </button>
          </div>
        </Card>
      )}

      {vehicles.map((v) => (
        <Card key={v.id}>
          <div className="flex gap-3">
            <div className="flex gap-1">
              <div className="flex h-14 w-14 items-center justify-center rounded bg-zinc-100 text-center text-[9px] text-zinc-400">
                {v.hasDriverPhoto ? "Driver photo" : "No driver photo"}
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded bg-zinc-100 text-center text-[9px] text-zinc-400">
                {v.hasVehiclePhoto ? "Vehicle photo" : "No vehicle photo"}
              </div>
            </div>
            <dl className="flex-1 text-xs">
              <dt className="text-zinc-400">Vehicle</dt>
              <dd className="font-mono">{v.vehicleNo} · {v.type}</dd>
              <dt className="text-zinc-400">Owner</dt>
              <dd>{v.owner}</dd>
              <dt className="text-zinc-400">Mobile</dt>
              <dd>{v.mobile}</dd>
              {v.aadhaarLast4 && (
                <>
                  <dt className="text-zinc-400">Aadhaar</dt>
                  <dd className="font-mono">XXXX XXXX {v.aadhaarLast4}</dd>
                </>
              )}
            </dl>
          </div>
          {(!v.hasDriverPhoto || !v.hasVehiclePhoto) && <Pill tone="warn">Photo missing — add before this vehicle is used.</Pill>}
        </Card>
      ))}
    </div>
  );
}
