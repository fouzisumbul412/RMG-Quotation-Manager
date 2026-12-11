'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  Plus,
  Search,
  Eye,
  Edit2,
  Trash2,
  Building,
  Phone,
  Mail,
  FilePlus2,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { Customer } from '@/lib/types';
import { api } from '@/lib/apiClient';

export default function CustomersPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [permissions, setPermissions] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const canCreate = !!permissions['customers:create'];
  const canEdit = !!permissions['customers:update'];
  const canDelete = !!permissions['customers:delete'];
  const canCreateQuote = !!permissions['quotations:create'];

  const loadData = async () => {
    try { setCustomers(await api.customers.list()); setError(null); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to load customers.'); }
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

  const handleDelete = async (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canDelete) {
      alert('Your role does not have permission to delete customers.');
      return;
    }
    if (window.confirm(`Delete customer "${name}"?`)) {
      try {
        await api.customers.delete(id);
        await loadData();
        showToast(`Customer "${name}" deleted.`);
      } catch (e) { setError(e instanceof Error ? e.message : 'Unable to delete customer.'); }
    }
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const term = searchTerm.toLowerCase();
      return (
        !term ||
        c.companyName.toLowerCase().includes(term) ||
        c.contactPerson.toLowerCase().includes(term) ||
        (c.city && c.city.toLowerCase().includes(term)) ||
        (c.gstin && c.gstin.toLowerCase().includes(term))
      );
    });
  }, [customers, searchTerm]);

  return (
    <AppShell
      title="Customers"
      subtitle="Client directory, commercial contact heads, tax registrations, and dispatch destinations."
      breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Customers' }]}
      actions={
        canCreate ? (
          <Link
            href="/customers/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
          >
            {error && <div role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}
            {loading && <div className="mb-4 text-xs text-slate-500">Loading customers...</div>}
            <Plus className="w-4 h-4" />
            <span>Add Customer</span>
          </Link>
        ) : (
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
            title="Read-only mode active: Customer creation locked"
          >
            <Plus className="w-4 h-4" />
            <span>Add Customer (Locked)</span>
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

      {/* Search */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 mb-6 shadow-xs">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search company, contact person, city, or GSTIN..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white text-slate-900 dark:text-white"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th scope="col" className="px-4 py-3">Company</th>
                <th scope="col" className="px-4 py-3">Contact Person</th>
                <th scope="col" className="px-4 py-3">Location</th>
                <th scope="col" className="px-4 py-3">GSTIN</th>
                <th scope="col" className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-slate-400">
                    <Users className="w-8 h-8 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No Customers Found</p>
                    <p className="text-xs text-slate-400 mt-1">Add your commercial packaging buyers.</p>
                    <div className="mt-3">
                      <Link
                        href="/customers/new"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Customer</span>
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => router.push(`/customers/${c.id}`)}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3.5 font-bold text-slate-900 dark:text-white">
                      {c.companyName}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold">{c.contactPerson}</div>
                      <div className="text-[11px] text-slate-400">{c.designation}</div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                      {[c.city, c.state].filter(Boolean).join(', ') || '—'}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                      {c.gstin || '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                        {canCreateQuote && (
                          <Link
                            href={`/quotations/new?customerId=${c.id}`}
                            className="p-1.5 text-slate-500 hover:text-blue-600 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="New Quotation for Customer"
                          >
                            <FilePlus2 className="w-3.5 h-3.5 text-blue-600" />
                          </Link>
                        )}
                        <Link
                          href={`/customers/${c.id}`}
                          className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="View"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                        {canEdit && (
                          <Link
                            href={`/customers/${c.id}/edit`}
                            className="p-1.5 text-slate-500 hover:text-blue-600 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={(e) => handleDelete(c.id, c.companyName, e)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                            title="Delete"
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
