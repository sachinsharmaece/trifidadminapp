// Ported from the reference (app/(sales)/buyer-funnels/[partyId]/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { use, useState } from "react";
import { FunnelBoard } from "@/ref/components/funnel/FunnelBoard";
import { CreditCard } from "@/ref/components/credit/CreditCard";
import { RequestLimitForm } from "@/ref/components/credit/RequestLimitForm";

export default function BuyerFunnelSinglePage({ params }: { params: Promise<{ partyId: string }> }) {
  const { partyId } = use(params);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-3 px-4 pt-4 sm:px-8 sm:pt-8">
      {/* FAST-ORDER (LOCK-42) L42.21 — the one shared <CreditCard/>, same data as the
          Accounts party statement. Sales cannot edit (no edit control exists here). */}
      <CreditCard partyId={partyId} refreshKey={refreshKey} />
      <RequestLimitForm partyId={partyId} onSent={() => setRefreshKey((k) => k + 1)} />
      <FunnelBoard side="buyer" partyId={partyId} />
    </div>
  );
}
