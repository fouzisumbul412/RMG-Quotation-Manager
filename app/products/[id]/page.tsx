'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Package,
  ArrowLeft,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  FilePlus2,
  FileText,
  Calendar,
  Layers,
  Tag,
  Percent,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { Product, Quotation } from '@/lib/types';
import { api } from '@/lib/apiClient';
import { formatINR } from '@/lib/calculations';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [associatedQuotations, setAssociatedQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [permissions, setPermissions] = useState<Record<string, boolean>>({});

  const canEdit = !!permissions['products:update'];
  const canDelete = !!permissions['products:delete'];
  const canCreateQuotation = !!permissions['quotations:create'];

  useEffect(() => {
    if (!id) return;
    let active = true;
    Promise.all([api.products.get(id), api.auth.me()]).then(async ([found, me]) => {
      if (!active) return;
      setProduct(found);
      setPermissions(me.permissions);
      if (me.permissions['quotations:read']) {
        const allQuotations = await api.quotations.list();
        if (!active) return;
        setAssociatedQuotations(allQuotations.filter((q) =>
          q.items.some((item) => item.productId === id || item.productName === found.name)
        ));
      }
    }).catch((e) => { if (active) setError(e instanceof Error ? e.message : 'Unable to load product.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleToggleStatus = async () => {
    if (!product) return;
    try {
      const updated = await api.products.update(product.id, { isActive: !product.isActive });
      setProduct(updated);
      showToast(`Product "${updated.name}" is now ${updated.isActive ? 'Active' : 'Inactive'}.`);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to update product.'); }
  };

  const handleDelete = async () => {
    if (!product) return;
    if (window.confirm(`Are you sure you want to delete product "${product.name}"?`)) {
      try {
        await api.products.delete(product.id);
        router.push('/products');
      } catch (e) { setError(e instanceof Error ? e.message : 'Unable to delete product.'); }
    }
  };

  if (!product) {
    return (
      <AppShell breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Products', href: '/products' }, { label: 'Details' }]}>
        <div className="max-w-xl mx-auto py-16 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
            <Package className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">{loading ? 'Loading Product' : 'Product Not Found'}</h2>
          <p role={error ? 'alert' : undefined} className="text-xs text-slate-500">{error || (loading ? 'Loading product details...' : 'The requested product could not be located in the catalog.')}</p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Catalog</span>
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={product.name}
      subtitle={`Product Code: ${product.code || 'N/A'} · Technical Structure: ${product.structure}`}
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Products', href: '/products' },
        { label: product.name },
      ]}
      actions={
        <div className="flex items-center gap-2">
          {canCreateQuotation && <Link
            href={`/quotations/new?preselect=${product.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            <span>Create Quotation</span>
          </Link>}
          {canEdit && <Link
            href={`/products/${product.id}/edit`}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit</span>
          </Link>}
          {canDelete && <button
            onClick={handleDelete}
            className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-transparent transition-colors"
            title="Delete Product"
          >
            <Trash2 className="w-4 h-4" />
          </button>}
        </div>
      }
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Toast */}
        {toastMsg && (
          <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 dark:bg-blue-950/80 dark:border-blue-900 dark:text-blue-200 text-xs flex items-center justify-between">
            <span>{toastMsg}</span>
            <button onClick={() => setToastMsg(null)} className="text-blue-500 hover:text-blue-700">
              &times;
            </button>
          </div>
        )}

        {/* Back Link */}
        <div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Products</span>
          </Link>
        </div>

        {/* Primary Spec Card */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{product.name}</h2>
                {canEdit ? <button
                  onClick={handleToggleStatus}
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors ${
                    product.isActive
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                  title="Click to toggle status"
                >
                  {product.isActive ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Active</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5 text-slate-400" />
                      <span>Inactive</span>
                    </>
                  )}
                </button> : <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  product.isActive
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}>{product.isActive ? 'Active' : 'Inactive'}</span>}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {product.description || 'No additional technical description provided.'}
              </p>
            </div>

            {/* Price Badge */}
            <div className="bg-slate-50 dark:bg-slate-800/80 p-3 rounded-lg border border-slate-200/60 dark:border-slate-700 text-right sm:min-w-40">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Default Rate</div>
              <div className="text-xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                {formatINR(product.defaultRate)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">per {product.unit}</div>
            </div>
          </div>

          {/* Specifications Grid */}
          <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs">
            <div>
              <div className="text-slate-400 font-medium mb-1">Product Code</div>
              <div className="font-mono font-semibold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded inline-block">
                {product.code || 'None'}
              </div>
            </div>

            <div>
              <div className="text-slate-400 font-medium mb-1">Structure</div>
              <div className="font-mono font-semibold text-slate-900 dark:text-white">
                {product.structure}
              </div>
            </div>

            <div>
              <div className="text-slate-400 font-medium mb-1">Standard Unit</div>
              <div className="font-semibold text-slate-900 dark:text-white">
                {product.unit}
              </div>
            </div>

            <div>
              <div className="text-slate-400 font-medium mb-1">GST Tax Rate</div>
              <div className="font-semibold text-slate-900 dark:text-white">
                {product.gstRate}% GST
              </div>
            </div>

            <div>
              <div className="text-slate-400 font-medium mb-1">Created Date</div>
              <div className="text-slate-700 dark:text-slate-300">
                {new Date(product.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
              </div>
            </div>

            <div>
              <div className="text-slate-400 font-medium mb-1">Last Modified</div>
              <div className="text-slate-700 dark:text-slate-300">
                {new Date(product.updatedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
              </div>
            </div>
          </div>
        </div>

        {/* Associated Quotations Section */}
        {permissions['quotations:read'] && <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Quotation History Featuring This Product
              </h3>
              <p className="text-xs text-slate-500">
                Recent quotations that include {product.name}.
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
              {associatedQuotations.length} Quotation{associatedQuotations.length === 1 ? '' : 's'}
            </span>
          </div>

          {associatedQuotations.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400 border border-dashed rounded-lg border-slate-200 dark:border-slate-800">
              No quotations currently reference this product.{canCreateQuotation ? ' Create a quotation to include it in a new proposal.' : ''}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden text-xs">
              {associatedQuotations.map((q) => {
                const matchedItem = q.items.find(
                  (i) => i.productId === product.id || i.productName === product.name
                );
                return (
                  <div
                    key={q.id}
                    className="p-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div>
                      <Link
                        href={`/quotations/${q.id}`}
                        className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {q.quotationNumber}
                      </Link>
                      <div className="text-slate-600 dark:text-slate-400 text-[11px] mt-0.5">
                        Customer: <span className="font-medium text-slate-900 dark:text-white">{q.customerName}</span> · {q.date}
                      </div>
                    </div>
                    <div className="text-right">
                      {matchedItem && (
                        <div className="font-mono text-slate-900 dark:text-white font-semibold">
                          {matchedItem.quantity} {matchedItem.unit} @ {formatINR(matchedItem.rate)}
                        </div>
                      )}
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider">{q.status}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>}
      </div>
    </AppShell>
  );
}
