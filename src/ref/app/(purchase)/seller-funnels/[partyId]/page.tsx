// Ported from the reference (app/(purchase)/seller-funnels/[partyId]/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { use } from "react";
import { FunnelBoard } from "@/ref/components/funnel/FunnelBoard";

export default function SellerFunnelSinglePage({ params }: { params: Promise<{ partyId: string }> }) {
  const { partyId } = use(params);
  return <FunnelBoard side="seller" partyId={partyId} />;
}
