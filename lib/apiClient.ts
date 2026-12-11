/**
 * Typed client service for the authenticated Next.js API routes.
 */

import { Product, Customer, Quotation, User, RoleDefinition, AuditLog, CompanySettings, RoleKey, PermissionKey } from './types';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const headers = new Headers(options?.headers);
  if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'same-origin',
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    if (res.status === 401 && typeof window !== 'undefined' && window.location.pathname !== '/login') {
      window.location.assign('/login');
    }
    throw new Error(data.error || `API request failed with status ${res.status}`);
  }
  return data.data as T;
}

export const api = {
  auth: {
    async login(email: string, pass: string) {
      return fetchJson<{ user: User }>('/api/auth/login', {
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
    async nextNumber() {
      return fetchJson<{ quotationNumber: string }>('/api/quotations/next-number', {
        method: 'POST',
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
