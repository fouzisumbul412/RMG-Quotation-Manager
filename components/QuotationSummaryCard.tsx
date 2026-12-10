'use client';

import React from 'react';
import {
  IndianRupee,
  Percent,
  Check,
  HelpCircle,
  Calculator,
  ShieldCheck,
} from 'lucide-react';
import { DiscountType, GstMode, QuotationCalculationSummary } from '@/lib/types';
import { formatINR, numberToWordsINR } from '@/lib/calculations';

interface QuotationSummaryCardProps {
  summary: QuotationCalculationSummary;
  gstMode: GstMode;
  onChangeGstMode: (mode: GstMode) => void;
  overallDiscountType: DiscountType;
  overallDiscountValue: number;
  onChangeOverallDiscountType: (type: DiscountType) => void;
  onChangeOverallDiscountValue: (value: number) => void;
  autoRoundOff: boolean;
  onToggleAutoRoundOff: (auto: boolean) => void;
  manualRoundOff: number;
  onChangeManualRoundOff: (val: number) => void;
}

export default function QuotationSummaryCard({
  summary,
  gstMode,
  onChangeGstMode,
  overallDiscountType,
  overallDiscountValue,
  onChangeOverallDiscountType,
  onChangeOverallDiscountValue,
  autoRoundOff,
  onToggleAutoRoundOff,
  manualRoundOff,
  onChangeManualRoundOff,
}: QuotationSummaryCardProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
      {/* Left Column: Tax Mode & Discount Settings */}
      <div className="lg:col-span-6 space-y-6">
        {/* 1. Tax Mode Selection */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              GST Calculation Mode
            </label>
            <span className="text-[11px] text-slate-500">
              {gstMode === 'IGST'
                ? 'Interstate (Integrated GST)'
                : gstMode === 'CGST_SGST'
                ? 'Intrastate (Central + State GST)'
                : 'Zero Tax (No GST)'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {/* Mode 1: IGST */}
            <button
              type="button"
              onClick={() => onChangeGstMode('IGST')}
              className={`p-3 rounded-lg border text-left transition-all ${
                gstMode === 'IGST'
                  ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/60 dark:border-blue-500 ring-2 ring-blue-500/20'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="font-semibold text-xs text-slate-900 dark:text-white flex items-center justify-between">
                <span>IGST</span>
                {gstMode === 'IGST' && <Check className="w-3.5 h-3.5 text-blue-600" />}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                Full 18% / 12% / 5%
              </div>
              <div className="text-[10px] text-slate-400 mt-1">Interstate supplies</div>
            </button>

            {/* Mode 2: CGST + SGST */}
            <button
              type="button"
              onClick={() => onChangeGstMode('CGST_SGST')}
              className={`p-3 rounded-lg border text-left transition-all ${
                gstMode === 'CGST_SGST'
                  ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/60 dark:border-blue-500 ring-2 ring-blue-500/20'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="font-semibold text-xs text-slate-900 dark:text-white flex items-center justify-between">
                <span>CGST + SGST</span>
                {gstMode === 'CGST_SGST' && <Check className="w-3.5 h-3.5 text-blue-600" />}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                Equal 50:50 Split
              </div>
              <div className="text-[10px] text-slate-400 mt-1">Intrastate supplies</div>
            </button>

            {/* Mode 3: No GST */}
            <button
              type="button"
              onClick={() => onChangeGstMode('NO_GST')}
              className={`p-3 rounded-lg border text-left transition-all ${
                gstMode === 'NO_GST'
                  ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/60 dark:border-blue-500 ring-2 ring-blue-500/20'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
              }`}
            >
              <div className="font-semibold text-xs text-slate-900 dark:text-white flex items-center justify-between">
                <span>No GST</span>
                {gstMode === 'NO_GST' && <Check className="w-3.5 h-3.5 text-blue-600" />}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                0% Tax Rate
              </div>
              <div className="text-[10px] text-slate-400 mt-1">SEZ / Export</div>
            </button>
          </div>
        </div>

        {/* 2. Overall Quotation Discount */}
        <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Overall Quotation Discount
            </label>
            <span className="text-[11px] text-slate-400">
              Distributed proportionally across items for GST
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Discount Type Toggle */}
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-1 bg-slate-50 dark:bg-slate-800 shrink-0">
              <button
                type="button"
                onClick={() => onChangeOverallDiscountType('percentage')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  overallDiscountType === 'percentage'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Percentage (%)
              </button>
              <button
                type="button"
                onClick={() => onChangeOverallDiscountType('fixed')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  overallDiscountType === 'fixed'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Fixed Amount (₹)
              </button>
            </div>

            {/* Discount Value Input */}
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                {overallDiscountType === 'percentage' ? '%' : '₹'}
              </span>
              <input
                type="number"
                min="0"
                step="any"
                value={overallDiscountValue || ''}
                onChange={(e) => onChangeOverallDiscountValue(Math.max(0, parseFloat(e.target.value) || 0))}
                placeholder={overallDiscountType === 'percentage' ? 'e.g. 5%' : 'e.g. 10000'}
                className="w-full pl-8 pr-3 py-1.5 text-xs font-mono font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          {summary.overallDiscountAmount > 0 && (
            <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
              Applied overall discount: -{formatINR(summary.overallDiscountAmount)}
            </div>
          )}
        </div>

        {/* 3. Round-off Settings */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <label className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider block">
              Round Off Adjustment
            </label>
            <p className="text-[11px] text-slate-400">
              Round to nearest Rupee for clean commercial invoicing.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={autoRoundOff}
                onChange={(e) => onToggleAutoRoundOff(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
              />
              <span className="font-semibold text-slate-800 dark:text-slate-200">Auto Round</span>
            </label>

            {!autoRoundOff && (
              <div className="relative w-24">
                <input
                  type="number"
                  step="0.01"
                  value={manualRoundOff}
                  onChange={(e) => onChangeManualRoundOff(parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                  className="w-full px-2 py-1 text-xs font-mono text-right rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Column: Complete Quotation Financial Summary */}
      <div className="lg:col-span-6 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
        <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider border-b pb-2 border-slate-200 dark:border-slate-700">
          Quotation Total Summary
        </h3>

        <div className="space-y-2 text-xs">
          {/* Gross Subtotal */}
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
            <span>Gross Subtotal</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
              {formatINR(summary.grossSubtotal)}
            </span>
          </div>

          {/* Item-wise Discount */}
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
            <span>Item-wise Discount</span>
            <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-medium">
              {summary.itemDiscountsTotal > 0 ? `- ${formatINR(summary.itemDiscountsTotal)}` : '₹ 0.00'}
            </span>
          </div>

          {/* Overall Discount */}
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
            <span>Overall Discount</span>
            <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-medium">
              {summary.overallDiscountAmount > 0 ? `- ${formatINR(summary.overallDiscountAmount)}` : '₹ 0.00'}
            </span>
          </div>

          {/* Total Discount Line */}
          {(summary.itemDiscountsTotal > 0 || summary.overallDiscountAmount > 0) && (
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 pt-1 border-t border-dashed border-slate-200 dark:border-slate-700">
              <span>Total Discount Applied</span>
              <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                - {formatINR(summary.totalDiscount)}
              </span>
            </div>
          )}

          {/* Taxable Amount */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white">
            <span>Taxable Amount</span>
            <span className="font-mono tabular-nums text-sm">
              {formatINR(summary.taxableAmount)}
            </span>
          </div>

          {/* Tax Breakdown Lines */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-1.5">
            {gstMode === 'NO_GST' ? (
              <div className="flex items-center justify-between text-slate-400 text-xs">
                <span>Taxes (No GST Mode)</span>
                <span className="font-mono">₹ 0.00</span>
              </div>
            ) : gstMode === 'IGST' ? (
              <>
                <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                  <span>Integrated GST (IGST)</span>
                  <span className="font-mono tabular-nums font-semibold">
                    {formatINR(summary.totalIgst)}
                  </span>
                </div>
                {summary.taxBreakdown.map((slab) => (
                  <div key={slab.rate} className="flex items-center justify-between text-[11px] text-slate-500 pl-2">
                    <span>• IGST @ {slab.rate}% (on {formatINR(slab.taxableAmount)})</span>
                    <span className="font-mono">{formatINR(slab.igstAmount)}</span>
                  </div>
                ))}
              </>
            ) : (
              <>
                <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                  <span>Central GST (CGST)</span>
                  <span className="font-mono tabular-nums font-semibold">
                    {formatINR(summary.totalCgst)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                  <span>State GST (SGST)</span>
                  <span className="font-mono tabular-nums font-semibold">
                    {formatINR(summary.totalSgst)}
                  </span>
                </div>
                {summary.taxBreakdown.map((slab) => (
                  <div key={slab.rate} className="flex items-center justify-between text-[11px] text-slate-500 pl-2">
                    <span>• CGST ({slab.rate / 2}%) + SGST ({slab.rate / 2}%) on {formatINR(slab.taxableAmount)}</span>
                    <span className="font-mono">{formatINR(slab.totalTax)}</span>
                  </div>
                ))}
              </>
            )}
          </div>

          {/* Grand Total Before Round Off */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400">
            <span>Grand Total</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
              {formatINR(summary.grandTotalBeforeRoundOff)}
            </span>
          </div>

          {/* Round Off */}
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Round Off</span>
            <span className="font-mono tabular-nums">
              {summary.roundOff >= 0 ? `+ ${formatINR(summary.roundOff)}` : `- ${formatINR(Math.abs(summary.roundOff))}`}
            </span>
          </div>

          {/* Final Payable Amount */}
          <div className="flex items-center justify-between pt-3 border-t-2 border-slate-900 dark:border-slate-600">
            <div>
              <span className="text-sm font-extrabold text-slate-900 dark:text-white block">
                Final Payable Amount
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                Inclusive of all taxes & discounts
              </span>
            </div>
            <span className="font-mono tabular-nums text-xl font-extrabold text-blue-600 dark:text-blue-400">
              {formatINR(summary.finalPayableAmount)}
            </span>
          </div>

          {/* Amount in Words */}
          <div className="pt-2 text-[11px] text-slate-500 dark:text-slate-400 italic bg-white dark:bg-slate-900 p-2.5 rounded border border-slate-200/80 dark:border-slate-800">
            <span className="font-semibold text-slate-700 dark:text-slate-300 not-italic">In Words: </span>
            {numberToWordsINR(summary.finalPayableAmount)}
          </div>
        </div>
      </div>
    </div>
  );
}
