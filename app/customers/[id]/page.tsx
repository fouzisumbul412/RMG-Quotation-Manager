'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Users,
  ArrowLeft,
  Edit2,
  Trash2,
  FilePlus2,
  Building,
  Phone,
  Mail,
  MapPin,
  FileText,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { Customer, Quotation } from '@/lib/types';
import { api } from '@/lib/apiClient';
import { calculateQuotationSummary, formatINR } from '@/lib/calculations';

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [permissions, setPermissions] = useState<Record<string, boolean>>({});

  const canEdit = !!permissions['customers:update'];
  const canDelete = !!permissions['customers:delete'];
  const canCreateQuotation = !!permissions['quotations:create'];

  useEffect(() => {
    if (!id) return;
    let active = true;
    Promise.all([api.customers.get(id), api.auth.me()]).then(async ([found, me]) => {
      if (!active) return;
      setCustomer(found);
      setPermissions(me.permissions);
      if (me.permissions['quotations:read']) {
        const allQ = await api.quotations.list();
        if (!active) return;
        const matched = allQ.filter(
          (q) => q.customerId === id || q.customerName.toLowerCase() === found.companyName.toLowerCase()
        );
        setQuotations(matched);
      }
    }).catch((e) => { if (active) setError(e instanceof Error ? e.message : 'Unable to load customer.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const handleDelete = async () => {
    if (!customer) return;
    if (window.confirm(`Delete customer "${customer.companyName}"?`)) {
      try {
        await api.customers.delete(customer.id);
        router.push('/customers');
      } catch (e) { setError(e instanceof Error ? e.message : 'Unable to delete customer.'); }
    }
  };

  if (!customer) {
    return (
      <AppShell breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Customers', href: '/customers' }, { label: 'Details' }]}>
        <div role={error ? 'alert' : undefined} className="max-w-xl mx-auto py-16 text-center text-xs text-slate-500">
          {error || (loading ? 'Loading customer...' : 'Customer not found.')}
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={customer.companyName}
      subtitle={`Attn: ${customer.contactPerson} (${customer.designation})`}
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Customers', href: '/customers' },
        { label: customer.companyName },
      ]}
      actions={
        <div className="flex items-center gap-2">
          {canCreateQuotation && <Link
            href={`/quotations/new?customerId=${customer.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            <span>Create Quotation</span>
          </Link>}
          {canEdit && <Link
            href={`/customers/${customer.id}/edit`}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit</span>
          </Link>}
          {canDelete && <button
            onClick={handleDelete}
            className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
            title="Delete Customer"
          >
            <Trash2 className="w-4 h-4" />
          </button>}
        </div>
      }
    >
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <Link
            href="/customers"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Customers</span>
          </Link>
        </div>

        {/* Customer Information Card */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <div className="border-b pb-4 border-slate-100 dark:border-slate-800 flex items-start justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{customer.companyName}</h2>
              <div className="text-xs text-slate-500 mt-0.5">
                {customer.contactPerson} · {customer.designation}
              </div>
            </div>
            {customer.gstin && (
              <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded text-slate-700 dark:text-slate-300 font-semibold">
                GSTIN: {customer.gstin}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-slate-400 font-medium block mb-1">Email Address</span>
              <span className="text-slate-900 dark:text-white font-medium">{customer.email || '—'}</span>
            </div>
            <div>
              <span className="text-slate-400 font-medium block mb-1">Phone Number</span>
              <span className="text-slate-900 dark:text-white font-medium">{customer.phone || '—'}</span>
            </div>
            <div>
              <span className="text-slate-400 font-medium block mb-1">Dispatch / Location</span>
              <span className="text-slate-900 dark:text-white font-medium">
                {[customer.address, customer.city, customer.state, customer.pincode].filter(Boolean).join(', ') || '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Quotations For This Customer */}
        {permissions['quotations:read'] && <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Quotations Sent to {customer.companyName} ({quotations.length})
            </h3>
            {canCreateQuotation && <Link
              href={`/quotations/new?customerId=${customer.id}`}
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              + Create Quotation
            </Link>}
          </div>

          {quotations.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400 border border-dashed rounded-lg border-slate-200 dark:border-slate-800">
              No quotations recorded for this client yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden text-xs">
              {quotations.map((q) => {
                const s = calculateQuotationSummary(q.items, q.gstMode, q.overallDiscountType, q.overallDiscountValue);
                return (
                  <div
                    key={q.id}
                    className="p-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div>
                      <Link
                        href={`/quotations/${q.id}`}
                        className="font-mono font-bold text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {q.quotationNumber}
                      </Link>
                      <div className="text-slate-500 text-[11px] mt-0.5">
                        {q.items.length} items · Date: {q.date}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-slate-900 dark:text-white">
                        {formatINR(s.finalPayableAmount)}
                      </div>
                      <span className="text-[10px] uppercase font-semibold text-slate-400">{q.status}</span>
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
