// Ported from the reference (lib/money.ts): the code is the reference's; only import paths differ.
/**
 * All money is stored and passed around internally as Int paise (1 rupee = 100 paise).
 * Conversion to/from ₹ happens ONLY at the API edge (request parsing / response formatting)
 * or at display time in the UI. Never store or compare money as a float.
 */

export function rupeesToPaise(rupees: number | string): number {
  const n = typeof rupees === "string" ? Number(rupees) : rupees;
  if (!Number.isFinite(n)) {
    throw new Error(`Invalid rupee amount: ${rupees}`);
  }
  return Math.round(n * 100);
}

export function paiseToRupees(paise: number): number {
  return paise / 100;
}

/**
 * Formats paise as an Indian-grouped ₹ string, e.g. 12800000 -> "₹1,28,000.00".
 * Indian grouping: last 3 digits, then groups of 2 going left.
 */
export function formatPaiseAsINR(paise: number): string {
  const negative = paise < 0;
  const absPaise = Math.abs(Math.round(paise));
  const rupees = Math.floor(absPaise / 100);
  const paiseRemainder = absPaise % 100;

  const rupeesStr = String(rupees);
  const lastThree = rupeesStr.slice(-3);
  const rest = rupeesStr.slice(0, -3);
  const grouped = rest === "" ? lastThree : rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree;

  return `${negative ? "-" : ""}₹${grouped}.${String(paiseRemainder).padStart(2, "0")}`;
}

export function computeBoxValuePaise(ratePaisePerBaseUnit: number, baseUnitsPerBox: number): number {
  return Math.round(ratePaisePerBaseUnit * baseUnitsPerBox);
}

/**
 * LANDING-RATE: Ex rate (factory/godown gate) + COL (cost of logistics, ₹ per box,
 * converted to ₹ per base unit) = Landing rate — the figure every downstream screen
 * already assumes (board, margin matrix, buyer pricing). COL is entered per box because
 * that's how freight is quoted; base_units_per_box is the single existing conversion
 * (never re-derived differently here).
 */
export function computeLandingRatePaisePerBaseUnit(
  exRatePaisePerBaseUnit: number,
  colPaisePerBox: number,
  baseUnitsPerBox: number
): number {
  return Math.round(exRatePaisePerBaseUnit + colPaisePerBox / baseUnitsPerBox);
}

export interface GstSplit {
  taxableValuePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  totalPaise: number;
}

const GST_RATE_BP = 1800; // 18.00%, basis points

/**
 * Reverse-computes the GST split from a tax-inclusive amount (rule: rates are
 * inclusive of all taxes; the platform never raises a tax invoice itself —
 * this is only for the proforma shown to staff/counterparties).
 */
export function splitGst18(amountInclGstPaise: number, interState: boolean): GstSplit {
  const taxableValuePaise = Math.round((amountInclGstPaise * 10000) / (10000 + GST_RATE_BP));
  const totalTaxPaise = amountInclGstPaise - taxableValuePaise;

  if (interState) {
    return {
      taxableValuePaise,
      cgstPaise: 0,
      sgstPaise: 0,
      igstPaise: totalTaxPaise,
      totalPaise: amountInclGstPaise,
    };
  }

  const cgstPaise = Math.round(totalTaxPaise / 2);
  const sgstPaise = totalTaxPaise - cgstPaise;
  return {
    taxableValuePaise,
    cgstPaise,
    sgstPaise,
    igstPaise: 0,
    totalPaise: amountInclGstPaise,
  };
}
