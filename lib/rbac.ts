import { PermissionKey, PermissionMeta, RoleDefinition, RoleKey, User, FieldDiff } from './types';

export const ALL_PERMISSIONS: PermissionMeta[] = [
  // Quotations
  {
    key: 'quotations:read',
    label: 'View Quotations',
    description: 'Read and view price quotations, status, and summaries',
    category: 'Quotations',
  },
  {
    key: 'quotations:create',
    label: 'Create Quotation',
    description: 'Build new quotations with product selection and calculations',
    category: 'Quotations',
  },
  {
    key: 'quotations:update',
    label: 'Edit Quotations',
    description: 'Modify items, quantities, rates, discounts, and terms on existing quotes',
    category: 'Quotations',
  },
  {
    key: 'quotations:delete',
    label: 'Delete Quotations',
    description: 'Permanently remove quotation records from the system',
    category: 'Quotations',
  },
  {
    key: 'quotations:export',
    label: 'Print & Export PDF',
    description: 'Render and print official A4 RMG letterhead quotations',
    category: 'Quotations',
  },
  {
    key: 'quotations:approve',
    label: 'Approve Quotations',
    description: 'Approve commercial proposals and transition quote statuses',
    category: 'Quotations',
  },

  // Products
  {
    key: 'products:read',
    label: 'View Products',
    description: 'Access the flexible packaging laminate product catalogue',
    category: 'Product Catalog',
  },
  {
    key: 'products:create',
    label: 'Add Products',
    description: 'Register new packaging structures, units, rates, and GST slabs',
    category: 'Product Catalog',
  },
  {
    key: 'products:update',
    label: 'Edit Products',
    description: 'Modify laminate specifications, default rates, and toggle status',
    category: 'Product Catalog',
  },
  {
    key: 'products:delete',
    label: 'Delete Products',
    description: 'Remove products from the master catalogue',
    category: 'Product Catalog',
  },

  // Customers
  {
    key: 'customers:read',
    label: 'View Customers',
    description: 'Access buyer directory, contacts, and delivery addresses',
    category: 'Customers',
  },
  {
    key: 'customers:create',
    label: 'Add Customers',
    description: 'Register new corporate buyer accounts and GSTINs',
    category: 'Customers',
  },
  {
    key: 'customers:update',
    label: 'Edit Customers',
    description: 'Modify buyer details, purchase head contacts, and addresses',
    category: 'Customers',
  },
  {
    key: 'customers:delete',
    label: 'Delete Customers',
    description: 'Remove customer accounts from the directory',
    category: 'Customers',
  },

  // Administration & RBAC
  {
    key: 'users:manage',
    label: 'Manage Users',
    description: 'Create, edit, deactivate, and assign roles to company staff',
    category: 'Administration',
  },
  {
    key: 'roles:manage',
    label: 'Configure Roles & RBAC',
    description: 'Modify granular permissions matrix for system roles anytime',
    category: 'Administration',
  },
  {
    key: 'audit:read',
    label: 'View Audit Logs',
    description: 'Inspect full historical audit trail of what was changed, by whom, at IST timestamp',
    category: 'Administration',
  },
  {
    key: 'settings:update',
    label: 'Company Settings',
    description: 'Update official company letterhead information, office addresses, and tax IDs',
    category: 'Administration',
  },
];

// Default permissions map builder
export function buildPermissions(enabledKeys: PermissionKey[]): Record<PermissionKey, boolean> {
  const map: Record<string, boolean> = {};
  for (const perm of ALL_PERMISSIONS) {
    map[perm.key] = enabledKeys.includes(perm.key);
  }
  return map as Record<PermissionKey, boolean>;
}

export function checkPermission(roleKey: RoleKey, permKey: PermissionKey): boolean {
  if (roleKey === 'super_admin') return true;
  const role = DEFAULT_ROLES.find((r) => r.key === roleKey);
  if (!role) return false;
  return !!role.permissions[permKey];
}

// Default initial roles with realistic permissions
export const DEFAULT_ROLES: RoleDefinition[] = [
  {
    key: 'super_admin',
    name: 'Super Admin',
    description: 'Full unconstrained system authority. Can modify all permissions, users, audit trails, and data anytime.',
    isSystem: true,
    permissions: buildPermissions([
      'quotations:read', 'quotations:create', 'quotations:update', 'quotations:delete', 'quotations:export', 'quotations:approve',
      'products:read', 'products:create', 'products:update', 'products:delete',
      'customers:read', 'customers:create', 'customers:update', 'customers:delete',
      'users:manage', 'roles:manage', 'audit:read', 'settings:update',
    ]),
  },
  {
    key: 'admin',
    name: 'Admin',
    description: 'Operations administrator. Full commercial operations, customer management, user onboarding, and audit log access.',
    isSystem: true,
    permissions: buildPermissions([
      'quotations:read', 'quotations:create', 'quotations:update', 'quotations:delete', 'quotations:export', 'quotations:approve',
      'products:read', 'products:create', 'products:update', 'products:delete',
      'customers:read', 'customers:create', 'customers:update', 'customers:delete',
      'users:manage', 'audit:read', 'settings:update',
    ]),
  },
  {
    key: 'manager',
    name: 'Manager',
    description: 'Sales & Accounts Manager. Can create, edit, approve quotations, maintain catalog, and review client accounts.',
    isSystem: true,
    permissions: buildPermissions([
      'quotations:read', 'quotations:create', 'quotations:update', 'quotations:export', 'quotations:approve',
      'products:read', 'products:create', 'products:update',
      'customers:read', 'customers:create', 'customers:update',
      'audit:read',
    ]),
  },
  {
    key: 'executive',
    name: 'Executive',
    description: 'Commercial Pricing Executive. Can draft quotations, look up packaging specs, add customers, and print PDFs.',
    isSystem: true,
    permissions: buildPermissions([
      'quotations:read', 'quotations:create', 'quotations:update', 'quotations:export',
      'products:read',
      'customers:read', 'customers:create', 'customers:update',
    ]),
  },
  {
    key: 'viewer',
    name: 'Read-Only Viewer',
    description: 'Read-only auditor & guest. Can view quotations, products, and customer records. Cannot create, edit, or delete anything.',
    isSystem: true,
    permissions: buildPermissions([
      'quotations:read', 'quotations:export',
      'products:read',
      'customers:read',
      'audit:read',
    ]),
  },
];

// Initial pre-populated users across all roles
export const DEFAULT_USERS: User[] = [
  {
    id: 'user-001',
    name: 'Syed Shakeel',
    email: 'shakeel@rmgflexi.com',
    password: 'admin123',
    role: 'super_admin',
    designation: 'Commercial Managing Director',
    department: 'Executive Board',
    initials: 'SS',
    isActive: true,
    phone: '+91 93905 10245',
    lastLoginIst: '10 Dec 2026, 01:15:20 PM IST',
    createdAt: '2026-10-01T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z',
  },
  {
    id: 'user-002',
    name: 'Ramesh Kumar',
    email: 'ramesh.k@rmgflexi.com',
    password: 'admin123',
    role: 'admin',
    designation: 'Plant & Operations Admin',
    department: 'Commercial Operations',
    initials: 'RK',
    isActive: true,
    phone: '+91 98499 91005',
    lastLoginIst: '09 Dec 2026, 04:30:12 PM IST',
    createdAt: '2026-10-05T09:30:00.000Z',
    updatedAt: '2026-12-08T11:00:00.000Z',
  },
  {
    id: 'user-003',
    name: 'Priya Sharma',
    email: 'priya.sharma@rmgflexi.com',
    password: 'manager123',
    role: 'manager',
    designation: 'Regional Sales Manager',
    department: 'Sales & Business Development',
    initials: 'PS',
    isActive: true,
    phone: '+91 98765 43210',
    lastLoginIst: '09 Dec 2026, 05:45:00 PM IST',
    createdAt: '2026-10-10T10:00:00.000Z',
    updatedAt: '2026-12-07T14:20:00.000Z',
  },
  {
    id: 'user-004',
    name: 'Mohammed Faizan',
    email: 'faizan.m@rmgflexi.com',
    password: 'exec123',
    role: 'executive',
    designation: 'Pricing & Quotation Executive',
    department: 'Commercial Pricing',
    initials: 'MF',
    isActive: true,
    phone: '+91 98111 22334',
    lastLoginIst: '09 Dec 2026, 02:10:45 PM IST',
    createdAt: '2026-10-15T11:00:00.000Z',
    updatedAt: '2026-12-06T16:00:00.000Z',
  },
  {
    id: 'user-005',
    name: 'Ananya Rao',
    email: 'ananya.rao@rmgflexi.com',
    password: 'viewer123',
    role: 'viewer',
    designation: 'Financial Auditor (Read Only)',
    department: 'Internal Audit',
    initials: 'AR',
    isActive: true,
    phone: '+91 97000 88990',
    lastLoginIst: '08 Dec 2026, 11:20:10 AM IST',
    createdAt: '2026-11-01T08:00:00.000Z',
    updatedAt: '2026-12-05T09:00:00.000Z',
  },
];

/**
 * Format Indian Standard Time (IST): UTC+05:30.
 * Example output: "10 Dec 2026, 01:21:45 PM IST"
 */
export function formatIST(dateInput: Date | string | number = new Date()): string {
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return String(dateInput);

  return (
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(d) + ' IST'
  );
}

/**
 * Compute field-level diffs ("what was there and what got replaced")
 */
export function computeFieldDiffs(
  oldObj: Record<string, any>,
  newObj: Record<string, any>,
  fieldLabels: Record<string, string> = {}
): FieldDiff[] {
  const diffs: FieldDiff[] = [];
  const keys = Array.from(new Set([...Object.keys(oldObj || {}), ...Object.keys(newObj || {})]));

  for (const key of keys) {
    if (['updatedAt', 'createdAt', 'id', 'lastLoginIst', 'initials'].includes(key)) continue;

    const oldVal = oldObj?.[key];
    const newVal = newObj?.[key];

    // Simple primitive or JSON equality check
    const isDifferent =
      typeof oldVal === 'object' || typeof newVal === 'object'
        ? JSON.stringify(oldVal) !== JSON.stringify(newVal)
        : oldVal !== newVal;

    if (isDifferent && (oldVal !== undefined || newVal !== undefined)) {
      diffs.push({
        field: key,
        label: fieldLabels[key] || key,
        oldValue: oldVal ?? '—',
        newValue: newVal ?? '—',
      });
    }
  }

  return diffs;
}

/**
 * Helper to check role badge colors
 */
export function getRoleBadgeStyle(role: RoleKey): { bg: string; text: string; border: string } {
  switch (role) {
    case 'super_admin':
      return { bg: 'bg-purple-50 dark:bg-purple-950/60', text: 'text-purple-700 dark:text-purple-300', border: 'border-purple-200 dark:border-purple-800' };
    case 'admin':
      return { bg: 'bg-blue-50 dark:bg-blue-950/60', text: 'text-blue-700 dark:text-blue-300', border: 'border-blue-200 dark:border-blue-800' };
    case 'manager':
      return { bg: 'bg-emerald-50 dark:bg-emerald-950/60', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800' };
    case 'executive':
      return { bg: 'bg-amber-50 dark:bg-amber-950/60', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-800' };
    case 'viewer':
      return { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-700 dark:text-slate-300', border: 'border-slate-200 dark:border-slate-700' };
    default:
      return { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200' };
  }
}
