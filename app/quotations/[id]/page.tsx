'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  FileText,
  Printer,
  Edit2,
  Trash2,
  Copy,
  ArrowLeft,
  Building,
  CheckCircle2,
  Clock,
  Eye,
  FileSpreadsheet,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import QuotationLetterheadView from '@/components/QuotationLetterheadView';
import { Quotation } from '@/lib/types';
import { api } from '@/lib/apiClient';
import { calculateQuotationSummary, formatINR } from '@/lib/calculations';

function QuotationDetailContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = params?.id as string;
  const initialPreview = searchParams.get('preview') === 'true';

  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'preview' | 'overview'>(
    initialPreview ? 'preview' : 'overview'
  );
  const [previewReady, setPreviewReady] = useState(false);
  const [printPending, setPrintPending] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [permissions, setPermissions] = useState<Record<string, boolean>>({});

  const canEdit = !!permissions['quotations:update'];
  const canCreate = !!permissions['quotations:create'];
  const canDelete = !!permissions['quotations:delete'];
  const canExport = !!permissions['quotations:export'];

  useEffect(() => {
    if (activeTab !== 'preview') setPreviewReady(false);
  }, [activeTab]);

  useEffect(() => {
    if (!printPending || !previewReady) return;
    window.requestAnimationFrame(() => {
      setPrintPending(false);
      window.print();
    });
  }, [printPending, previewReady]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    Promise.all([api.quotations.get(id), api.auth.me()]).then(([found, me]) => {
      if (!active) return;
      setQuotation(found);
      setPermissions(me.permissions);
    })
      .catch((e) => { if (active) setError(e instanceof Error ? e.message : 'Unable to load quotation.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handlePrint = () => {
    if (activeTab !== 'preview') {
      setPrintPending(true);
      setActiveTab('preview');
    } else if (previewReady) {
      window.print();
    } else {
      setPrintPending(true);
    }
  };

  const handleStatusChange = async (newStatus: Quotation['status']) => {
    if (!quotation) return;
    try {
      const updated = await api.quotations.update(quotation.id, { status: newStatus });
      setQuotation(updated);
      showToast(`Status updated to ${newStatus}`);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to update quotation status.'); }
  };

  const handleDelete = async () => {
    if (!quotation) return;
    if (window.confirm(`Delete quotation "${quotation.quotationNumber}"?`)) {
      try {
        await api.quotations.delete(quotation.id);
        router.push('/quotations');
      } catch (e) { setError(e instanceof Error ? e.message : 'Unable to delete quotation.'); }
    }
  };

  const handleDuplicate = async () => {
    if (!quotation) return;
    try {
      const quotations = await api.quotations.list();
      const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, ...quotationData } = quotation;
      const now = new Date();
      const number = `RMG/QT/${now.getFullYear().toString().slice(-2)}${String(now.getMonth() + 1).padStart(2, '0')}/${String(quotations.length + 1).padStart(2, '0')}`;
      const duplicated = await api.quotations.create({ ...quotationData, quotationNumber: `${number}-COPY`, date: now.toISOString().split('T')[0], status: 'Draft' });
      router.push(`/quotations/${duplicated.id}`);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to duplicate quotation.'); }
  };

  if (!quotation) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">{loading ? 'Loading Quotation' : 'Quotation Not Found'}</h2>
        <p role={error ? 'alert' : undefined} className="text-xs text-slate-500">{error || (loading ? 'Loading quotation details...' : 'The requested quotation record does not exist.')}</p>
        <Link
          href="/quotations"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Quotations</span>
        </Link>
      </div>
    );
  }

  const summary = calculateQuotationSummary(
    quotation.items,
    quotation.gstMode,
    quotation.overallDiscountType,
    quotation.overallDiscountValue,
    quotation.autoRoundOff,
    quotation.manualRoundOff
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {error && <div role="alert" className="no-print rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}
      {/* Toast */}
      {toastMsg && (
        <div className="no-print p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 dark:bg-blue-950/80 dark:border-blue-900 dark:text-blue-200 text-xs flex items-center justify-between">
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg(null)} className="text-blue-500 hover:text-blue-700">
            &times;
          </button>
        </div>
      )}

      {/* Top Header & View Controls (No-print) */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <Link
            href="/quotations"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Quotations</span>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold font-mono text-slate-900 dark:text-white">
              {quotation.quotationNumber}
            </h1>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                quotation.status === 'Approved'
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : quotation.status === 'Sent'
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {quotation.status}
            </span>
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            Customer: <strong className="text-slate-800 dark:text-slate-200">{quotation.customerName}</strong> · Date: {quotation.date}
          </div>
        </div>

        {/* View mode tabs & actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                activeTab === 'overview'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Commercial Data</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                activeTab === 'preview'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Letterhead PDF</span>
            </button>
          </div>

          {canExport && <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
            title="Print Quotation or Save as PDF"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / PDF</span>
          </button>}

          {canEdit && <Link
            href={`/quotations/${quotation.id}/edit`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit</span>
          </Link>}

          {canCreate && <button
            type="button"
            onClick={handleDuplicate}
            className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 transition-colors"
            title="Duplicate Quotation"
          >
            <Copy className="w-4 h-4" />
          </button>}

          {canDelete && <button
            type="button"
            onClick={handleDelete}
            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 transition-colors"
            title="Delete Quotation"
          >
            <Trash2 className="w-4 h-4" />
          </button>}
        </div>
      </div>

      {/* Tab 1: Commercial Overview View */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Customer & Quotation Meta Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Customer Details</span>
              <div className="font-bold text-sm text-slate-900 dark:text-white">{quotation.customerName}</div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Attn: {quotation.contactPerson || 'N/A'} ({quotation.designation || 'Purchase'})</div>
              {quotation.customerGstin && (
                <div className="text-[11px] font-mono text-slate-500">GSTIN: {quotation.customerGstin}</div>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Commercial Terms</span>
              <div className="text-xs text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-900 dark:text-white">GST Mode: </span>
                {quotation.gstMode === 'IGST' ? 'IGST (Interstate)' : quotation.gstMode === 'CGST_SGST' ? 'CGST + SGST (Intrastate)' : 'No GST'}
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-900 dark:text-white">Payment: </span>
                {quotation.terms.paymentTerms || '30 Days'}
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-900 dark:text-white">Cylinder Cost: </span>
                {quotation.terms.cylinderCost || 'By RMG'}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1 text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Final Payable</span>
              <div className="font-mono text-xl font-black text-blue-600 dark:text-blue-400 tabular-nums">
                {formatINR(summary.finalPayableAmount)}
              </div>
              <div className="text-[11px] text-slate-500">
                Gross: {formatINR(summary.grossSubtotal)} · GST: {formatINR(summary.totalGst)}
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Quotation Line Items ({quotation.items.length})
              </h3>
              <button
                onClick={() => setActiveTab('preview')}
                className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline"
              >
                View Official Letterhead Preview →
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 font-semibold uppercase">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-center">S.No.</th>
                    <th scope="col" className="px-4 py-3">Product</th>
                    <th scope="col" className="px-4 py-3">Structure</th>
                    <th scope="col" className="px-4 py-3 text-right">Quantity</th>
                    <th scope="col" className="px-4 py-3 text-right">Rate</th>
                    <th scope="col" className="px-4 py-3 text-right">Discount</th>
                    <th scope="col" className="px-4 py-3 text-right">Taxable Amount</th>
                    <th scope="col" className="px-4 py-3 text-center">GST</th>
                    <th scope="col" className="px-4 py-3 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {quotation.items.map((item, index) => {
                    const calc = summary.itemsCalculated[index];
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="px-4 py-3 text-center font-mono text-slate-400">{index + 1}</td>
                        <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                          {item.productName}
                          {item.productCode && (
                            <span className="block text-[10px] font-mono text-slate-500 font-normal">
                              {item.productCode}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-300">{item.structure}</td>
                        <td className="px-4 py-3 text-right font-mono font-semibold">
                          {item.quantity.toLocaleString('en-IN')} {item.unit}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold">
                          {formatINR(item.rate)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-emerald-600">
                          {calc && calc.itemDiscountAmount > 0 ? `- ${formatINR(calc.itemDiscountAmount)}` : '—'}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                          {formatINR(calc?.netTaxableAmount ?? item.quantity * item.rate)}
                        </td>
                        <td className="px-4 py-3 text-center font-mono">
                          {item.gstRate}%
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                          {formatINR(calc?.lineTotal ?? item.quantity * item.rate)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Letterhead & Print Preview View */}
      {activeTab === 'preview' && (
        <QuotationLetterheadView
          quotation={quotation}
          onEdit={canEdit ? () => router.push(`/quotations/${quotation.id}/edit`) : undefined}
          onReady={() => setPreviewReady(true)}
        />
      )}
    </div>
  );
}

export default function QuotationDetailPage() {
  return (
    <AppShell
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Quotations', href: '/quotations' },
        { label: 'Details' },
      ]}
    >
      <Suspense fallback={<div className="p-8 text-xs text-slate-500">Loading quotation details...</div>}>
        <QuotationDetailContent />
      </Suspense>
    </AppShell>
  );
}
