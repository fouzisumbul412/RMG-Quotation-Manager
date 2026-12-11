'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Package,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
  ArrowUpDown,
  FilePlus2,
  AlertCircle,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { Product } from '@/lib/types';
import { api } from '@/lib/apiClient';
import { formatINR } from '@/lib/calculations';

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [permissions, setPermissions] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [gstFilter, setGstFilter] = useState<string>('ALL');
  const [unitFilter, setUnitFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'name' | 'code' | 'rate' | 'date'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const canCreate = !!permissions['products:create'];
  const canEdit = !!permissions['products:update'];
  const canDelete = !!permissions['products:delete'];

  const loadData = async () => {
    try { setProducts(await api.products.list()); setError(null); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to load products.'); }
    finally { setLoading(false); }
  };
  useEffect(() => {
    void Promise.all([loadData(), api.auth.me().then(({ permissions: p }) => setPermissions(p))])
      .catch((e) => setError(e instanceof Error ? e.message : 'Unable to load permissions.'));
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleToggleStatus = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canEdit) {
      alert('Your role does not have permission to modify product status.');
      return;
    }
    try {
      const current = products.find((p) => p.id === id);
      if (!current) return;
      const updated = await api.products.update(id, { isActive: !current.isActive });
      await loadData();
      showToast(`Product "${updated.name}" is now ${updated.isActive ? 'Active' : 'Inactive'}.`);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to update product status.'); }
  };

  const handleDelete = async (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canDelete) {
      alert('Your role does not have permission to delete products.');
      return;
    }
    if (window.confirm(`Are you sure you want to delete product "${name}"? This action cannot be undone.`)) {
      try {
        await api.products.delete(id);
        await loadData();
        showToast(`Product "${name}" deleted.`);
      } catch (e) { setError(e instanceof Error ? e.message : 'Unable to delete product.'); }
    }
  };

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Search term matching name, code, structure
        const term = searchTerm.toLowerCase();
        const matchesSearch =
          !term ||
          p.name.toLowerCase().includes(term) ||
          p.code.toLowerCase().includes(term) ||
          p.structure.toLowerCase().includes(term) ||
          (p.description && p.description.toLowerCase().includes(term));

        // Status filter
        const matchesStatus =
          statusFilter === 'ALL' ||
          (statusFilter === 'ACTIVE' && p.isActive) ||
          (statusFilter === 'INACTIVE' && !p.isActive);

        // GST filter
        const matchesGst =
          gstFilter === 'ALL' || p.gstRate.toString() === gstFilter;

        // Unit filter
        const matchesUnit =
          unitFilter === 'ALL' || p.unit.toUpperCase() === unitFilter.toUpperCase();

        return matchesSearch && matchesStatus && matchesGst && matchesUnit;
      })
      .sort((a, b) => {
        let comp = 0;
        if (sortBy === 'name') comp = a.name.localeCompare(b.name);
        else if (sortBy === 'code') comp = a.code.localeCompare(b.code);
        else if (sortBy === 'rate') comp = a.defaultRate - b.defaultRate;
        else if (sortBy === 'date') comp = new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        return sortOrder === 'asc' ? comp : -comp;
      });
  }, [products, searchTerm, statusFilter, gstFilter, unitFilter, sortBy, sortOrder]);

  const uniqueUnits = useMemo(() => {
    return Array.from(new Set(products.map((p) => p.unit))).filter(Boolean);
  }, [products]);

  return (
    <AppShell
      title="Product Catalog"
      subtitle="Manage laminate packaging products, technical structures, units, default rates, and GST slabs."
      breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Products' }]}
      actions={
        canCreate ? (
          <Link
            href="/products/new"
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
          >
            {error && <div role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}
            {loading && <div className="mb-4 text-xs text-slate-500">Loading products...</div>}
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </Link>
        ) : (
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
            title="Read-only mode active: Product creation locked"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product (Locked)</span>
          </div>
        )
      }
    >
      {/* Toast Alert */}
      {toastMsg && (
        <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 dark:bg-blue-950/80 dark:border-blue-900 dark:text-blue-200 text-xs flex items-center justify-between">
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg(null)} className="text-blue-500 hover:text-blue-700">
            &times;
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 mb-6 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Input */}
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by product name, code, structure..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">Status: All</option>
              <option value="ACTIVE">Active Only</option>
              <option value="INACTIVE">Inactive Only</option>
            </select>
          </div>

          {/* GST Slabs Filter */}
          <div>
            <select
              value={gstFilter}
              onChange={(e) => setGstFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">GST Rate: All</option>
              <option value="18">18% GST (Standard)</option>
              <option value="12">12% GST</option>
              <option value="5">5% GST</option>
              <option value="0">0% GST (Exempt)</option>
              <option value="28">28% GST</option>
            </select>
          </div>
        </div>

        {/* Filter Badges and Counts */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span>
              Showing <strong className="text-slate-800 dark:text-slate-200 font-semibold">{filteredProducts.length}</strong> of{' '}
              {products.length} products
            </span>
            {(searchTerm || statusFilter !== 'ALL' || gstFilter !== 'ALL' || unitFilter !== 'ALL') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('ALL');
                  setGstFilter('ALL');
                  setUnitFilter('ALL');
                }}
                className="text-blue-600 dark:text-blue-400 hover:underline text-xs"
              >
                Clear Filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400">Sort by:</span>
            <button
              onClick={() => {
                if (sortBy === 'name') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                else { setSortBy('name'); setSortOrder('asc'); }
              }}
              className={`px-2 py-1 rounded text-xs font-medium transition-colors ${sortBy === 'name' ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-900'}`}
            >
              Name {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
            </button>
            <button
              onClick={() => {
                if (sortBy === 'rate') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                else { setSortBy('rate'); setSortOrder('asc'); }
              }}
              className={`px-2 py-1 rounded text-xs font-medium transition-colors ${sortBy === 'rate' ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-900'}`}
            >
              Rate {sortBy === 'rate' && (sortOrder === 'asc' ? '↑' : '↓')}
            </button>
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
              <tr>
                <th scope="col" className="px-4 py-3">Product Name</th>
                <th scope="col" className="px-4 py-3">Product Code</th>
                <th scope="col" className="px-4 py-3">Structure</th>
                <th scope="col" className="px-4 py-3">Unit</th>
                <th scope="col" className="px-4 py-3 text-right">Default Rate</th>
                <th scope="col" className="px-4 py-3 text-center">GST Rate</th>
                <th scope="col" className="px-4 py-3 text-center">Status</th>
                <th scope="col" className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-slate-700 dark:text-slate-300">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center">
                    <div className="max-w-xs mx-auto text-center space-y-2">
                      <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
                        <Package className="w-5 h-5" />
                      </div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        No Products Found
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {searchTerm || statusFilter !== 'ALL' || gstFilter !== 'ALL'
                          ? 'Try adjusting your search query or clear active filters.'
                          : 'Get started by creating your first flexible packaging product in the catalog.'}
                      </p>
                      <div className="pt-2">
                        <Link
                          href="/products/new"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add First Product</span>
                        </Link>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    onClick={() => router.push(`/products/${product.id}`)}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group"
                  >
                    {/* Product Name */}
                    <td className="px-4 py-3.5 font-medium text-slate-900 dark:text-white">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{product.name}</span>
                        {!product.isActive && (
                          <span className="text-[10px] text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-1.5 py-0.5 rounded">
                            Inactive
                          </span>
                        )}
                      </div>
                      {product.description && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-xs">
                          {product.description}
                        </div>
                      )}
                    </td>

                    {/* Product Code */}
                    <td className="px-4 py-3.5 font-mono text-slate-600 dark:text-slate-400">
                      <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[11px] font-semibold">
                        {product.code || '—'}
                      </span>
                    </td>

                    {/* Structure */}
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                      {product.structure}
                    </td>

                    {/* Unit */}
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-400">
                      {product.unit}
                    </td>

                    {/* Default Rate */}
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                      {formatINR(product.defaultRate)}
                      <span className="text-[10px] text-slate-400 font-normal"> / {product.unit}</span>
                    </td>

                    {/* GST Rate */}
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {product.gstRate}%
                      </span>
                    </td>

                    {/* Status (Clickable Toggle if canEdit) */}
                    <td className="px-4 py-3.5 text-center">
                      {canEdit ? (
                        <button
                          type="button"
                          onClick={(e) => handleToggleStatus(product.id, e)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors ${
                            product.isActive
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 hover:bg-slate-200'
                          }`}
                          title="Click to toggle active status"
                        >
                          {product.isActive ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Active</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 text-slate-400" />
                              <span>Inactive</span>
                            </>
                          )}
                        </button>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                            product.isActive
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {product.isActive ? 'Active' : 'Inactive'}
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                        <Link
                          href={`/quotations/new?preselect=${product.id}`}
                          className="p-1.5 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="Add to New Quotation"
                        >
                          <FilePlus2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                        </Link>
                        <Link
                          href={`/products/${product.id}`}
                          className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                        {canEdit && (
                          <Link
                            href={`/products/${product.id}/edit`}
                            className="p-1.5 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="Edit Product"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={(e) => handleDelete(product.id, product.name, e)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
