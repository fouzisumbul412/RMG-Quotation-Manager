'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  Plus,
  Package,
  Check,
  PlusCircle,
  ExternalLink,
  Layers,
  Sparkles,
} from 'lucide-react';
import { Product, QuotationItem } from '@/lib/types';
import { formatINR } from '@/lib/calculations';

interface ProductSelectorSectionProps {
  products: Product[];
  currentItems: QuotationItem[];
  onSelectProduct: (product: Product) => void;
  onAddCustomItem: () => void;
}

export default function ProductSelectorSection({
  products,
  currentItems,
  onSelectProduct,
  onAddCustomItem,
}: ProductSelectorSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | 'ACTIVE_ONLY'>('ACTIVE_ONLY');

  // Filter products by search term matching name, code, structure
  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return products.filter((p) => {
      if (selectedCategory === 'ACTIVE_ONLY' && !p.isActive) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.code && p.code.toLowerCase().includes(q)) ||
        p.structure.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
      );
    });
  }, [products, searchQuery, selectedCategory]);

  // Check how many times a product is already added in the quotation
  const getItemCount = (productId: string) => {
    return currentItems.filter((item) => item.productId === productId).length;
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-xs">
      {/* Top Header of Product Selection Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Product Catalogue Selection
            </h3>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Quickly add standardized packaging laminates or create a custom one-time item.
          </p>
        </div>

        {/* Quick action buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onAddCustomItem}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Custom Item</span>
          </button>

          <Link
            href="/products/new?returnTo=/quotations/new"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900 border border-blue-200 dark:border-blue-800 transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>New Master Product</span>
          </Link>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search products by name (e.g. Samba Rawa), code (RMG001), or structure (12 PET + 50 NLD)..."
          className="w-full pl-9 pr-24 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/60 focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 dark:text-white placeholder:text-slate-400"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
          >
            Clear
          </button>
        )}
      </div>

      {/* Product Quick-Pick List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-56 overflow-y-auto pr-1">
        {filteredProducts.length === 0 ? (
          <div className="col-span-full py-6 text-center text-xs text-slate-400">
            No products matching &quot;{searchQuery}&quot;. You can add it as a one-time custom item or register a new master product.
          </div>
        ) : (
          filteredProducts.map((p) => {
            const addedCount = getItemCount(p.id);
            return (
              <div
                key={p.id}
                onClick={() => onSelectProduct(p)}
                className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all flex flex-col justify-between ${
                  addedCount > 0
                    ? 'border-blue-300 bg-blue-50/40 dark:border-blue-900 dark:bg-blue-950/30'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-800/40'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-1.5">
                    <span className="font-semibold text-xs text-slate-900 dark:text-white line-clamp-1">
                      {p.name}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded shrink-0">
                      {p.code || 'RMG'}
                    </span>
                  </div>

                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {p.structure}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 mt-2 border-t border-slate-100 dark:border-slate-800/60">
                  <div className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                    {formatINR(p.defaultRate)}
                    <span className="text-[10px] text-slate-400 font-normal"> / {p.unit}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {addedCount > 0 && (
                      <span className="text-[10px] text-blue-700 dark:text-blue-300 font-semibold bg-blue-100 dark:bg-blue-900/60 px-1.5 py-0.5 rounded">
                        Added ({addedCount})
                      </span>
                    )}
                    <button
                      type="button"
                      className="px-2 py-1 text-[11px] font-medium rounded bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                      title={addedCount > 0 ? 'Click to add another line of this product' : 'Add to Quotation'}
                    >
                      {addedCount > 0 ? '+ Line' : 'Add'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
