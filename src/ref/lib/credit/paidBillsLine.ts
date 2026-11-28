// Ported from the reference (lib/credit/paidBillsLine.ts): the code is the reference's; only import paths differ.
import { formatPaiseAsINR } from "@/ref/lib/money";

export function paidBillsLine(paidBills: number, avgBillPaise: number): string {
  if (paidBills === 0) return "No paid bills — new party";
  return `${paidBills} paid ${paidBills === 1 ? "bill" : "bills"}, average ${formatPaiseAsINR(avgBillPaise)}`;
}
