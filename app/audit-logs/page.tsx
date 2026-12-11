'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import {
  History,
  Search,
  Filter,
  Download,
  Trash2,
  RefreshCw,
  Clock,
  User,
  Shield,
  FileText,
  Package,
  Users,
  Building2,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  ArrowUpDown,
  Lock,
} from 'lucide-react';
import { api } from '@/lib/apiClient';
import { AuditLog, AuditActionType, AuditEntityType, User as AppUser } from '@/lib/types';
import { getRoleBadgeStyle } from '@/lib/rbac';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAction, setSelectedAction] = useState<string>('ALL');
  const [selectedEntity, setSelectedEntity] = useState<string>('ALL');
  const [selectedUser, setSelectedUser] = useState<string>('ALL');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const canClearLogs = currentUser?.role === 'super_admin';

  const refreshLogs = async () => {
    try { setLogs(await api.auditLogs.list()); setError(null); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to load audit history.'); }
  };
  useEffect(() => {
    Promise.all([api.auditLogs.list(), api.users.list(), api.auth.me()])
      .then(([auditLogs, userList, me]) => {
        setLogs(auditLogs);
        setUsers(userList);
        setCurrentUser(me.user);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Unable to load audit data.'))
      .finally(() => setLoading(false));
  }, []);

  const handleClearHistory = async () => {
    if (!canClearLogs) {
      alert('Only Super Admin is authorized to clear audit history.');
      return;
    }
    if (
      window.confirm(
        'Are you sure you want to clear the entire audit trail? This action cannot be reversed.'
      )
    ) {
      try {
        await api.auditLogs.clear();
        setLogs([]);
        setError(null);
      } catch (e) { setError(e instanceof Error ? e.message : 'Unable to clear audit history.'); }
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedLogId((prev) => (prev === id ? null : id));
  };

  // Filtered logs
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      // Search term
      if (searchTerm) {
        const query = searchTerm.toLowerCase();
        const matchesSummary = log.summary.toLowerCase().includes(query);
        const matchesEntity = log.entityName.toLowerCase().includes(query);
        const matchesUser = log.userName.toLowerCase().includes(query);
        const matchesDiff = log.diffs?.some(
          (d) =>
            d.label.toLowerCase().includes(query) ||
            d.oldValue.toLowerCase().includes(query) ||
            d.newValue.toLowerCase().includes(query)
        );
        if (!matchesSummary && !matchesEntity && !matchesUser && !matchesDiff) {
          return false;
        }
      }

      // Action filter
      if (selectedAction !== 'ALL' && log.action !== selectedAction) {
        return false;
      }

      // Entity filter
      if (selectedEntity !== 'ALL' && log.entityType !== selectedEntity) {
        return false;
      }

      // User filter
      if (selectedUser !== 'ALL' && log.userId !== selectedUser) {
        return false;
      }

      return true;
    });
  }, [logs, searchTerm, selectedAction, selectedEntity, selectedUser]);

  // Quick stats
  const stats = useMemo(() => {
    const total = logs.length;
    const diffsCount = logs.reduce((acc, curr) => acc + (curr.diffs?.length || 0), 0);
    const uniqueActors = new Set(logs.map((l) => l.userName)).size;
    const permissionsModified = logs.filter((l) => l.action === 'PERMISSION_CHANGE').length;
    return { total, diffsCount, uniqueActors, permissionsModified };
  }, [logs]);

  // CSV Export
  const handleExportCSV = () => {
    if (filteredLogs.length === 0) {
      alert('No audit logs to export.');
      return;
    }

    const headers = [
      'Log ID',
      'Timestamp (IST)',
      'Action',
      'Entity Type',
      'Entity ID',
      'Entity Name',
      'User Name',
      'User Role',
      'Summary',
      'Field Replacements (What was there -> What got replaced)',
    ];

    const rows = filteredLogs.map((log) => {
      const diffStr = (log.diffs || [])
        .map((d) => `[${d.label}: "${d.oldValue}" -> "${d.newValue}"]`)
        .join('; ');

      return [
        `"${log.id}"`,
        `"${log.timestampIst}"`,
        `"${log.action}"`,
        `"${log.entityType}"`,
        `"${log.entityId}"`,
        `"${log.entityName.replace(/"/g, '""')}"`,
        `"${log.userName}"`,
        `"${log.userRole}"`,
        `"${log.summary.replace(/"/g, '""')}"`,
        `"${diffStr.replace(/"/g, '""')}"`,
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `RMG_Audit_Logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getActionBadge = (action: AuditActionType) => {
    switch (action) {
      case 'CREATE':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800';
      case 'UPDATE':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-300 dark:border-blue-800';
      case 'DELETE':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-300 dark:border-rose-800';
      case 'STATUS_CHANGE':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-300 dark:border-purple-800';
      case 'PERMISSION_CHANGE':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-800';
      case 'LOGIN_SWITCH':
        return 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300 border-cyan-300 dark:border-cyan-800';
      default:
        return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-300';
    }
  };

  const getEntityIcon = (type: AuditEntityType) => {
    switch (type) {
      case 'Quotation':
        return <FileText className="w-3.5 h-3.5 text-blue-500" />;
      case 'Product':
        return <Package className="w-3.5 h-3.5 text-emerald-500" />;
      case 'Customer':
        return <Users className="w-3.5 h-3.5 text-purple-500" />;
      case 'User':
        return <User className="w-3.5 h-3.5 text-amber-500" />;
      case 'Role':
        return <Shield className="w-3.5 h-3.5 text-indigo-500" />;
      case 'CompanySettings':
        return <Building2 className="w-3.5 h-3.5 text-cyan-500" />;
      default:
        return <History className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  return (
    <AppShell
      title="Audit Trail & System Logs"
      subtitle="Complete chronological audit trail recording what was there and what got replaced, user attribution, and Indian Standard Time (IST)."
      breadcrumbs={[{ label: 'Dashboard', href: '/' }, { label: 'Audit Logs' }]}
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={refreshLogs}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-2xs"
            title="Refresh logs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Export CSV</span>
          </button>

          {canClearLogs && (
            <button
              type="button"
              onClick={handleClearHistory}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/80 transition-colors shadow-2xs"
              title="Clear all audit history (Super Admin only)"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clear History</span>
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        {error && <div role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}
        {loading && <div className="mb-4 text-xs text-slate-500">Loading audit history...</div>}
        {/* Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Total Audit Events
              </span>
              <History className="w-4 h-4 text-blue-600" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {stats.total}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Across all modules & operations
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Field Diffs Tracked
              </span>
              <ArrowUpDown className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {stats.diffsCount}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Exact replacement values recorded
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Active Staff Actors
              </span>
              <User className="w-4 h-4 text-purple-600" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {stats.uniqueActors}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Unique users executing actions
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                RBAC Security Adjustments
              </span>
              <Shield className="w-4 h-4 text-amber-500" />
            </div>
            <div className="mt-2 text-2xl font-bold text-amber-600 dark:text-amber-400">
              {stats.permissionsModified}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Role permissions modified
            </div>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {/* Search Input */}
            <div className="md:col-span-1 relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search actor, entity, replacement..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Entity Type Filter */}
            <div>
              <select
                value={selectedEntity}
                onChange={(e) => setSelectedEntity(e.target.value)}
                aria-label="Filter by Entity Type"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              >
                <option value="ALL">All Entity Types</option>
                <option value="Quotation">Quotations</option>
                <option value="Product">Products</option>
                <option value="Customer">Customers</option>
                <option value="User">Users</option>
                <option value="Role">Roles & RBAC</option>
                <option value="CompanySettings">Company Settings</option>
              </select>
            </div>

            {/* Action Type Filter */}
            <div>
              <select
                value={selectedAction}
                onChange={(e) => setSelectedAction(e.target.value)}
                aria-label="Filter by Action Type"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              >
                <option value="ALL">All Action Types</option>
                <option value="CREATE">CREATE (New entity created)</option>
                <option value="UPDATE">UPDATE (Field replaced)</option>
                <option value="DELETE">DELETE (Entity removed)</option>
                <option value="STATUS_CHANGE">STATUS CHANGE</option>
                <option value="PERMISSION_CHANGE">PERMISSION CHANGE</option>
                <option value="LOGIN_SWITCH">SESSION SWITCH</option>
              </select>
            </div>

            {/* Actor User Filter */}
            <div>
              <select
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                aria-label="Filter by Actor"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              >
                <option value="ALL">All Staff Actors</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role.replace('_', ' ')})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active filter counter */}
          {(searchTerm || selectedEntity !== 'ALL' || selectedAction !== 'ALL' || selectedUser !== 'ALL') && (
            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800/80">
              <span className="text-slate-500">
                Showing <strong className="text-slate-900 dark:text-white">{filteredLogs.length}</strong> of{' '}
                {logs.length} logged events
              </span>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setSelectedEntity('ALL');
                  setSelectedAction('ALL');
                  setSelectedUser('ALL');
                }}
                className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* Audit Log Table */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden">
          {filteredLogs.length === 0 ? (
            <div className="p-12 text-center">
              <History className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                No matching audit logs found
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                No system events match your selected criteria. Try resetting filters or performing actions like creating a quotation, modifying a product, or adjusting role permissions.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4">Time (IST)</th>
                    <th className="py-3 px-3">Action</th>
                    <th className="py-3 px-3">Entity</th>
                    <th className="py-3 px-4">User (Actor)</th>
                    <th className="py-3 px-4">Event Summary</th>
                    <th className="py-3 px-4 text-center">Changes (What Got Replaced)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {filteredLogs.map((log) => {
                    const isExpanded = expandedLogId === log.id;
                    const roleBadge = getRoleBadgeStyle(log.userRole);
                    const hasDiffs = log.diffs && log.diffs.length > 0;

                    return (
                      <React.Fragment key={log.id}>
                        <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                          {/* Timestamp (IST) */}
                          <td className="py-3.5 px-4 whitespace-nowrap align-top">
                            <div className="flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100">
                              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="font-mono text-[11px]">{log.timestampIst}</span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                              ID: {log.id}
                            </div>
                          </td>

                          {/* Action Badge */}
                          <td className="py-3.5 px-3 whitespace-nowrap align-top">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border tracking-wider ${getActionBadge(
                                log.action
                              )}`}
                            >
                              {log.action.replace('_', ' ')}
                            </span>
                          </td>

                          {/* Entity Info */}
                          <td className="py-3.5 px-3 align-top whitespace-nowrap">
                            <div className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                              {getEntityIcon(log.entityType)}
                              <span>{log.entityType}</span>
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[150px] mt-0.5">
                              {log.entityName}
                            </div>
                          </td>

                          {/* User Attribution */}
                          <td className="py-3.5 px-4 align-top whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-slate-900 dark:bg-slate-700 text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                                {log.userName
                                  .split(' ')
                                  .map((n) => n[0])
                                  .slice(0, 2)
                                  .join('')}
                              </div>
                              <div>
                                <div className="font-semibold text-slate-900 dark:text-white">
                                  {log.userName}
                                </div>
                                <span
                                  className={`text-[9px] font-semibold px-1 py-0.2 rounded uppercase ${roleBadge.bg} ${roleBadge.text}`}
                                >
                                  {log.userRole.replace('_', ' ')}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Summary */}
                          <td className="py-3.5 px-4 align-top">
                            <div className="text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                              {log.summary}
                            </div>
                          </td>

                          {/* What was there vs what got replaced button */}
                          <td className="py-3.5 px-4 align-top text-center whitespace-nowrap">
                            {hasDiffs ? (
                              <button
                                type="button"
                                onClick={() => toggleExpand(log.id)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all border ${
                                  isExpanded
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                                }`}
                              >
                                <span>{log.diffs!.length} Field Diffs</span>
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </button>
                            ) : (
                              <span className="text-[11px] text-slate-400 italic">No replacements</span>
                            )}
                          </td>
                        </tr>

                        {/* Expandable Field Replacement Row (What was there vs What got replaced) */}
                        {isExpanded && hasDiffs && (
                          <tr className="bg-slate-50/90 dark:bg-slate-950/70">
                            <td colSpan={6} className="p-4 border-t border-slate-100 dark:border-slate-800">
                              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2">
                                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 border-b pb-2 border-slate-100 dark:border-slate-800">
                                  <span className="flex items-center gap-1.5">
                                    <ArrowUpDown className="w-3.5 h-3.5 text-blue-600" />
                                    <span>Exact Value Replacements Recorded</span>
                                  </span>
                                  <span className="text-[10px] text-slate-400">
                                    Actor: {log.userName} · {log.timestampIst}
                                  </span>
                                </div>

                                <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                  {log.diffs!.map((diff, dIdx) => (
                                    <div
                                      key={dIdx}
                                      className="py-2 grid grid-cols-1 md:grid-cols-12 gap-2 items-center text-xs"
                                    >
                                      {/* Field Name */}
                                      <div className="md:col-span-3 font-semibold text-slate-700 dark:text-slate-300">
                                        {diff.label}
                                        <div className="text-[9px] font-mono text-slate-400">
                                          {diff.field}
                                        </div>
                                      </div>

                                      {/* What Was There (Old Value) */}
                                      <div className="md:col-span-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded p-2 text-rose-800 dark:text-rose-200">
                                        <div className="text-[9px] font-bold uppercase tracking-wider text-rose-500 mb-0.5">
                                          What was there (Previous)
                                        </div>
                                        <div className="font-mono text-xs break-all">
                                          {diff.oldValue || '— (Empty)'}
                                        </div>
                                      </div>

                                      {/* Transition Arrow */}
                                      <div className="md:col-span-1 flex justify-center text-slate-400">
                                        <ArrowRight className="w-4 h-4 text-blue-500 hidden md:block" />
                                      </div>

                                      {/* What Got Replaced (New Value) */}
                                      <div className="md:col-span-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 rounded p-2 text-emerald-800 dark:text-emerald-200">
                                        <div className="text-[9px] font-bold uppercase tracking-wider text-emerald-600 mb-0.5">
                                          What got replaced (Current)
                                        </div>
                                        <div className="font-mono text-xs font-semibold break-all">
                                          {diff.newValue || '— (Empty)'}
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Security & Integrity Note */}
        <div className="p-4 rounded-xl border border-blue-200/80 dark:border-blue-900/40 bg-blue-50/60 dark:bg-blue-950/30 flex items-start gap-3">
          <Shield className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-xs text-blue-900 dark:text-blue-200 space-y-1">
            <div className="font-semibold">Enterprise Audit Compliance</div>
            <p className="text-[11px] leading-relaxed text-blue-800 dark:text-blue-300">
              Every operation across quotations, packaging products, client masters, staff accounts, and RBAC matrix permissions automatically captures the actor, exact IST timestamp, and field-level delta diffs. Super Admin holds the master authorization to configure permissions and review system events.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
