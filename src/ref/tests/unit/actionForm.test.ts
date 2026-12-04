// Ported from the reference (tests/unit/actionForm.test.ts): the code is the reference's; only import paths differ.
import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ActionForm, type Trade } from "@/ref/components/funnel/FunnelBoard";
import { ALL_ROLES } from "@/ref/lib/constants";
import { BuyerFunnelStage, SellerFunnelStage } from "@/ref/client";
import type { Role } from "@/ref/client";

/** Every funnel popup must draw, whatever the stage, desk and paperwork already on file. */

const viewer = vi.hoisted(() => ({ role: "ADMIN" as string }));
vi.mock("@/ref/lib/funnel/RoleContext", () => ({ useRole: () => viewer.role }));
vi.mock("@/ref/next/navigation", () => ({ useRouter: () => ({}) }));

const trade = (patch: Partial<Trade>): Trade =>
  ({
    id: "t1",
    humanNumber: "TRADE-1",
    demandSource: "LISTED",
    buyerStage: "B1_VIEWING",
    sellerStage: null,
    productName: "NeemGuard",
    packLabel: "1 LTR",
    expiryLabel: "12+ months",
    indicative: false,
    buyerSla: null,
    sellerSla: null,
    complaintResolveBySla: null,
    ...patch,
  }) as Trade;

/** Nothing on file yet, then everything on file. */
const paperwork: Record<string, Partial<Trade>> = {
  "nothing on file": {},
  "everything on file": {
    salesOrderId: "so1",
    purchaseOrderId: "po1",
    margBillNumber: "M-1",
    margBillFileId: "f1",
    sellerBillFileId: "f2",
    paymentEnteredByUserId: "u1",
    payoutBatchStatus: "DRAFT",
    orderOnCallEligible: true,
    isHouse: true,
  },
  "payout released": { sellerBillFileId: "f2", payoutBatchStatus: "RELEASED" },
};

const draw = (side: "buyer" | "seller", patch: Partial<Trade>) =>
  renderToStaticMarkup(createElement(ActionForm, { side, trade: trade(patch), draft: {}, setDraft: () => {}, onUpload: () => {}, onPush: () => {}, reasonCodes: [], bankAccounts: [] }));

const cases = [
  ...Object.values(BuyerFunnelStage).map((stage) => ["buyer", stage] as const),
  ...Object.values(SellerFunnelStage).map((stage) => ["seller", stage] as const),
];

describe("ActionForm draws every popup", () => {
  it.each(cases)("%s %s", (side, stage) => {
    for (const role of ALL_ROLES as readonly Role[]) {
      viewer.role = role;
      for (const [name, patch] of Object.entries(paperwork)) {
        const stagePatch = side === "buyer" ? { buyerStage: stage } : { sellerStage: stage };
        expect(() => draw(side, { ...patch, ...stagePatch }), `${role}, ${name}`).not.toThrow();
      }
    }
  });

  it("b8 once billed: no Marg bill form, dispatch is offered", () => {
    viewer.role = "ADMIN";
    const html = draw("buyer", { ...paperwork["everything on file"], buyerStage: "B8_BILLED" });
    expect(html).toContain("Marg bill M-1 on file.");
    expect(html).not.toContain("Save Marg bill");
    expect(html).toContain("ispatch");
  });

  // Logistics is sent no bill number or file, only that the bill is on file.
  it("b8 billed, as Logistics receives it: dispatch is offered", () => {
    viewer.role = "LOGISTICS";
    const html = draw("buyer", { buyerStage: "B8_BILLED", salesOrderId: "so1", margBillOnFile: true });
    expect(html).toContain("Marg bill on file.");
    expect(html).toContain("Record dispatch");
    expect(html).not.toContain("waits for the Accounts bill");
  });

  it("b8 not yet billed: the Marg bill form is offered to Accounts", () => {
    viewer.role = "ACCOUNTS";
    expect(draw("buyer", { buyerStage: "B8_BILLED" })).toContain("Save Marg bill");
  });
});
