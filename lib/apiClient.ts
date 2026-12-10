/**
 * Client-side API service providing unified access to Next.js API route handlers (/api/*).
 * Gracefully synchronizes with localStorage and handles offline/local modes.
 */

import { Product, Customer, Quotation, User, RoleDefinition, AuditLog, CompanySettings, RoleKey, PermissionKey } from './types';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('rmg_current_user_id_v3') : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string>),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${btoa(JSON.stringify({ uid: token }))}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || `API request failed with status ${res.status}`);
  }
  return data.data as T;
}

export const api = {
  auth: {
    async login(email: string, pass: string) {
      return fetchJson<{ user: User; token: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password: pass }),
      });
    },
    async logout() {
      return fetchJson<{ success: boolean }>('/api/auth/logout', { method: 'POST' });
    },
    async me() {
      return fetchJson<{ user: User; permissions: Record<string, boolean> }>('/api/auth/me');
    },
  },
  products: {
    async list(query?: string) {
      const q = query ? `?q=${encodeURIComponent(query)}` : '';
      return fetchJson<Product[]>(`/api/products${q}`);
    },
    async get(id: string) {
      return fetchJson<Product>(`/api/products/${id}`);
    },
    async create(data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) {
      return fetchJson<Product>('/api/products', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    async update(id: string, updates: Partial<Product>) {
      return fetchJson<Product>(`/api/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
    },
    async delete(id: string) {
      return fetchJson<{ success: boolean }>(`/api/products/${id}`, {
        method: 'DELETE',
      });
    },
  },
  quotations: {
    async list() {
      return fetchJson<Quotation[]>('/api/quotations');
    },
    async get(id: string) {
      return fetchJson<Quotation>(`/api/quotations/${id}`);
    },
    async create(data: Omit<Quotation, 'id' | 'createdAt' | 'updatedAt'>) {
      return fetchJson<Quotation>('/api/quotations', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    async update(id: string, updates: Partial<Quotation>) {
      return fetchJson<Quotation>(`/api/quotations/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
    },
    async delete(id: string) {
      return fetchJson<{ success: boolean }>(`/api/quotations/${id}`, {
        method: 'DELETE',
      });
    },
  },
  customers: {
    async list() {
      return fetchJson<Customer[]>('/api/customers');
    },
    async get(id: string) {
      return fetchJson<Customer>(`/api/customers/${id}`);
    },
    async create(data: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) {
      return fetchJson<Customer>('/api/customers', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    async update(id: string, updates: Partial<Customer>) {
      return fetchJson<Customer>(`/api/customers/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
    },
    async delete(id: string) {
      return fetchJson<{ success: boolean }>(`/api/customers/${id}`, {
        method: 'DELETE',
      });
    },
  },
  users: {
    async list() {
      return fetchJson<User[]>('/api/users');
    },
    async create(data: Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'initials'>) {
      return fetchJson<User>('/api/users', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    async update(id: string, updates: Partial<User>) {
      return fetchJson<User>(`/api/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
    },
    async delete(id: string) {
      return fetchJson<{ success: boolean }>(`/api/users/${id}`, {
        method: 'DELETE',
      });
    },
  },
  roles: {
    async list() {
      return fetchJson<RoleDefinition[]>('/api/roles');
    },
    async update(key: RoleKey, permissions: Record<PermissionKey, boolean>) {
      return fetchJson<RoleDefinition>(`/api/roles/${key}`, {
        method: 'PUT',
        body: JSON.stringify({ permissions }),
      });
    },
  },
  auditLogs: {
    async list() {
      return fetchJson<AuditLog[]>('/api/audit-logs');
    },
    async clear() {
      return fetchJson<{ success: boolean }>('/api/audit-logs', {
        method: 'DELETE',
      });
    },
  },
  company: {
    async get() {
      return fetchJson<CompanySettings>('/api/company');
    },
    async update(data: Partial<CompanySettings>) {
      return fetchJson<CompanySettings>('/api/company', {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },
  },
};
