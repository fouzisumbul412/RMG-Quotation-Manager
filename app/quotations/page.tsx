'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FileText,
  Plus,
  Search,
  Eye,
  Edit2,
  Trash2,
  Copy,
  Printer,
  Calendar,
  Building,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { Quotation } from '@/lib/types';
import { api } from '@/lib/apiClient';
import { calculateQuotationSummary, formatINR } from '@/lib/calculations';

export default function QuotationsPage() {
  const router = useRouter();
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [permissions, setPermissions] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Draft' | 'Sent' | 'Approved'>('ALL');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const canCreate = !!permissions['quotations:create'];
  const canEdit = !!permissions['quotations:update'];
  const canDelete = !!permissions['quotations:delete'];

  const loadData = async () => {
    try { setQuotations(await api.quotations.list()); setError(null); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to load quotations.'); }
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

  const handleDelete = async (id: string, num: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canDelete) {
      alert('Your role does not have permission to delete quotations.');
      return;
    }
    if (window.confirm(`Delete quotation "${num}"? This action cannot be undone.`)) {
      try {
        await api.quotations.delete(id);
        await loadData();
        showToast(`Quotation "${num}" deleted.`);
      } catch (e) { setError(e instanceof Error ? e.message : 'Unable to delete quotation.'); }
    }
  };

  const handleDuplicate = async (q: Quotation, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canCreate) {
      alert('Your role does not have permission to create or duplicate quotations.');
      return;
    }
    try {
      const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, ...quotationData } = q;
      const today = new Date();
      const yearMonth = `${today.getFullYear().toString().slice(-2)}${String(today.getMonth() + 1).padStart(2, '0')}`;
      const newNumber = `RMG/QT/${yearMonth}/${String(quotations.length + 1).padStart(2, '0')}`;
      const duplicated = await api.quotations.create({ ...quotationData, quotationNumber: `${newNumber}-COPY`,
        date: today.toISOString().split('T')[0], status: 'Draft' });
      await loadData();
      showToast(`Quotation duplicated as ${duplicated.quotationNumber}`);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to duplicate quotation.'); }
  };

  const filteredQuotations = useMemo(() => {
    return quotations.filter((q) => {
      const term = searchTerm.toLowerCase();
      const matchesSearch =
        !term ||
        q.quotationNumber.toLowerCase().includes(term) ||
        q.customerName.toLowerCase().includes(term) ||
        (q.contactPerson && q.contactPerson.toLowerCase().includes(term)) ||
        q.items.some((item) => item.productName.toLowerCase().includes(term));

      const matchesStatus = statusFilter === 'ALL' || q.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [quotations, searchTerm, statusFilter]);

  return (
    <AppShell
      title="Quotations"
      subtitle="Commercial price proposals with automated GST rates, discounts, and print-ready RMG letterheads."
      breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Quotations' }]}
      actions={
        canCreate ? (
          <Link
            href="/quotations/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
          >
            {error && <div role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}
            {loading && <div className="mb-4 text-xs text-slate-500">Loading quotations...</div>}
            <Plus className="w-4 h-4" />
            <span>Create Quotation</span>
          </Link>
        ) : (
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
            title="Read-only mode active: Quotation creation locked"
          >
            <Plus className="w-4 h-4" />
            <span>Create (Locked)</span>
          </div>
        )
      }
    >
      {toastMsg && (
        <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 dark:bg-blue-950/80 dark:border-blue-900 dark:text-blue-200 text-xs flex items-center justify-between">
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg(null)} className="text-blue-500 hover:text-blue-700">
            &times;
          </button>
        </div>
      )}

      {/* Filter and Search */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 mb-6 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search quotation #, customer, contact..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
          >
            <option value="ALL">Status: All</option>
            <option value="Sent">Sent</option>
            <option value="Approved">Approved</option>
            <option value="Draft">Draft</option>
          </select>
        </div>
      </div>

      {/* Quotations Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th scope="col" className="px-4 py-3">Quotation No.</th>
                <th scope="col" className="px-4 py-3">Date</th>
                <th scope="col" className="px-4 py-3">Customer</th>
                <th scope="col" className="px-4 py-3 text-center">Items</th>
                <th scope="col" className="px-4 py-3 text-right">Taxable Amt</th>
                <th scope="col" className="px-4 py-3 text-right">Final Payable</th>
                <th scope="col" className="px-4 py-3 text-center">Status</th>
                <th scope="col" className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredQuotations.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-slate-400">
                    <FileText className="w-8 h-8 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No Quotations Found</p>
                    <p className="text-xs text-slate-400 mt-1">Start by creating a new commercial quotation.</p>
                    <div className="mt-3">
                      <Link
                        href="/quotations/new"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Create Quotation</span>
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredQuotations.map((q) => {
                  const summary = calculateQuotationSummary(
                    q.items,
                    q.gstMode,
                    q.overallDiscountType,
                    q.overallDiscountValue,
                    q.autoRoundOff,
                    q.manualRoundOff
                  );

                  return (
                    <tr
                      key={q.id}
                      onClick={() => router.push(`/quotations/${q.id}`)}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                    >
                      {/* Quotation No */}
                      <td className="px-4 py-3.5 font-mono font-bold text-blue-600 dark:text-blue-400">
                        {q.quotationNumber}
                      </td>

                      {/* Date */}
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-400">
                        {q.date}
                      </td>

                      {/* Customer */}
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {q.customerName}
                        </div>
                        {q.contactPerson && (
                          <div className="text-[11px] text-slate-500">
                            Attn: {q.contactPerson} ({q.designation || 'Purchase'})
                          </div>
                        )}
                      </td>

                      {/* Items */}
                      <td className="px-4 py-3.5 text-center font-mono">
                        {q.items.length}
                      </td>

                      {/* Taxable Amount */}
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                        {formatINR(summary.taxableAmount)}
                      </td>

                      {/* Final Payable */}
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                        {formatINR(summary.finalPayableAmount)}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3.5 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                            q.status === 'Approved'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : q.status === 'Sent'
                              ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {q.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                          <Link
                            href={`/quotations/${q.id}?preview=true`}
                            className="p-1.5 text-slate-500 hover:text-blue-600 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="View Letterhead PDF"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </Link>
                          <Link
                            href={`/quotations/${q.id}`}
                            className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                          {canEdit && (
                            <Link
                              href={`/quotations/${q.id}/edit`}
                              className="p-1.5 text-slate-500 hover:text-blue-600 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              title="Edit"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </Link>
                          )}
                          {canCreate && (
                            <button
                              type="button"
                              onClick={(e) => handleDuplicate(q, e)}
                              className="p-1.5 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              title="Duplicate"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              onClick={(e) => handleDelete(q.id, q.quotationNumber, e)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
