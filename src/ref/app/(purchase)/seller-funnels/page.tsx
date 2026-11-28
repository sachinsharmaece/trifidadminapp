// Ported from the reference (app/(purchase)/seller-funnels/page.tsx): the code is the reference's; only import paths differ.
"use client";

import { FunnelBoard } from "@/ref/components/funnel/FunnelBoard";

export default function SellerFunnelsPage() {
  return <FunnelBoard side="seller" />;
}
