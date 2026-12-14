'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Package,
  ArrowLeft,
  Save,
  CheckCircle2,
  FilePlus2,
  Layers,
  Sparkles,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { api } from '@/lib/apiClient';

// Common flexible packaging laminate structures as quick-fill suggestions
const PACKAGING_STRUCTURE_PRESETS = [
  '12 PET + 50 NLD',
  '12 PET + 50 White LD',
  '12 PET + 12 Met PET + 70 Poly',
  '12 PET + 12 Met PET + 40 Poly',
  '12 Matt PET + 12 Met PET + 45 Poly',
  '15 BOPA + 120 Co-Ex PE',
  '12 PET + 9 Foil + 50 Poly',
  '20 BOPP + 20 Met BOPP',
];

function NewProductForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get('returnTo');

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    structure: '',
    unit: 'KG',
    defaultRate: '',
    gstRate: '18',
    isActive: true,
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const validate = () => {
    const errs: { [key: string]: string } = {};
    if (!formData.name.trim()) {
      errs.name = 'Product name is required';
    }
    if (!formData.structure.trim()) {
      errs.structure = 'Packaging structure is required (e.g. 12 PET + 50 NLD)';
    }
    if (!formData.defaultRate || isNaN(Number(formData.defaultRate)) || Number(formData.defaultRate) < 0) {
      errs.defaultRate = 'Please enter a valid positive selling rate';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (action: 'catalog' | 'quotation') => {
    if (!validate()) return;
    setSubmitting(true);

    try {
    const created = await api.products.create({
      name: formData.name.trim(),
      code: formData.code.trim() || `RMG${Math.floor(100 + Math.random() * 900)}`,
      description: formData.description.trim(),
      structure: formData.structure.trim(),
      unit: formData.unit.trim().toUpperCase(),
      defaultRate: Number(formData.defaultRate) || 0,
      gstRate: Number(formData.gstRate) || 0,
      isActive: formData.isActive,
    });

    if (action === 'quotation' || returnTo?.includes('/quotations')) {
      router.push(`/quotations/new?preselect=${created.id}`);
    } else {
      router.push('/products');
    }
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Unable to save product.';
      if (message.toLowerCase().includes('product code/sku already exists')) {
        setErrors((current) => ({ ...current, code: message }));
      } else {
        setApiError(message);
      }
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
    {apiError && <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{apiError}</div>}
      {/* Return back link */}
      <div>
        <Link
          href={returnTo || '/products'}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{returnTo ? 'Back to Quotation Creation' : 'Back to Product Catalog'}</span>
        </Link>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        {/* Form Header Banner */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Add New Packaging Product
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Register specifications into the centralized RMG product master catalogue.
                </p>
              </div>
            </div>
            {returnTo && (
              <span className="text-[11px] font-medium px-2 py-1 bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 rounded border border-amber-200 dark:border-amber-900">
                Opened from Quotation Form
              </span>
            )}
          </div>
        </div>

        {/* Form Body */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit('catalog');
          }}
          className="p-6 space-y-6"
        >
          {/* Section: Basic Details */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              1. Product Identification
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Product Name */}
              <div className="sm:col-span-2 space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Product Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Samba Rawa 500g or Millet Flour 500g"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    if (errors.name) setErrors({ ...errors, name: '' });
                  }}
                  className={`w-full px-3 py-2 text-xs rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 ${
                    errors.name ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
                  }`}
                />
                {errors.name && <p className="text-[11px] text-rose-500">{errors.name}</p>}
              </div>

              {/* Product Code */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Product Code / SKU
                </label>
                <input
                  type="text"
                  placeholder="e.g. RMG001"
                  value={formData.code}
                  onChange={(e) => {
                    setFormData({ ...formData, code: e.target.value });
                    if (errors.code) setErrors({ ...errors, code: '' });
                  }}
                  className={`w-full px-3 py-2 text-xs font-mono rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 ${
                    errors.code ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
                  }`}
                />
                {errors.code
                  ? <p role="alert" className="text-[11px] text-rose-500">{errors.code}</p>
                  : <p className="text-[11px] text-slate-400">Unique internal material code.</p>}
              </div>

              {/* Status */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Catalogue Status
                </label>
                <div className="flex items-center gap-3 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-xs">
                    <input
                      type="radio"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={() => setFormData({ ...formData, isActive: true })}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-slate-800 dark:text-slate-200 font-medium">Active (Available for Quotations)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs">
                    <input
                      type="radio"
                      name="isActive"
                      checked={!formData.isActive}
                      onChange={() => setFormData({ ...formData, isActive: false })}
                      className="text-slate-600 focus:ring-slate-500"
                    />
                    <span className="text-slate-600 dark:text-slate-400">Inactive</span>
                  </label>
                </div>
              </div>

              {/* Description */}
              <div className="sm:col-span-2 space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Technical Specifications & Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Premium 2-ply laminated pouch film with high moisture barrier and glossy surface printing..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>
          </div>

          {/* Section: Technical Structure & Unit */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              2. Technical Structure & Metrics
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Packaging Structure */}
              <div className="sm:col-span-2 space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Packaging Structure <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 12 PET + 50 NLD or 12 PET + 50 White LD"
                  value={formData.structure}
                  onChange={(e) => {
                    setFormData({ ...formData, structure: e.target.value });
                    if (errors.structure) setErrors({ ...errors, structure: '' });
                  }}
                  className={`w-full px-3 py-2 text-xs font-mono rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 ${
                    errors.structure ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
                  }`}
                />
                {errors.structure && <p className="text-[11px] text-rose-500">{errors.structure}</p>}

                {/* Structure Quick-Select Chips */}
                <div className="pt-1.5">
                  <span className="text-[11px] text-slate-400 block mb-1">Standard Industry Structure Presets:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {PACKAGING_STRUCTURE_PRESETS.map((preset) => (
                      <button
                        type="button"
                        key={preset}
                        onClick={() => {
                          setFormData({ ...formData, structure: preset });
                          if (errors.structure) setErrors({ ...errors, structure: '' });
                        }}
                        className="px-2 py-0.5 rounded text-[11px] font-mono bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Unit */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Billing Unit <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="KG">KG (Kilograms)</option>
                  <option value="Nos">Nos (Pieces / Units)</option>
                  <option value="Meter">Meter (Linear Meters)</option>
                  <option value="Rolls">Rolls</option>
                  <option value="Pouches">Pouches</option>
                </select>
                <p className="text-[11px] text-slate-400">RMG standard unit for flexible films is KG.</p>
              </div>

              {/* Default Selling Rate */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Default Selling Rate (₹ / {formData.unit}) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-xs">
                    ₹
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    placeholder="e.g. 221.00"
                    value={formData.defaultRate}
                    onChange={(e) => {
                      setFormData({ ...formData, defaultRate: e.target.value });
                      if (errors.defaultRate) setErrors({ ...errors, defaultRate: '' });
                    }}
                    className={`w-full pl-7 pr-3 py-2 text-xs font-mono tabular-nums rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 ${
                      errors.defaultRate ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
                    }`}
                  />
                </div>
                {errors.defaultRate && <p className="text-[11px] text-rose-500">{errors.defaultRate}</p>}
              </div>

              {/* GST Rate */}
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Applicable GST Slab
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { rate: 18, label: '18% GST (Standard)' },
                    { rate: 12, label: '12% GST' },
                    { rate: 5, label: '5% GST' },
                    { rate: 0, label: '0% (Exempt)' },
                    { rate: 28, label: '28% GST' },
                  ].map((slab) => (
                    <button
                      type="button"
                      key={slab.rate}
                      onClick={() => setFormData({ ...formData, gstRate: slab.rate.toString() })}
                      className={`px-3 py-2 text-xs font-medium rounded-lg border text-center transition-colors ${
                        formData.gstRate === slab.rate.toString()
                          ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 font-bold'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {slab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
            <Link
              href={returnTo || '/products'}
              className="w-full sm:w-auto px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-center transition-colors"
            >
              Cancel
            </Link>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSubmit('quotation')}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                <span>Save & Add to Quotation</span>
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Product</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function NewProductPage() {
  return (
    <AppShell
      title="Add New Product"
      subtitle="Define laminate structures, base selling rates, and default tax configurations."
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Products', href: '/products' },
        { label: 'New Product' },
      ]}
    >
      <Suspense fallback={<div className="p-8 text-xs text-slate-500">Loading form...</div>}>
        <NewProductForm />
      </Suspense>
    </AppShell>
  );
}
