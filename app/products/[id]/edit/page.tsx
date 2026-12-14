'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Package,
  ArrowLeft,
  Save,
  CheckCircle2,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { Product } from '@/lib/types';
import { api } from '@/lib/apiClient';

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

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [product, setProduct] = useState<Product | null>(null);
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
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    api.products.get(id).then((found) => {
      if (!active) return;
      setProduct(found);
      setFormData({
        name: found.name,
        code: found.code || '',
        description: found.description || '',
        structure: found.structure,
        unit: found.unit,
        defaultRate: found.defaultRate.toString(),
        gstRate: found.gstRate.toString(),
        isActive: found.isActive,
      });
    }).catch((e) => { if (active) setError(e instanceof Error ? e.message : 'Unable to load product.'); });
    return () => { active = false; };
  }, [id]);

  const validate = () => {
    const errs: { [key: string]: string } = {};
    if (!formData.name.trim()) errs.name = 'Product name is required';
    if (!formData.structure.trim()) errs.structure = 'Packaging structure is required';
    if (!formData.defaultRate || isNaN(Number(formData.defaultRate)) || Number(formData.defaultRate) < 0) {
      errs.defaultRate = 'Please enter a valid positive selling rate';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !product) return;
    setSubmitting(true);

    try {
    await api.products.update(product.id, {
      name: formData.name.trim(),
      code: formData.code.trim(),
      description: formData.description.trim(),
      structure: formData.structure.trim(),
      unit: formData.unit.trim().toUpperCase(),
      defaultRate: Number(formData.defaultRate) || 0,
      gstRate: Number(formData.gstRate) || 0,
      isActive: formData.isActive,
    });

    router.push(`/products/${product.id}`);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Unable to update product.';
      if (message.toLowerCase().includes('product code/sku already exists')) {
        setErrors((current) => ({ ...current, code: message }));
      } else {
        setError(message);
      }
      setSubmitting(false);
    }
  };

  if (!product) {
    return (
      <AppShell breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Products', href: '/products' }, { label: 'Edit' }]}>
        <div className="max-w-xl mx-auto py-16 text-center text-xs text-slate-500">
          {error || 'Loading product details...'}
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={`Edit: ${product.name}`}
      subtitle="Modify product catalog parameters, default selling rates, and tax specifications."
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Products', href: '/products' },
        { label: product.name, href: `/products/${product.id}` },
        { label: 'Edit' },
      ]}
    >
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <Link
            href={`/products/${product.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Product Details</span>
          </Link>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Edit Product Specifications
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Note: Updating this product does not alter rates in already created quotations.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                1. Product Identification
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Product Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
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

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Product Code
                  </label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => {
                      setFormData({ ...formData, code: e.target.value });
                      if (errors.code) setErrors({ ...errors, code: '' });
                    }}
                    className={`w-full px-3 py-2 text-xs font-mono rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 ${
                      errors.code ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
                    }`}
                  />
                  {errors.code && <p role="alert" className="text-[11px] text-rose-500">{errors.code}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Status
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
                      <span className="text-slate-800 dark:text-slate-200 font-medium">Active</span>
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

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Description & Specifications
                  </label>
                  <textarea
                    rows={2}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                2. Structure, Unit & Rates
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Packaging Structure <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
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

                  <div className="pt-1.5 flex flex-wrap gap-1.5">
                    {PACKAGING_STRUCTURE_PRESETS.map((preset) => (
                      <button
                        type="button"
                        key={preset}
                        onClick={() => setFormData({ ...formData, structure: preset })}
                        className="px-2 py-0.5 rounded text-[11px] font-mono bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Unit
                  </label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="KG">KG (Kilograms)</option>
                    <option value="Nos">Nos (Pieces)</option>
                    <option value="Meter">Meter</option>
                    <option value="Rolls">Rolls</option>
                    <option value="Pouches">Pouches</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Default Rate (₹ / {formData.unit}) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formData.defaultRate}
                    onChange={(e) => {
                      setFormData({ ...formData, defaultRate: e.target.value });
                      if (errors.defaultRate) setErrors({ ...errors, defaultRate: '' });
                    }}
                    className={`w-full px-3 py-2 text-xs font-mono tabular-nums rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 ${
                      errors.defaultRate ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700'
                    }`}
                  />
                  {errors.defaultRate && <p className="text-[11px] text-rose-500">{errors.defaultRate}</p>}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    GST Slab Rate
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {[18, 12, 5, 0, 28].map((rate) => (
                      <button
                        type="button"
                        key={rate}
                        onClick={() => setFormData({ ...formData, gstRate: rate.toString() })}
                        className={`px-3 py-2 text-xs font-medium rounded-lg border text-center transition-colors ${
                          formData.gstRate === rate.toString()
                            ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 font-bold'
                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {rate}% GST
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <Link
                href={`/products/${product.id}`}
                className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
