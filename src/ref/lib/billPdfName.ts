// Ported from the reference (lib/billPdfName.ts): the code is the reference's; only import paths differ.
/** Download name for a Marg bill PDF: the bill number with "/" replaced by "_". Safe in the browser and server. */
export function billPdfFileName(billNo: string): string {
  // The rest of the strip keeps the name legal inside a quoted HTTP header.
  return `${billNo.replace(/[/\\]/g, "_").replace(/[^\x20-\x7e]|"/g, "")}.pdf`;
}
