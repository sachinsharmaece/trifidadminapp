// Ported from the reference (app/(sales)/buyer-funnels/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { FunnelBoard } from "@/ref/components/funnel/FunnelBoard";

export default function BuyerFunnelsPage() {
  return <FunnelBoard side="buyer" />;
}
