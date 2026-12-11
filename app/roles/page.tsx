'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  KeyRound,
  Shield,
  Check,
  X,
  Save,
  RotateCcw,
  Users,
  FileText,
  Package,
  Settings,
  HelpCircle,
  Lock,
  Sparkles,
  ShieldAlert,
  Info,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { RoleDefinition, RoleKey, PermissionKey } from '@/lib/types';
import { api } from '@/lib/apiClient';
import { ALL_PERMISSIONS, DEFAULT_ROLES, getRoleBadgeStyle } from '@/lib/rbac';

export default function RolesManagementPage() {
  const [canManageRoles, setCanManageRoles] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [dirtyPermissions, setDirtyPermissions] = useState<Record<RoleKey, Record<PermissionKey, boolean>>>({} as Record<RoleKey, Record<PermissionKey, boolean>>);

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    Promise.all([api.roles.list(), api.auth.me()]).then(([roleList, me]) => {
      setRoles(roleList);
      const initial: Partial<Record<RoleKey, Record<PermissionKey, boolean>>> = {};
      roleList.forEach((role) => { initial[role.key] = { ...role.permissions }; });
      setDirtyPermissions(initial as Record<RoleKey, Record<PermissionKey, boolean>>);
      setCanManageRoles(me.user.role === 'super_admin' || !!me.permissions['roles:manage']);
    }).catch((e) => setError(e instanceof Error ? e.message : 'Unable to load role permissions.'))
      .finally(() => setLoading(false));
  }, []);

  const categories = ['ALL', 'Quotations', 'Product Catalog', 'Customers', 'Administration'];

  const filteredPermissions = useMemo(() => {
    if (selectedCategory === 'ALL') return ALL_PERMISSIONS;
    return ALL_PERMISSIONS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleToggle = (roleKey: RoleKey, permKey: PermissionKey) => {
    if (!canManageRoles) {
      alert('Only Super Admin can modify system role permissions.');
      return;
    }

    if (roleKey === 'super_admin') {
      alert('Super Admin permissions are foundational and cannot be revoked.');
      return;
    }

    setDirtyPermissions((prev) => {
      const currentRolePerms = prev[roleKey] || {};
      const updatedRolePerms = {
        ...currentRolePerms,
        [permKey]: !currentRolePerms[permKey],
      };
      setHasChanges(true);
      return {
        ...prev,
        [roleKey]: updatedRolePerms,
      };
    });
  };

  const handleSaveChanges = async () => {
    if (!canManageRoles) return;

    try {
      await Promise.all(roles.filter((r) => r.key !== 'super_admin' && dirtyPermissions[r.key])
        .map((r) => api.roles.update(r.key, dirtyPermissions[r.key])));
      const updatedRoles = await api.roles.list();
      setRoles(updatedRoles);
      setHasChanges(false);
      showToast('Role permissions updated successfully. Changes recorded in the Audit Trail.');
      setError(null);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to update role permissions.'); }
  };

  const handleResetDefaults = async () => {
    if (!canManageRoles) return;
    if (window.confirm('Reset all role permissions to factory standard configurations?')) {
      try {
        await Promise.all(DEFAULT_ROLES.filter((r) => r.key !== 'super_admin')
          .map((r) => api.roles.update(r.key, r.permissions)));
        const roleList = await api.roles.list();
        setRoles(roleList);
        const resetDirty: Partial<Record<RoleKey, Record<PermissionKey, boolean>>> = {};
        roleList.forEach((r) => { resetDirty[r.key] = { ...r.permissions }; });
        setDirtyPermissions(resetDirty as Record<RoleKey, Record<PermissionKey, boolean>>);
        setHasChanges(false);
        showToast('Permissions reset to defaults.');
        setError(null);
      } catch (e) { setError(e instanceof Error ? e.message : 'Unable to reset role permissions.'); }
    }
  };

  return (
    <AppShell
      title="Role Management & Permission Matrix"
      subtitle="Super Admin access control: customize what each role is permitted to perform across the application."
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Users', href: '/users' },
        { label: 'Role Permissions' },
      ]}
      actions={
        <div className="flex items-center gap-2">
          {hasChanges && (
            <button
              type="button"
              onClick={handleSaveChanges}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors"
            >
              {error && <div role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}
              {loading && <div className="mb-4 text-xs text-slate-500">Loading role permissions...</div>}
              <Save className="w-4 h-4" />
              <span>Save Matrix Changes</span>
            </button>
          )}

          {canManageRoles && (
            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition-colors"
              title="Reset permissions to defaults"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
          )}
        </div>
      }
    >
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Toast */}
        {toastMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 dark:bg-emerald-950/80 dark:border-emerald-900 dark:text-emerald-200 text-xs flex items-center justify-between">
            <span>{toastMsg}</span>
            <button onClick={() => setToastMsg(null)} className="text-emerald-500 hover:text-emerald-700">
              &times;
            </button>
          </div>
        )}

        {/* Unsaved changes notification banner */}
        {hasChanges && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-amber-600 shrink-0" />
              <span>You have unsaved permission changes. Click &quot;Save Matrix Changes&quot; to apply to active users and log in audit trail.</span>
            </div>
            <button
              onClick={handleSaveChanges}
              className="px-3 py-1 bg-amber-600 text-white font-semibold rounded-lg hover:bg-amber-700 text-xs shrink-0"
            >
              Save Now
            </button>
          </div>
        )}

        {/* Roles Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {roles.map((r) => {
            const badge = getRoleBadgeStyle(r.key);
            const activePermsCount = Object.values(dirtyPermissions[r.key] || {}).filter(Boolean).length;

            return (
              <div
                key={r.key}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase border ${badge.bg} ${badge.text} ${badge.border}`}
                    >
                      {r.name}
                    </span>
                    {r.key === 'super_admin' ? (
                      <span title="System Immutable">
                        <Lock className="w-3.5 h-3.5 text-purple-500" />
                      </span>
                    ) : (
                      <KeyRound className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                    {r.description}
                  </p>
                </div>

                <div className="pt-2 mt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Granted:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {r.key === 'super_admin' ? 'All (18/18)' : `${activePermsCount} / 18`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Filter Tabs by Category */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg text-xs">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="text-xs text-slate-400">
            Showing <strong>{filteredPermissions.length}</strong> operational permissions
          </div>
        </div>

        {/* Permissions Grid Matrix Table */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-white dark:bg-slate-800 border-b border-slate-800 text-[11px] font-semibold tracking-wider uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3 min-w-[280px]">Operational Capability</th>
                  <th scope="col" className="px-3 py-3 text-center w-28">Super Admin</th>
                  <th scope="col" className="px-3 py-3 text-center w-28">Admin</th>
                  <th scope="col" className="px-3 py-3 text-center w-28">Manager</th>
                  <th scope="col" className="px-3 py-3 text-center w-28">Executive</th>
                  <th scope="col" className="px-3 py-3 text-center w-28">Viewer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {filteredPermissions.map((perm) => (
                  <tr
                    key={perm.key}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    {/* Permission Info */}
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {perm.label}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                        {perm.key}
                      </div>
                      <div className="text-[11px] text-slate-400 dark:text-slate-500">
                        {perm.description}
                      </div>
                    </td>

                    {/* Super Admin Column (Always Checked & Locked) */}
                    <td className="px-3 py-3 text-center bg-purple-50/30 dark:bg-purple-950/10">
                      <div className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300" title="Super Admin has immutable authority">
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    </td>

                    {/* Admin Column */}
                    <td className="px-3 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggle('admin', perm.key)}
                        disabled={!canManageRoles}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-md transition-all ${
                          dirtyPermissions.admin?.[perm.key]
                            ? 'bg-blue-600 text-white shadow-xs hover:bg-blue-700'
                            : 'bg-slate-100 text-slate-400 dark:bg-slate-800 hover:bg-slate-200'
                        } ${!canManageRoles ? 'cursor-not-allowed opacity-80' : ''}`}
                        title={`Click to toggle ${perm.label} for Admin`}
                      >
                        {dirtyPermissions.admin?.[perm.key] ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <X className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </td>

                    {/* Manager Column */}
                    <td className="px-3 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggle('manager', perm.key)}
                        disabled={!canManageRoles}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-md transition-all ${
                          dirtyPermissions.manager?.[perm.key]
                            ? 'bg-emerald-600 text-white shadow-xs hover:bg-emerald-700'
                            : 'bg-slate-100 text-slate-400 dark:bg-slate-800 hover:bg-slate-200'
                        } ${!canManageRoles ? 'cursor-not-allowed opacity-80' : ''}`}
                        title={`Click to toggle ${perm.label} for Manager`}
                      >
                        {dirtyPermissions.manager?.[perm.key] ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <X className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </td>

                    {/* Executive Column */}
                    <td className="px-3 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggle('executive', perm.key)}
                        disabled={!canManageRoles}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-md transition-all ${
                          dirtyPermissions.executive?.[perm.key]
                            ? 'bg-amber-600 text-white shadow-xs hover:bg-amber-700'
                            : 'bg-slate-100 text-slate-400 dark:bg-slate-800 hover:bg-slate-200'
                        } ${!canManageRoles ? 'cursor-not-allowed opacity-80' : ''}`}
                        title={`Click to toggle ${perm.label} for Executive`}
                      >
                        {dirtyPermissions.executive?.[perm.key] ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <X className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </td>

                    {/* Viewer Column */}
                    <td className="px-3 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggle('viewer', perm.key)}
                        disabled={!canManageRoles}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-md transition-all ${
                          dirtyPermissions.viewer?.[perm.key]
                            ? 'bg-slate-700 text-white shadow-xs hover:bg-slate-800'
                            : 'bg-slate-100 text-slate-400 dark:bg-slate-800 hover:bg-slate-200'
                        } ${!canManageRoles ? 'cursor-not-allowed opacity-80' : ''}`}
                        title={`Click to toggle ${perm.label} for Viewer`}
                      >
                        {dirtyPermissions.viewer?.[perm.key] ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <X className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
