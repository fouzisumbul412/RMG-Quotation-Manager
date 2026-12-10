'use client';

import React from 'react';
import { Trash2, Copy, Percent, IndianRupee, Layers } from 'lucide-react';
import { QuotationItem, DiscountType, GstMode, ItemCalculation } from '@/lib/types';
import { formatINR } from '@/lib/calculations';

interface QuotationItemsTableProps {
  items: QuotationItem[];
  calculations: ItemCalculation[];
  gstMode: GstMode;
  onUpdateItem: (id: string, updates: Partial<QuotationItem>) => void;
  onRemoveItem: (id: string) => void;
  onDuplicateItem: (id: string) => void;
}

export default function QuotationItemsTable({
  items,
  calculations,
  gstMode,
  onUpdateItem,
  onRemoveItem,
  onDuplicateItem,
}: QuotationItemsTableProps) {
  if (items.length === 0) {
    return (
      <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-900/50">
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          No items added to this quotation yet.
        </p>
        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
          Select products from the catalog above or click &quot;Add Custom Item&quot; to insert a one-time product.
        </p>
      </div>
    );
  }

  // Map calculations by item ID for immediate O(1) lookup
  const calcMap = new Map(calculations.map((c) => [c.id, c]));

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-900 text-white dark:bg-slate-800 border-b border-slate-800 text-[11px] font-semibold tracking-wider uppercase">
          <tr>
            <th scope="col" className="px-3 py-3 w-10 text-center">S.No.</th>
            <th scope="col" className="px-3 py-3 min-w-[180px]">Product</th>
            <th scope="col" className="px-3 py-3 min-w-[160px]">Structure</th>
            <th scope="col" className="px-3 py-3 w-28 text-right">Quantity</th>
            <th scope="col" className="px-3 py-3 w-20">Unit</th>
            <th scope="col" className="px-3 py-3 w-28 text-right">Rate (₹)</th>
            <th scope="col" className="px-3 py-3 min-w-[160px] text-right">Discount</th>
            <th scope="col" className="px-3 py-3 w-28 text-right">Taxable Amt</th>
            <th scope="col" className="px-3 py-3 w-24 text-center">GST %</th>
            <th scope="col" className="px-3 py-3 w-32 text-right">Total (₹)</th>
            <th scope="col" className="px-3 py-3 w-16 text-center">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
          {items.map((item, index) => {
            const calc = calcMap.get(item.id);
            const gross = calc?.grossAmount ?? item.quantity * item.rate;
            const taxable = calc?.taxableBeforeOverall ?? gross;
            const lineTotal = calc?.lineTotal ?? taxable;

            return (
              <tr key={item.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors">
                {/* 1. S.No. */}
                <td className="px-3 py-3 text-center font-mono font-medium text-slate-400">
                  {index + 1}
                </td>

                {/* 2. Product Name & Code */}
                <td className="px-3 py-3">
                  <div className="space-y-1">
                    <input
                      type="text"
                      value={item.productName}
                      onChange={(e) => onUpdateItem(item.id, { productName: e.target.value })}
                      placeholder="Product Name"
                      className="w-full px-2 py-1 text-xs font-semibold rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                    />
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={item.productCode || ''}
                        onChange={(e) => onUpdateItem(item.id, { productCode: e.target.value })}
                        placeholder="SKU / Code"
                        className="w-24 px-1.5 py-0.5 text-[10px] font-mono rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400"
                      />
                      {item.productId && (
                        <span className="text-[10px] text-blue-600 dark:text-blue-400 font-medium">
                          Catalog
                        </span>
                      )}
                    </div>
                  </div>
                </td>

                {/* 3. Structure */}
                <td className="px-3 py-3">
                  <input
                    type="text"
                    value={item.structure}
                    onChange={(e) => onUpdateItem(item.id, { structure: e.target.value })}
                    placeholder="e.g. 12 PET + 50 NLD"
                    className="w-full px-2 py-1 text-xs font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                  />
                </td>

                {/* 4. Quantity */}
                <td className="px-3 py-3 text-right">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={item.quantity || ''}
                    onChange={(e) => onUpdateItem(item.id, { quantity: Math.max(0, parseFloat(e.target.value) || 0) })}
                    className="w-24 px-2 py-1 text-right font-mono tabular-nums font-semibold rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                  />
                </td>

                {/* 5. Unit */}
                <td className="px-3 py-3">
                  <select
                    value={item.unit}
                    onChange={(e) => onUpdateItem(item.id, { unit: e.target.value })}
                    className="w-full px-1.5 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="KG">KG</option>
                    <option value="Nos">Nos</option>
                    <option value="Meter">Meter</option>
                    <option value="Rolls">Rolls</option>
                    <option value="Pouches">Pouches</option>
                  </select>
                </td>

                {/* 6. Rate */}
                <td className="px-3 py-3 text-right">
                  <div className="relative">
                    <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-slate-400 text-[10px]">
                      ₹
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.rate || ''}
                      onChange={(e) => onUpdateItem(item.id, { rate: Math.max(0, parseFloat(e.target.value) || 0) })}
                      className="w-24 pl-4 pr-1.5 py-1 text-right font-mono tabular-nums font-semibold rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </td>

                {/* 7. Discount (Item Level) */}
                <td className="px-3 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <div className="inline-flex rounded border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-100 dark:bg-slate-800">
                      <button
                        type="button"
                        onClick={() => onUpdateItem(item.id, { discountType: 'percentage' })}
                        className={`px-1.5 py-0.5 text-[10px] font-bold rounded ${
                          item.discountType === 'percentage'
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                        }`}
                        title="Percentage Discount (%)"
                      >
                        %
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateItem(item.id, { discountType: 'fixed' })}
                        className={`px-1.5 py-0.5 text-[10px] font-bold rounded ${
                          item.discountType === 'fixed'
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                        }`}
                        title="Fixed Amount Discount (₹)"
                      >
                        ₹
                      </button>
                    </div>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0"
                      value={item.discountValue || ''}
                      onChange={(e) => onUpdateItem(item.id, { discountValue: Math.max(0, parseFloat(e.target.value) || 0) })}
                      className="w-16 px-1.5 py-1 text-right font-mono tabular-nums text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  {calc && calc.itemDiscountAmount > 0 && (
                    <div className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                      - {formatINR(calc.itemDiscountAmount)}
                    </div>
                  )}
                </td>

                {/* 8. Taxable Amount */}
                <td className="px-3 py-3 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                  {formatINR(taxable)}
                </td>

                {/* 9. GST Rate */}
                <td className="px-3 py-3 text-center">
                  <select
                    value={item.gstRate}
                    onChange={(e) => onUpdateItem(item.id, { gstRate: parseFloat(e.target.value) || 0 })}
                    className="px-2 py-1 text-xs font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="18">18%</option>
                    <option value="12">12%</option>
                    <option value="5">5%</option>
                    <option value="0">0%</option>
                    <option value="28">28%</option>
                  </select>
                </td>

                {/* 10. Total (Line Total with Taxes) */}
                <td className="px-3 py-3 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                  {formatINR(lineTotal)}
                </td>

                {/* 11. Actions */}
                <td className="px-3 py-3 text-center whitespace-nowrap">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      type="button"
                      onClick={() => onDuplicateItem(item.id)}
                      className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title="Duplicate item line"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      title="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
