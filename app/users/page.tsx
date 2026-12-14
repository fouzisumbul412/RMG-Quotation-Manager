'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  Plus,
  Search,
  Shield,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  UserCheck,
  KeyRound,
  Clock,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { User, RoleKey } from '@/lib/types';
import { api } from '@/lib/apiClient';
import { getRoleBadgeStyle } from '@/lib/rbac';

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurUser] = useState<User | null>(null);
  const [permissions, setPermissions] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const canManageUsers = !!permissions['users:manage'];
  const canManageRoles = !!permissions['roles:manage'];

  const loadData = async () => {
    try {
      const [userList, me] = await Promise.all([api.users.list(), api.auth.me()]);
      setUsers(userList);
      setCurUser(me.user);
      setPermissions(me.permissions);
    } finally { setLoading(false); }
  };
  useEffect(() => {
    loadData().catch((e) => setError(e instanceof Error ? e.message : 'Unable to load users.'));
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleToggleStatus = async (id: string, name: string) => {
    if (!canManageUsers) {
      alert('You do not have permission to modify user accounts.');
      return;
    }
    try {
      const current = users.find((user) => user.id === id);
      if (!current) return;
      const updated = await api.users.update(id, { isActive: !current.isActive });
      await loadData();
      showToast(`User "${updated.name}" is now ${updated.isActive ? 'Active' : 'Inactive'}.`);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to update user status.'); }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!canManageUsers) {
      alert('You do not have permission to delete user accounts.');
      return;
    }
    if (window.confirm(`Are you sure you want to delete user account "${name}"?`)) {
      try {
        await api.users.delete(id);
        await loadData();
        showToast(`User account "${name}" deleted.`);
      } catch (e) { setError(e instanceof Error ? e.message : 'Unable to delete user.'); }
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const term = searchTerm.toLowerCase();
      const matchesSearch =
        !term ||
        u.name.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term) ||
        u.department.toLowerCase().includes(term) ||
        u.designation.toLowerCase().includes(term);

      const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, searchTerm, roleFilter]);

  return (
    <AppShell
      title="User Management & RBAC Personas"
      subtitle="Staff user accounts, department assignments, and live identity switching."
      breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Users' }]}
      actions={
        <div className="flex items-center gap-2">
          {canManageRoles && <Link
            href="/roles"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-colors"
          >
            <KeyRound className="w-4 h-4 text-amber-500" />
            <span>Role Permissions Matrix</span>
          </Link>}

          {canManageUsers && (
            <Link
              href="/users/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add User</span>
            </Link>
          )}
        </div>
      }
    >
      {/* Toast */}
      {error && <div role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}
      {loading && <div className="mb-4 text-xs text-slate-500">Loading users...</div>}
      {toastMsg && (
        <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 dark:bg-blue-950/80 dark:border-blue-900 dark:text-blue-200 text-xs flex items-center justify-between">
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg(null)} className="text-blue-500 hover:text-blue-700">
            &times;
          </button>
        </div>
      )}

      {/* Permission Warning for Viewer / Restricted roles */}
      {currentUser && !canManageUsers && (
        <div className="mb-4 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            You are logged in as <strong>{currentUser.name}</strong> ({currentUser.role}). User management operations are restricted to Super Admin & Admin roles. You can view user accounts or switch sessions.
          </span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 mb-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search staff by name, email, department..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
          >
            <option value="ALL">Role: All Roles</option>
            <option value="super_admin">Super Admin</option>
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
            <option value="executive">Executive</option>
            <option value="viewer">Read-Only Viewer</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th scope="col" className="px-4 py-3">Staff Member</th>
                <th scope="col" className="px-4 py-3">Role</th>
                <th scope="col" className="px-4 py-3">Designation & Dept</th>
                <th scope="col" className="px-4 py-3">Contact</th>
                <th scope="col" className="px-4 py-3">Last Active (IST)</th>
                <th scope="col" className="px-4 py-3 text-center">Status</th>
                <th scope="col" className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-xs text-slate-500">Loading users...</td></tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                    No users matching criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const roleStyle = getRoleBadgeStyle(u.role);
                  const isCurrent = u.id === currentUser?.id;

                  return (
                    <tr
                      key={u.id}
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                        isCurrent ? 'bg-blue-50/30 dark:bg-blue-950/20' : ''
                      }`}
                    >
                      {/* Staff Member */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-slate-800 dark:bg-slate-700 text-white flex items-center justify-center font-bold text-xs shrink-0">
                            {u.initials}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                              <span>{u.name}</span>
                              {isCurrent && (
                                <span className="text-[10px] bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 px-1.5 py-0.2 rounded font-semibold">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500">{u.email}</div>
                          </div>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider border ${roleStyle.bg} ${roleStyle.text} ${roleStyle.border}`}
                        >
                          {u.role.replace('_', ' ')}
                        </span>
                      </td>

                      {/* Designation & Dept */}
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {u.designation}
                        </div>
                        <div className="text-[11px] text-slate-500">{u.department}</div>
                      </td>

                      {/* Contact */}
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                        {u.phone || '—'}
                      </td>

                      {/* Last Active (IST) */}
                      <td className="px-4 py-3.5 text-slate-600 dark:text-slate-400 text-[11px]">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>{u.lastLoginIst || 'Recently Active'}</span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3.5 text-center">
                        {canManageUsers && u.role !== 'super_admin' ? <button
                          type="button"
                          onClick={() => handleToggleStatus(u.id, u.name)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors ${
                            u.isActive
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800'
                          } hover:opacity-80`}
                          title="Click to toggle status"
                        >
                          {u.isActive ? (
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
                        </button> : (
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                            u.isActive
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800'
                          }`}>{u.isActive ? 'Active' : 'Inactive'}</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {isCurrent && (
                            <span className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60">
                              Active Persona
                            </span>
                          )}

                          {canManageUsers && (
                            <>
                              <Link
                                href={`/users/${u.id}/edit`}
                                className="p-1.5 text-slate-500 hover:text-blue-600 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                title="Edit User & Role"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </Link>

                              {u.role !== 'super_admin' && (
                                <button
                                  type="button"
                                  onClick={() => handleDelete(u.id, u.name)}
                                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                                  title="Delete User"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </>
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
