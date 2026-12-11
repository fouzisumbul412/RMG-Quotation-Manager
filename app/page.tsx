'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  FileText,
  Package,
  Users,
  PlusCircle,
  ArrowRight,
  TrendingUp,
  Printer,
  Eye,
  CheckCircle2,
  Building,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { Product, Quotation, Customer, AuditLog } from '@/lib/types';
import { api } from '@/lib/apiClient';
import { calculateQuotationSummary, formatINR } from '@/lib/calculations';
import { getRoleBadgeStyle } from '@/lib/rbac';
import { Shield, History, Clock } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [recentLogs, setRecentLogs] = useState<AuditLog[]>([]);
  const [permissions, setPermissions] = useState<Record<string, boolean>>({});
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    api.auth.me()
      .then(async ({ permissions }) => {
        const [loadedProducts, loadedQuotations, loadedCustomers] = await Promise.all([
          permissions['products:read'] ? api.products.list() : Promise.resolve([]),
          permissions['quotations:read'] ? api.quotations.list() : Promise.resolve([]),
          permissions['customers:read'] ? api.customers.list() : Promise.resolve([]),
        ]);
        setPermissions(permissions);
        const logs = permissions['audit:read'] ? await api.auditLogs.list() : [];
        setProducts(loadedProducts);
        setQuotations(loadedQuotations);
        setCustomers(loadedCustomers);
        setRecentLogs(logs.slice(0, 4));
      })
      .catch((error: unknown) => {
        setLoadError(error instanceof Error ? error.message : 'Unable to load dashboard data.');
      });
  }, []);

  const totalQuotationValue = React.useMemo(() => {
    return quotations.reduce((acc, q) => {
      const s = calculateQuotationSummary(
        q.items,
        q.gstMode,
        q.overallDiscountType,
        q.overallDiscountValue,
        q.autoRoundOff,
        q.manualRoundOff
      );
      return acc + s.finalPayableAmount;
    }, 0);
  }, [quotations]);

  const activeProductsCount = products.filter((p) => p.isActive).length;

  return (
    <AppShell
      breadcrumbs={[{ label: 'Home' }]}
      actions={permissions['quotations:create'] ? (
        <Link
          href="/quotations/new"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Quotation</span>
        </Link>
      ) : null}
    >
      <div className="max-w-6xl mx-auto space-y-8">
        {loadError && (
          <div role="alert" className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs">
            {loadError}
          </div>
        )}
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-6 sm:p-8 lg:p-10 shadow-lg border border-slate-800">
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-blue-500/10 border border-blue-400/20 text-blue-300 text-xs font-medium">
              <div className="relative w-4 h-4 shrink-0">
                <Image
                  src="/assets/aistudio/rmg_icon.png"
                  alt="RMG Logo"
                  width={16}
                  height={16}
                  className="object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span>RMG Flexipack LLP · Packaging Commercials</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white text-balance">
              Precision Quotation & Product Management
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
              Catalogue flexible packaging laminates, automatically compute IGST or CGST+SGST tax slabs, apply line or order-level discounts, and generate official A4 letterheads.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {permissions['quotations:create'] && <Link
                href="/quotations/new"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors shadow-sm"
              >
                <span>Create Price Quotation</span>
                <ArrowRight className="w-4 h-4" />
              </Link>}
              {permissions['products:read'] && <Link
                href="/products"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-white/10 hover:bg-white/15 text-white border border-white/10 transition-colors"
              >
                <Package className="w-4 h-4 text-slate-300" />
                <span>Browse Products ({products.length})</span>
              </Link>}
            </div>
          </div>
        </div>

        {/* Commercial Metric Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Active Products
            </span>
            <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
              {activeProductsCount}
            </div>
            <p className="text-[11px] text-slate-500">
              {products.length} total catalog items
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Commercial Quotations
            </span>
            <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
              {quotations.length}
            </div>
            <p className="text-[11px] text-slate-500">
              Issued proposals
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Quotation Pipeline
            </span>
            <div className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400 tabular-nums">
              {formatINR(totalQuotationValue, false)}
            </div>
            <p className="text-[11px] text-slate-500">
              Cumulative commercial value
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Registered Clients
            </span>
            <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
              {customers.length}
            </div>
            <p className="text-[11px] text-slate-500">
              Packaging buyers
            </p>
          </div>
        </div>

        {/* Primary Sections: Featured Product Catalog & Recent Quotations */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Recent Quotations Table (7 cols) */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Recent Quotations
                </h2>
                <p className="text-[11px] text-slate-500">
                  Latest commercial proposals issued to packaging clients.
                </p>
              </div>
              <Link
                href="/quotations"
                className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline"
              >
                View All →
              </Link>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {quotations.slice(0, 4).map((q) => {
                const s = calculateQuotationSummary(
                  q.items,
                  q.gstMode,
                  q.overallDiscountType,
                  q.overallDiscountValue,
                  q.autoRoundOff,
                  q.manualRoundOff
                );
                return (
                  <div
                    key={q.id}
                    className="py-3 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 rounded-lg transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/quotations/${q.id}`}
                          className="font-mono font-bold text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          {q.quotationNumber}
                        </Link>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                          {q.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-700 dark:text-slate-300 font-medium mt-0.5">
                        {q.customerName}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {q.items.length} items · {q.date}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                          {formatINR(s.finalPayableAmount)}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {q.gstMode === 'IGST' ? 'IGST' : q.gstMode === 'CGST_SGST' ? 'CGST+SGST' : 'No GST'}
                        </div>
                      </div>

                      <Link
                        href={`/quotations/${q.id}?preview=true`}
                        className="p-1.5 text-slate-500 hover:text-blue-600 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="View Letterhead PDF"
                      >
                        <Printer className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Product Catalog Quick-Add Strip (5 cols) */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100 dark:border-slate-800">
              <div>
                <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Product Catalog
                </h2>
                <p className="text-[11px] text-slate-500">
                  Standard flexible packaging film structures.
                </p>
              </div>
              <Link
                href="/products/new"
                className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline"
              >
                + Add Product
              </Link>
            </div>

            <div className="space-y-2.5">
              {products.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  className="p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-xs text-slate-900 dark:text-white">
                        {p.name}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-200/60 dark:bg-slate-700/60 px-1 py-0.2 rounded">
                        {p.code}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                      {p.structure}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      GST: {p.gstRate}%
                    </div>
                  </div>

                  <div className="text-right space-y-1">
                    <div className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                      {formatINR(p.defaultRate)}
                      <span className="text-[10px] text-slate-400 font-normal"> / {p.unit}</span>
                    </div>
                    <Link
                      href={`/quotations/new?preselect=${p.id}`}
                      className="inline-block px-2 py-0.5 text-[10px] font-medium rounded bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                    >
                      + Quote
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 text-center">
              <Link
                href="/products"
                className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white font-medium"
              >
                View all {products.length} catalog specifications →
              </Link>
            </div>
          </div>
        </div>

        {/* Live RBAC & Audit Trail Strip */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b pb-3 border-slate-100 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Live Audit Trail & RBAC Attribution
                </h2>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Timestamped in Indian Standard Time (IST) recording actor attribution and exact replaced values.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/roles"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Shield className="w-3.5 h-3.5 text-blue-600" />
                <span>Configure Permissions</span>
              </Link>
              <Link
                href="/audit-logs"
                className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline"
              >
                View All Logs →
              </Link>
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {recentLogs.map((log) => {
              const roleBadge = getRoleBadgeStyle(log.userRole);
              return (
                <div
                  key={log.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/30 px-2 rounded-lg transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                    <div className="w-6 h-6 rounded-full bg-slate-900 dark:bg-slate-700 text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5 sm:mt-0">
                      {log.userName.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {log.userName}
                        </span>
                        <span
                          className={`text-[9px] font-semibold px-1 py-0.2 rounded uppercase ${roleBadge.bg} ${roleBadge.text}`}
                        >
                          {log.userRole.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {log.action}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 font-medium truncate mt-0.5">
                        {log.summary}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-mono shrink-0">
                    <Clock className="w-3 h-3" />
                    <span>{log.timestampIst}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
