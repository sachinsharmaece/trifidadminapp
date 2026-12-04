// Ported from the reference (components/logistics/BillCards.tsx): the code is the reference's; only import paths differ.
import { Card, Pill } from "@/ref/components/logistics/Card";

/** The two Logistics bill cards (Billed tab, and inside a trip). Both open the same sheet (L40.10). */

const OPEN_BTN = "min-h-11 rounded border border-zinc-300 px-4 text-sm font-medium";

function Headline({ destination, boxes, refLine }: { destination: string; boxes: number; refLine: string }) {
  return (
    <div className="flex items-start justify-between">
      <div>
        <div className="text-base font-bold">{destination}</div>
        <div className="font-mono text-xs text-zinc-400">{refLine}</div>
      </div>
      <div className="text-base font-bold">{boxes} boxes</div>
    </div>
  );
}

export function BilledBillCard({
  bill,
  onOpen,
  children,
}: {
  bill: { destination: string; boxes: number; poHumanNumber: string | null; soHumanNumber: string | null; items: unknown[] };
  onOpen: () => void;
  children?: React.ReactNode;
}) {
  const items = `${bill.items.length} item${bill.items.length > 1 ? "s" : ""}`;
  return (
    <Card>
      <Headline destination={bill.destination} boxes={bill.boxes} refLine={[bill.poHumanNumber, bill.soHumanNumber, items].filter(Boolean).join(" · ")} />
      <button type="button" onClick={onOpen} className={OPEN_BTN}>
        Open bill
      </button>
      {children}
    </Card>
  );
}

export function TripBillCard({
  bill,
  tripStatus,
  onOpen,
  children,
}: {
  bill: { destination: string; boxes: number; poHumanNumber: string | null; soHumanNumber: string | null; bookWith: string; podDone: boolean };
  tripStatus: "PLANNED" | "OUT" | "CLOSED";
  onOpen: () => void;
  children?: React.ReactNode;
}) {
  return (
    <Card>
      <Headline destination={bill.destination} boxes={bill.boxes} refLine={[bill.poHumanNumber, bill.soHumanNumber].filter(Boolean).join(" · ")} />
      <Pill tone={bill.podDone ? "ok" : tripStatus === "PLANNED" ? "mu" : "warn"}>{bill.podDone ? "LR in · b9" : tripStatus === "PLANNED" ? "Loading" : "LR pending"}</Pill>
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs text-zinc-500">
          Booked with <b>{bill.bookWith}</b>
        </div>
        <button type="button" onClick={onOpen} className={OPEN_BTN}>
          Open bill
        </button>
      </div>
      {children}
    </Card>
  );
}
