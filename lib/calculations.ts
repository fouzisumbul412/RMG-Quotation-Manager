import {
  DiscountType,
  GstMode,
  QuotationItem,
  ItemCalculation,
  QuotationCalculationSummary,
  TaxSlabBreakdown,
} from './types';

/**
 * Utility to round a number cleanly to 2 decimal places.
 */
export function round2(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Calculate Gross Amount for an individual item (Quantity x Rate).
 */
export function calculateItemGross(quantity: number, rate: number): number {
  const safeQty = Math.max(0, Number(quantity) || 0);
  const safeRate = Math.max(0, Number(rate) || 0);
  return round2(safeQty * safeRate);
}

/**
 * Calculate Item Discount given gross amount and discount configuration.
 * Prevents discount from exceeding the item's gross amount.
 */
export function calculateItemDiscount(
  grossAmount: number,
  discountType: DiscountType,
  discountValue: number
): number {
  const safeGross = Math.max(0, Number(grossAmount) || 0);
  const safeVal = Math.max(0, Number(discountValue) || 0);

  if (safeGross === 0 || safeVal === 0) return 0;

  let discount = 0;
  if (discountType === 'percentage') {
    discount = round2((safeGross * safeVal) / 100);
  } else {
    discount = round2(safeVal);
  }

  // Cap at gross
  return Math.min(safeGross, discount);
}

/**
 * Calculate Taxable Amount before overall quotation discount.
 */
export function calculateItemTaxable(grossAmount: number, itemDiscount: number): number {
  return round2(Math.max(0, grossAmount - itemDiscount));
}

/**
 * Calculates overall discount amount given total item taxable subtotal.
 */
export function calculateOverallDiscountAmount(
  subtotalTaxable: number,
  discountType: DiscountType,
  discountValue: number
): number {
  const safeSubtotal = Math.max(0, Number(subtotalTaxable) || 0);
  const safeVal = Math.max(0, Number(discountValue) || 0);

  if (safeSubtotal === 0 || safeVal === 0) return 0;

  let overallDiscount = 0;
  if (discountType === 'percentage') {
    overallDiscount = round2((safeSubtotal * safeVal) / 100);
  } else {
    overallDiscount = round2(safeVal);
  }

  return Math.min(safeSubtotal, overallDiscount);
}

/**
 * Full quotation financial calculations engine.
 * Computes:
 * - Line item calculations
 * - Proportional overall discount allocation
 * - Tax breakdown per GST slab
 * - Mode-specific GST (IGST vs CGST+SGST vs NO_GST)
 * - Round off and final payable
 */
export function calculateQuotationSummary(
  items: QuotationItem[],
  gstMode: GstMode,
  overallDiscountType: DiscountType = 'percentage',
  overallDiscountValue: number = 0,
  autoRoundOff: boolean = true,
  manualRoundOff: number = 0
): QuotationCalculationSummary {
  if (!items || items.length === 0) {
    return {
      itemsCalculated: [],
      grossSubtotal: 0,
      itemDiscountsTotal: 0,
      taxableBeforeOverall: 0,
      overallDiscountAmount: 0,
      totalDiscount: 0,
      taxableAmount: 0,
      gstMode,
      totalIgst: 0,
      totalCgst: 0,
      totalSgst: 0,
      totalGst: 0,
      taxBreakdown: [],
      grandTotalBeforeRoundOff: 0,
      roundOff: 0,
      finalPayableAmount: 0,
    };
  }

  // Step 1: Calculate gross, item discounts, and preliminary taxable amount for each item
  let grossSubtotal = 0;
  let itemDiscountsTotal = 0;

  const initialItems = items.map((item) => {
    const gross = calculateItemGross(item.quantity, item.rate);
    const itemDisc = calculateItemDiscount(gross, item.discountType, item.discountValue);
    const taxableBefore = calculateItemTaxable(gross, itemDisc);

    grossSubtotal += gross;
    itemDiscountsTotal += itemDisc;

    return {
      item,
      gross,
      itemDisc,
      taxableBefore,
    };
  });

  grossSubtotal = round2(grossSubtotal);
  itemDiscountsTotal = round2(itemDiscountsTotal);
  const taxableBeforeOverall = round2(Math.max(0, grossSubtotal - itemDiscountsTotal));

  // Step 2: Compute Overall Discount
  const overallDiscountAmount = calculateOverallDiscountAmount(
    taxableBeforeOverall,
    overallDiscountType,
    overallDiscountValue
  );

  const totalDiscount = round2(itemDiscountsTotal + overallDiscountAmount);
  const finalNetTaxableSubtotal = round2(Math.max(0, taxableBeforeOverall - overallDiscountAmount));

  // Step 3: Proportional Allocation of Overall Discount to line items for accurate GST calculation
  // Each item gets an allocated portion of overall discount based on its proportion of taxableBeforeOverall
  let allocatedSum = 0;
  const itemsWithAllocations = initialItems.map((entry, idx) => {
    let allocated = 0;
    if (taxableBeforeOverall > 0 && overallDiscountAmount > 0) {
      if (idx === initialItems.length - 1) {
        // Last item takes remainder to prevent penny drift
        allocated = round2(overallDiscountAmount - allocatedSum);
      } else {
        const ratio = entry.taxableBefore / taxableBeforeOverall;
        allocated = round2(overallDiscountAmount * ratio);
        allocatedSum += allocated;
      }
    }
    const netTaxable = round2(Math.max(0, entry.taxableBefore - allocated));
    return {
      ...entry,
      overallAllocated: allocated,
      netTaxable,
    };
  });

  // Step 4: Calculate GST for each item based on tax mode and rate
  let totalIgst = 0;
  let totalCgst = 0;
  let totalSgst = 0;

  // Track breakdown by tax rate
  const rateBreakdownMap = new Map<
    number,
    {
      taxableAmount: number;
      igstAmount: number;
      cgstAmount: number;
      sgstAmount: number;
      totalTax: number;
    }
  >();

  const itemsCalculated: ItemCalculation[] = itemsWithAllocations.map(({ item, gross, itemDisc, taxableBefore, overallAllocated, netTaxable }) => {
    const rate = Math.max(0, Number(item.gstRate) || 0);

    let igst = 0;
    let cgst = 0;
    let sgst = 0;

    if (gstMode === 'IGST') {
      igst = round2((netTaxable * rate) / 100);
      totalIgst += igst;
    } else if (gstMode === 'CGST_SGST') {
      const halfRate = rate / 2;
      cgst = round2((netTaxable * halfRate) / 100);
      sgst = round2((netTaxable * halfRate) / 100);
      totalCgst += cgst;
      totalSgst += sgst;
    } // else NO_GST: all 0

    const totalGst = round2(igst + cgst + sgst);
    const lineTotal = round2(netTaxable + totalGst);

    // Group in tax breakdown map
    const existing = rateBreakdownMap.get(rate) || {
      taxableAmount: 0,
      igstAmount: 0,
      cgstAmount: 0,
      sgstAmount: 0,
      totalTax: 0,
    };

    rateBreakdownMap.set(rate, {
      taxableAmount: round2(existing.taxableAmount + netTaxable),
      igstAmount: round2(existing.igstAmount + igst),
      cgstAmount: round2(existing.cgstAmount + cgst),
      sgstAmount: round2(existing.sgstAmount + sgst),
      totalTax: round2(existing.totalTax + totalGst),
    });

    return {
      id: item.id,
      grossAmount: gross,
      itemDiscountAmount: itemDisc,
      taxableBeforeOverall: taxableBefore,
      overallDiscountAllocated: overallAllocated,
      netTaxableAmount: netTaxable,
      gstRate: rate,
      igstAmount: igst,
      cgstAmount: cgst,
      sgstAmount: sgst,
      totalGstAmount: totalGst,
      lineTotal,
    };
  });

  totalIgst = round2(totalIgst);
  totalCgst = round2(totalCgst);
  totalSgst = round2(totalSgst);
  const totalGst = round2(totalIgst + totalCgst + totalSgst);

  // Convert rateBreakdownMap to sorted array
  const taxBreakdown: TaxSlabBreakdown[] = Array.from(rateBreakdownMap.entries())
    .map(([rate, vals]) => ({
      rate,
      ...vals,
    }))
    .sort((a, b) => b.rate - a.rate);

  // Step 5: Grand Total, Round Off & Final Payable Amount
  const grandTotalBeforeRoundOff = round2(finalNetTaxableSubtotal + totalGst);

  let roundOff = 0;
  let finalPayableAmount = grandTotalBeforeRoundOff;

  if (autoRoundOff) {
    const rounded = Math.round(grandTotalBeforeRoundOff);
    roundOff = round2(rounded - grandTotalBeforeRoundOff);
    finalPayableAmount = rounded;
  } else if (manualRoundOff !== undefined && !isNaN(manualRoundOff)) {
    roundOff = round2(manualRoundOff);
    finalPayableAmount = round2(grandTotalBeforeRoundOff + roundOff);
  }

  return {
    itemsCalculated,
    grossSubtotal,
    itemDiscountsTotal,
    taxableBeforeOverall,
    overallDiscountAmount,
    totalDiscount,
    taxableAmount: finalNetTaxableSubtotal,
    gstMode,
    totalIgst,
    totalCgst,
    totalSgst,
    totalGst,
    taxBreakdown,
    grandTotalBeforeRoundOff,
    roundOff,
    finalPayableAmount,
  };
}

/**
 * Format Indian Rupee currency standard (e.g. ₹ 1,32,600.00 or ₹ 221.00)
 */
export function formatINR(amount: number, showDecimals: boolean = true): string {
  const safe = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(safe);
}

/**
 * Format number with comma separators without currency symbol
 */
export function formatNumber(amount: number, decimals: number = 2): string {
  const safe = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

/**
 * Convert number to Words in Indian numbering system (Lakhs / Crores)
 */
export function numberToWordsINR(amount: number): string {
  const safeNum = Math.round(Number(amount) || 0);
  if (safeNum === 0) return 'Zero Rupees Only';

  const singleDigits = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  ];
  const twoDigits = [
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen',
    'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const tensMultiple = [
    '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety',
  ];

  function convertLessThanOneThousand(n: number): string {
    let out = '';
    if (n >= 100) {
      out += singleDigits[Math.floor(n / 100)] + ' Hundred ';
      n %= 100;
    }
    if (n >= 20) {
      out += tensMultiple[Math.floor(n / 10)] + ' ';
      n %= 10;
    } else if (n >= 10) {
      out += twoDigits[n - 10] + ' ';
      return out;
    }
    if (n > 0) {
      out += singleDigits[n] + ' ';
    }
    return out;
  }

  let num = safeNum;
  let result = '';

  const crores = Math.floor(num / 10000000);
  num %= 10000000;
  if (crores > 0) {
    result += convertLessThanOneThousand(crores) + 'Crore ';
  }

  const lakhs = Math.floor(num / 100000);
  num %= 100000;
  if (lakhs > 0) {
    result += convertLessThanOneThousand(lakhs) + 'Lakh ';
  }

  const thousands = Math.floor(num / 1000);
  num %= 1000;
  if (thousands > 0) {
    result += convertLessThanOneThousand(thousands) + 'Thousand ';
  }

  if (num > 0) {
    result += convertLessThanOneThousand(num);
  }

  return (result.trim() + ' Rupees Only').replace(/\s+/g, ' ');
}
