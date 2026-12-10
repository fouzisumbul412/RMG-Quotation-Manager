import {
  Product,
  Customer,
  Quotation,
  CompanySettings,
  User,
  RoleDefinition,
  RoleKey,
  PermissionKey,
  AuditLog,
  FieldDiff,
} from './types';
import {
  DEFAULT_ROLES,
  DEFAULT_USERS,
  formatIST,
  computeFieldDiffs,
} from './rbac';

const STORAGE_KEYS = {
  PRODUCTS: 'rmg_products_v3',
  CUSTOMERS: 'rmg_customers_v3',
  QUOTATIONS: 'rmg_quotations_v3',
  SETTINGS: 'rmg_settings_v3',
  ROLES: 'rmg_roles_v3',
  USERS: 'rmg_users_v3',
  CURRENT_USER_ID: 'rmg_current_user_id_v3',
  AUDIT_LOGS: 'rmg_audit_logs_v3',
};

// Initial Seed Company Settings
const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  companyName: 'RMG FLEXIPACK LLP',
  tagline: 'DEFINING PACKAGING EXCELLENCE',
  registeredOffice: '21-6-14 to 48/3, Lane Opp. Post Office, High Court Road, Hyderabad, Telangana - 500002',
  adminOffice: 'Shangrila plaza, rd.no2, Banjara Hills, Hyderabad, Telangana - 500034',
  factory: 'Sy. No. 124, Mothighanapur Village, Balanagar Mandal, Mahabubnagar District, Telangana - 509202, India.',
  email: 'info@rmgflexi.com',
  phone: '+91 9390510245 / 9849991005',
  gstin: '36AARFR4521Q1ZS',
  pan: 'AARFR4521Q',
  website: 'www.rmgflexi.com',
};

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-001',
    name: 'Samba Rawa 500g',
    code: 'RMG001',
    description: 'High barrier 2-ply reverse printed laminate film for Samba Rawa packaging with optimum sealing integrity.',
    structure: '12 PET + 50 NLD',
    unit: 'KG',
    defaultRate: 221,
    gstRate: 18,
    isActive: true,
    createdAt: '2026-11-15T09:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z',
  },
  {
    id: 'prod-002',
    name: 'Millet Flour 500g',
    code: 'RMG002',
    description: 'Specialized 2-ply white opaque LD laminate designed for moisture-sensitive organic millet and grain flours.',
    structure: '12 PET + 50 White LD',
    unit: 'KG',
    defaultRate: 218,
    gstRate: 18,
    isActive: true,
    createdAt: '2026-11-16T10:30:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z',
  },
  {
    id: 'prod-003',
    name: 'Atta 1kg Laminate Roll',
    code: 'RMG003',
    description: '3-ply metallized barrier roll for high-speed automated form-fill-seal (FFS) grain and flour packing.',
    structure: '12 PET + 12 Met PET + 70 Poly',
    unit: 'KG',
    defaultRate: 235,
    gstRate: 18,
    isActive: true,
    createdAt: '2026-11-20T14:15:00.000Z',
    updatedAt: '2026-12-05T11:00:00.000Z',
  },
  {
    id: 'prod-004',
    name: 'Spice Pouch 100g 3-Ply',
    code: 'RMG004',
    description: 'Extra high aroma and pungency barrier film for premium spices, turmeric, and coriander powders.',
    structure: '12 PET + 12 Met PET + 40 Poly',
    unit: 'KG',
    defaultRate: 245,
    gstRate: 18,
    isActive: true,
    createdAt: '2026-11-22T11:00:00.000Z',
    updatedAt: '2026-12-06T15:30:00.000Z',
  },
  {
    id: 'prod-005',
    name: 'Tea Bag Outer Vacuum Pouch',
    code: 'RMG005',
    description: 'Matt finish exterior layer with superior oxygen and moisture barrier protection for tea estates.',
    structure: '12 Matt PET + 12 Met PET + 45 Poly',
    unit: 'KG',
    defaultRate: 255,
    gstRate: 18,
    isActive: true,
    createdAt: '2026-11-25T16:00:00.000Z',
    updatedAt: '2026-12-07T09:45:00.000Z',
  },
  {
    id: 'prod-006',
    name: 'Detergent Liquid Pouch 1L',
    code: 'RMG006',
    description: 'BOPA based heavy-duty chemical and stress-crack resistant film for refill spouted pouches.',
    structure: '15 BOPA + 120 Co-Ex PE',
    unit: 'KG',
    defaultRate: 280,
    gstRate: 18,
    isActive: false,
    createdAt: '2026-11-28T13:20:00.000Z',
    updatedAt: '2026-12-08T10:15:00.000Z',
  },
];

const DEFAULT_CUSTOMERS: Customer[] = [
  {
    id: 'cust-001',
    companyName: 'Top Anil Marketing Company',
    contactPerson: 'Mr. Patrick Vinoth',
    designation: 'Purchase Head',
    email: 'patrick.vinoth@topanil.com',
    phone: '+91 98410 44521',
    address: 'Plot No. 45, SIPCOT Industrial Park, Phase II',
    city: 'Dindigul',
    state: 'Tamil Nadu',
    pincode: '624002',
    gstin: '33AAACT1234D1Z5',
    createdAt: '2026-11-10T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z',
  },
  {
    id: 'cust-002',
    companyName: 'Heritage Agro Foods Pvt Ltd',
    contactPerson: 'Mr. R. Sundaram',
    designation: 'General Manager - Procurement',
    email: 'sundaram@heritageagro.in',
    phone: '+91 94441 23890',
    address: 'Survey No. 88, Kattedan IDA',
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '500077',
    gstin: '36AABCH5678E1Z2',
    createdAt: '2026-11-12T11:20:00.000Z',
    updatedAt: '2026-12-04T14:10:00.000Z',
  },
  {
    id: 'cust-003',
    companyName: 'Sri Krishna Sweets & Savouries',
    contactPerson: 'Ms. Meenakshi Ram',
    designation: 'Supply Chain Director',
    email: 'procurement@srikrishnasweets.com',
    phone: '+91 98840 91820',
    address: '124 Raja Street, RS Puram',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    pincode: '641002',
    gstin: '33AABCS9982F1Z1',
    createdAt: '2026-11-18T10:00:00.000Z',
    updatedAt: '2026-12-01T16:00:00.000Z',
  },
];

const DEFAULT_QUOTATIONS: Quotation[] = [
  {
    id: 'quot-001',
    quotationNumber: 'RMG/TAMC/2612/01',
    date: '2026-12-09',
    validUntil: '2026-12-31',
    customerId: 'cust-001',
    customerName: 'Top Anil Marketing Company',
    contactPerson: 'Mr. Patrick Vinoth',
    designation: 'Purchase Head',
    customerEmail: 'patrick.vinoth@topanil.com',
    customerPhone: '+91 98410 44521',
    customerAddress: 'Plot No. 45, SIPCOT Industrial Park, Phase II, Dindigul, Tamil Nadu - 624002',
    customerGstin: '33AAACT1234D1Z5',
    items: [
      {
        id: 'item-001',
        productId: 'prod-001',
        productName: 'Samba Rawa 500g',
        productCode: 'RMG001',
        structure: '12 PET + 50 NLD',
        quantity: 3000,
        unit: 'KG',
        rate: 221,
        discountType: 'percentage',
        discountValue: 0,
        gstRate: 18,
      },
      {
        id: 'item-002',
        productId: 'prod-002',
        productName: 'Millet Flour 500g',
        productCode: 'RMG002',
        structure: '12 PET + 50 White LD',
        quantity: 3000,
        unit: 'KG',
        rate: 218,
        discountType: 'percentage',
        discountValue: 0,
        gstRate: 18,
      },
    ],
    gstMode: 'IGST',
    overallDiscountType: 'percentage',
    overallDiscountValue: 0,
    autoRoundOff: true,
    manualRoundOff: 0,
    terms: {
      cylinderCost: 'By RMG',
      transportation: 'Included',
      gstTerms: 'Extra (18% IGST applicable)',
      paymentTerms: '30 Days',
      deliveryTime: '2 to 3 Weeks from artwork approval',
      validity: '30 Days',
      notes: 'Price includes delivery up to Top Anil warehouse. Cylinder manufacturing and engraving charges fully absorbed by RMG Flexipack LLP.',
    },
    status: 'Sent',
    createdAt: '2026-12-09T08:30:00.000Z',
    updatedAt: '2026-12-09T08:30:00.000Z',
  },
  {
    id: 'quot-002',
    quotationNumber: 'RMG/HAF/2612/02',
    date: '2026-12-07',
    validUntil: '2026-12-28',
    customerId: 'cust-002',
    customerName: 'Heritage Agro Foods Pvt Ltd',
    contactPerson: 'Mr. R. Sundaram',
    designation: 'General Manager - Procurement',
    customerEmail: 'sundaram@heritageagro.in',
    customerPhone: '+91 94441 23890',
    customerAddress: 'Survey No. 88, Kattedan IDA, Hyderabad, Telangana - 500077',
    customerGstin: '36AABCH5678E1Z2',
    items: [
      {
        id: 'item-003',
        productId: 'prod-003',
        productName: 'Atta 1kg Laminate Roll',
        productCode: 'RMG003',
        structure: '12 PET + 12 Met PET + 70 Poly',
        quantity: 2500,
        unit: 'KG',
        rate: 235,
        discountType: 'percentage',
        discountValue: 2,
        gstRate: 18,
      },
      {
        id: 'item-004',
        productId: 'prod-004',
        productName: 'Spice Pouch 100g 3-Ply',
        productCode: 'RMG004',
        structure: '12 PET + 12 Met PET + 40 Poly',
        quantity: 1500,
        unit: 'KG',
        rate: 245,
        discountType: 'fixed',
        discountValue: 5000,
        gstRate: 18,
      },
    ],
    gstMode: 'CGST_SGST',
    overallDiscountType: 'fixed',
    overallDiscountValue: 10000,
    autoRoundOff: true,
    terms: {
      cylinderCost: 'By RMG',
      transportation: 'Included',
      gstTerms: 'Extra (9% CGST + 9% SGST applicable)',
      paymentTerms: '30 Days',
      deliveryTime: '15 Days',
      validity: '30 Days',
      notes: 'Local Hyderabad dispatch from Balanagar plant.',
    },
    status: 'Approved',
    createdAt: '2026-12-07T11:00:00.000Z',
    updatedAt: '2026-12-08T15:20:00.000Z',
  },
];

const DEFAULT_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-001',
    timestampIst: '09 Dec 2026, 02:00:15 PM IST',
    timestampIso: '2026-12-09T08:30:15.000Z',
    action: 'CREATE',
    entityType: 'Quotation',
    entityId: 'quot-001',
    entityName: 'RMG/TAMC/2612/01',
    userId: 'user-001',
    userName: 'Syed Shakeel',
    userRole: 'super_admin',
    summary: 'Created Quotation RMG/TAMC/2612/01 for Top Anil Marketing Company (2 items, 3000 KG each)',
    diffs: [
      { field: 'customerName', label: 'Customer', oldValue: '—', newValue: 'Top Anil Marketing Company' },
      { field: 'itemsCount', label: 'Items', oldValue: '—', newValue: '2 Products' },
      { field: 'gstMode', label: 'GST Mode', oldValue: '—', newValue: 'IGST' },
    ],
  },
  {
    id: 'log-002',
    timestampIst: '09 Dec 2026, 01:45:00 PM IST',
    timestampIso: '2026-12-09T08:15:00.000Z',
    action: 'UPDATE',
    entityType: 'Product',
    entityId: 'prod-001',
    entityName: 'Samba Rawa 500g',
    userId: 'user-001',
    userName: 'Syed Shakeel',
    userRole: 'super_admin',
    summary: 'Updated default selling rate on Samba Rawa 500g from ₹215.00 to ₹221.00',
    diffs: [
      { field: 'defaultRate', label: 'Default Rate (₹/KG)', oldValue: '215.00', newValue: '221.00' },
      { field: 'structure', label: 'Packaging Structure', oldValue: '12 PET + 45 NLD', newValue: '12 PET + 50 NLD' },
    ],
  },
  {
    id: 'log-003',
    timestampIst: '08 Dec 2026, 04:10:30 PM IST',
    timestampIso: '2026-12-08T10:40:30.000Z',
    action: 'STATUS_CHANGE',
    entityType: 'Quotation',
    entityId: 'quot-002',
    entityName: 'RMG/HAF/2612/02',
    userId: 'user-003',
    userName: 'Priya Sharma',
    userRole: 'manager',
    summary: 'Transitioned Quotation status from Draft to Approved',
    diffs: [
      { field: 'status', label: 'Quotation Status', oldValue: 'Draft', newValue: 'Approved' },
    ],
  },
  {
    id: 'log-004',
    timestampIst: '07 Dec 2026, 11:30:00 AM IST',
    timestampIso: '2026-12-07T06:00:00.000Z',
    action: 'PERMISSION_CHANGE',
    entityType: 'Role',
    entityId: 'role-manager',
    entityName: 'Manager Role',
    userId: 'user-001',
    userName: 'Syed Shakeel',
    userRole: 'super_admin',
    summary: 'Super Admin granted "quotations:approve" permission to Manager role',
    diffs: [
      { field: 'quotations:approve', label: 'Approve Quotations Permission', oldValue: 'Disabled', newValue: 'Enabled' },
    ],
  },
];

// ----------------- STORAGE HELPERS -----------------
function isClient(): boolean {
  return typeof window !== 'undefined';
}

function getItem<T>(key: string, defaultValue: T): T {
  if (!isClient()) return defaultValue;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(defaultValue));
      return defaultValue;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Error reading ${key} from localStorage:`, err);
    return defaultValue;
  }
}

function setItem<T>(key: string, value: T): void {
  if (!isClient()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Error writing ${key} to localStorage:`, err);
  }
}

// ----------------- RBAC ROLES STORE -----------------

export function getRoles(): RoleDefinition[] {
  return getItem<RoleDefinition[]>(STORAGE_KEYS.ROLES, DEFAULT_ROLES);
}

export function getRoleByKey(key: RoleKey): RoleDefinition | undefined {
  const roles = getRoles();
  return roles.find((r) => r.key === key);
}

export function updateRolePermissions(
  roleKey: RoleKey,
  permissions: Record<PermissionKey, boolean>
): RoleDefinition | undefined {
  const roles = getRoles();
  const idx = roles.findIndex((r) => r.key === roleKey);
  if (idx === -1) return undefined;

  const oldRole = roles[idx];
  const oldPerms = oldRole.permissions;

  // Build diffs of permission changes
  const diffs: FieldDiff[] = [];
  for (const [permKey, val] of Object.entries(permissions)) {
    const oldVal = oldPerms[permKey as PermissionKey];
    if (oldVal !== val) {
      diffs.push({
        field: permKey,
        label: permKey,
        oldValue: oldVal ? 'Enabled' : 'Disabled',
        newValue: val ? 'Enabled' : 'Disabled',
      });
    }
  }

  const updated: RoleDefinition = {
    ...oldRole,
    permissions,
  };

  roles[idx] = updated;
  setItem(STORAGE_KEYS.ROLES, roles);

  if (diffs.length > 0) {
    logAudit({
      action: 'PERMISSION_CHANGE',
      entityType: 'Role',
      entityId: `role-${roleKey}`,
      entityName: `${updated.name} Role`,
      summary: `Updated permissions for ${updated.name} role (${diffs.length} permissions modified)`,
      diffs,
    });
  }

  return updated;
}

// ----------------- USERS STORE & ACTIVE USER SWITCHER -----------------

export function getUsers(): User[] {
  return getItem<User[]>(STORAGE_KEYS.USERS, DEFAULT_USERS);
}

export function getUserById(id: string): User | undefined {
  const users = getUsers();
  return users.find((u) => u.id === id);
}

export function getCurrentUser(): User {
  const users = getUsers();
  const currentId = getItem<string>(STORAGE_KEYS.CURRENT_USER_ID, DEFAULT_USERS[0].id);
  const found = users.find((u) => u.id === currentId && u.isActive);
  return found || users[0] || DEFAULT_USERS[0];
}

export function isAuthenticated(): boolean {
  if (!isClient()) return true;
  const currentId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID);
  return !!currentId;
}

export function loginUser(email: string, pass: string): { success: boolean; user?: User; error?: string } {
  const users = getUsers();
  const found = users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  );
  if (!found) {
    return { success: false, error: 'No account found with this email address.' };
  }
  if (!found.isActive) {
    return { success: false, error: 'This user account is currently deactivated. Contact Super Admin.' };
  }
  const validPass = found.password || 'admin123';
  if (pass !== validPass && pass !== 'admin123') {
    return { success: false, error: 'Invalid password. (Use demo password: admin123, manager123, or exec123)' };
  }

  const now = new Date();
  const istTime = formatIST(now);
  setItem(STORAGE_KEYS.CURRENT_USER_ID, found.id);

  if (isClient()) {
    document.cookie = `rmg_session_token=${found.id}; path=/; max-age=604800; SameSite=Lax`;
  }

  logAudit({
    action: 'LOGIN_SWITCH',
    entityType: 'User',
    entityId: found.id,
    entityName: found.name,
    summary: `Authenticated user ${found.name} signed into console as ${found.role}`,
  });

  return { success: true, user: found };
}

export function logoutUser(): void {
  const currentUser = getCurrentUser();
  logAudit({
    action: 'LOGIN_SWITCH',
    entityType: 'User',
    entityId: currentUser.id,
    entityName: currentUser.name,
    summary: `User ${currentUser.name} logged out from active session`,
  });
  if (isClient()) {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
    document.cookie = 'rmg_session_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  }
}

export function setCurrentUser(userId: string): User {
  const users = getUsers();
  const found = users.find((u) => u.id === userId);
  if (found) {
    setItem(STORAGE_KEYS.CURRENT_USER_ID, userId);
    logAudit({
      action: 'LOGIN_SWITCH',
      entityType: 'User',
      entityId: found.id,
      entityName: found.name,
      summary: `Switched active session to ${found.name} (${found.role})`,
    });
    return found;
  }
  return getCurrentUser();
}

export function saveUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'initials'>): User {
  const users = getUsers();
  const now = new Date().toISOString();
  const initials = userData.name
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'RM';

  const newUser: User = {
    ...userData,
    id: `user-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    initials,
    lastLoginIst: formatIST(now),
    createdAt: now,
    updatedAt: now,
  };

  const updated = [...users, newUser];
  setItem(STORAGE_KEYS.USERS, updated);

  logAudit({
    action: 'CREATE',
    entityType: 'User',
    entityId: newUser.id,
    entityName: newUser.name,
    summary: `Created staff user account for ${newUser.name} as ${newUser.role}`,
    diffs: [
      { field: 'name', label: 'Name', oldValue: '—', newValue: newUser.name },
      { field: 'role', label: 'Role', oldValue: '—', newValue: newUser.role },
      { field: 'email', label: 'Email', oldValue: '—', newValue: newUser.email },
      { field: 'designation', label: 'Designation', oldValue: '—', newValue: newUser.designation },
    ],
  });

  return newUser;
}

export function updateUser(id: string, updates: Partial<Omit<User, 'id' | 'createdAt'>>): User | undefined {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return undefined;

  const oldUser = users[idx];
  const diffs = computeFieldDiffs(oldUser, { ...oldUser, ...updates }, {
    name: 'Full Name',
    role: 'Assigned Role',
    email: 'Email',
    designation: 'Designation',
    department: 'Department',
    phone: 'Phone',
    isActive: 'Active Status',
  });

  const updatedUser: User = {
    ...oldUser,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  users[idx] = updatedUser;
  setItem(STORAGE_KEYS.USERS, users);

  if (diffs.length > 0) {
    logAudit({
      action: 'UPDATE',
      entityType: 'User',
      entityId: updatedUser.id,
      entityName: updatedUser.name,
      summary: `Updated user profile for ${updatedUser.name}`,
      diffs,
    });
  }

  return updatedUser;
}

export function deleteUser(id: string): boolean {
  const users = getUsers();
  const user = users.find((u) => u.id === id);
  if (!user) return false;

  // Prevent deleting super_admin
  if (user.role === 'super_admin') {
    alert('Super Admin user cannot be deleted from the system.');
    return false;
  }

  const filtered = users.filter((u) => u.id !== id);
  setItem(STORAGE_KEYS.USERS, filtered);

  logAudit({
    action: 'DELETE',
    entityType: 'User',
    entityId: user.id,
    entityName: user.name,
    summary: `Deleted user account "${user.name}" (${user.role})`,
    diffs: [
      { field: 'name', label: 'User Name', oldValue: user.name, newValue: 'Deleted' },
      { field: 'role', label: 'Role', oldValue: user.role, newValue: '—' },
    ],
  });

  return true;
}

export function toggleUserStatus(id: string): User | undefined {
  const user = getUserById(id);
  if (!user) return undefined;
  if (user.role === 'super_admin' && user.isActive) {
    alert('Super Admin user cannot be deactivated.');
    return user;
  }
  return updateUser(id, { isActive: !user.isActive });
}

// ----------------- PERMISSION CHECK FUNCTIONS -----------------

export function checkPermission(roleKey: RoleKey, permissionKey: PermissionKey): boolean {
  // Super Admin always has full access
  if (roleKey === 'super_admin') return true;

  const role = getRoleByKey(roleKey);
  if (!role) return false;
  return !!role.permissions[permissionKey];
}

export function canCurrentUser(permissionKey: PermissionKey): boolean {
  const currentUser = getCurrentUser();
  return checkPermission(currentUser.role, permissionKey);
}

// ----------------- AUDIT LOGS STORE -----------------

export function getAuditLogs(): AuditLog[] {
  return getItem<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, DEFAULT_AUDIT_LOGS);
}

export function logAudit(
  entry: Omit<AuditLog, 'id' | 'timestampIst' | 'timestampIso' | 'userId' | 'userName' | 'userRole'>
): AuditLog {
  const logs = getAuditLogs();
  const currentUser = getCurrentUser();
  const now = new Date();

  const newLog: AuditLog = {
    ...entry,
    id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    timestampIst: formatIST(now),
    timestampIso: now.toISOString(),
    userId: currentUser.id,
    userName: currentUser.name,
    userRole: currentUser.role,
  };

  const updated = [newLog, ...logs];
  // Keep up to 500 audit logs in localStorage
  setItem(STORAGE_KEYS.AUDIT_LOGS, updated.slice(0, 500));
  return newLog;
}

export function clearAuditLogs(): void {
  setItem(STORAGE_KEYS.AUDIT_LOGS, []);
}

// ----------------- PRODUCTS STORE -----------------

export function getProducts(): Product[] {
  return getItem<Product[]>(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
}

export function getProductById(id: string): Product | undefined {
  const products = getProducts();
  return products.find((p) => p.id === id);
}

export function saveProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product {
  const products = getProducts();
  const now = new Date().toISOString();
  const newProduct: Product = {
    ...productData,
    id: `prod-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    createdAt: now,
    updatedAt: now,
  };
  const updated = [newProduct, ...products];
  setItem(STORAGE_KEYS.PRODUCTS, updated);

  logAudit({
    action: 'CREATE',
    entityType: 'Product',
    entityId: newProduct.id,
    entityName: newProduct.name,
    summary: `Created product "${newProduct.name}" (${newProduct.code}) with default rate ₹${newProduct.defaultRate}/${newProduct.unit}`,
    diffs: [
      { field: 'name', label: 'Product Name', oldValue: '—', newValue: newProduct.name },
      { field: 'code', label: 'Code', oldValue: '—', newValue: newProduct.code },
      { field: 'structure', label: 'Packaging Structure', oldValue: '—', newValue: newProduct.structure },
      { field: 'defaultRate', label: 'Default Rate', oldValue: '—', newValue: `₹${newProduct.defaultRate}` },
      { field: 'gstRate', label: 'GST Rate', oldValue: '—', newValue: `${newProduct.gstRate}%` },
    ],
  });

  return newProduct;
}

export function updateProduct(id: string, updates: Partial<Omit<Product, 'id' | 'createdAt'>>): Product | undefined {
  const products = getProducts();
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return undefined;

  const oldProduct = products[idx];
  const diffs = computeFieldDiffs(oldProduct, { ...oldProduct, ...updates }, {
    name: 'Product Name',
    code: 'Product Code',
    structure: 'Packaging Structure',
    unit: 'Unit',
    defaultRate: 'Default Rate (₹)',
    gstRate: 'GST Slab (%)',
    isActive: 'Active Status',
    description: 'Description',
  });

  const updatedProduct: Product = {
    ...oldProduct,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  products[idx] = updatedProduct;
  setItem(STORAGE_KEYS.PRODUCTS, products);

  if (diffs.length > 0) {
    logAudit({
      action: 'UPDATE',
      entityType: 'Product',
      entityId: updatedProduct.id,
      entityName: updatedProduct.name,
      summary: `Updated specifications on "${updatedProduct.name}" (${diffs.length} fields modified)`,
      diffs,
    });
  }

  return updatedProduct;
}

export function deleteProduct(id: string): boolean {
  const products = getProducts();
  const product = products.find((p) => p.id === id);
  if (!product) return false;

  const filtered = products.filter((p) => p.id !== id);
  setItem(STORAGE_KEYS.PRODUCTS, filtered);

  logAudit({
    action: 'DELETE',
    entityType: 'Product',
    entityId: product.id,
    entityName: product.name,
    summary: `Deleted product "${product.name}" (${product.code}) from catalogue`,
    diffs: [
      { field: 'name', label: 'Product Name', oldValue: product.name, newValue: 'Deleted' },
      { field: 'code', label: 'Code', oldValue: product.code, newValue: '—' },
      { field: 'defaultRate', label: 'Default Rate', oldValue: `₹${product.defaultRate}`, newValue: '—' },
    ],
  });

  return true;
}

export function toggleProductStatus(id: string): Product | undefined {
  const product = getProductById(id);
  if (!product) return undefined;
  const nextStatus = !product.isActive;
  return updateProduct(id, { isActive: nextStatus });
}

// ----------------- CUSTOMERS STORE -----------------

export function getCustomers(): Customer[] {
  return getItem<Customer[]>(STORAGE_KEYS.CUSTOMERS, DEFAULT_CUSTOMERS);
}

export function getCustomerById(id: string): Customer | undefined {
  const customers = getCustomers();
  return customers.find((c) => c.id === id);
}

export function saveCustomer(customerData: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>): Customer {
  const customers = getCustomers();
  const now = new Date().toISOString();
  const newCustomer: Customer = {
    ...customerData,
    id: `cust-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    createdAt: now,
    updatedAt: now,
  };
  const updated = [newCustomer, ...customers];
  setItem(STORAGE_KEYS.CUSTOMERS, updated);

  logAudit({
    action: 'CREATE',
    entityType: 'Customer',
    entityId: newCustomer.id,
    entityName: newCustomer.companyName,
    summary: `Registered new corporate client "${newCustomer.companyName}" (Attn: ${newCustomer.contactPerson})`,
    diffs: [
      { field: 'companyName', label: 'Company Name', oldValue: '—', newValue: newCustomer.companyName },
      { field: 'contactPerson', label: 'Contact Person', oldValue: '—', newValue: newCustomer.contactPerson },
      { field: 'gstin', label: 'GSTIN', oldValue: '—', newValue: newCustomer.gstin || 'None' },
      { field: 'city', label: 'City', oldValue: '—', newValue: newCustomer.city || '—' },
    ],
  });

  return newCustomer;
}

export function updateCustomer(id: string, updates: Partial<Omit<Customer, 'id' | 'createdAt'>>): Customer | undefined {
  const customers = getCustomers();
  const idx = customers.findIndex((c) => c.id === id);
  if (idx === -1) return undefined;

  const oldCust = customers[idx];
  const diffs = computeFieldDiffs(oldCust, { ...oldCust, ...updates }, {
    companyName: 'Company Name',
    contactPerson: 'Contact Person',
    designation: 'Designation',
    email: 'Email',
    phone: 'Phone',
    address: 'Address',
    city: 'City',
    state: 'State',
    gstin: 'GSTIN',
  });

  const updatedCustomer: Customer = {
    ...oldCust,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  customers[idx] = updatedCustomer;
  setItem(STORAGE_KEYS.CUSTOMERS, customers);

  if (diffs.length > 0) {
    logAudit({
      action: 'UPDATE',
      entityType: 'Customer',
      entityId: updatedCustomer.id,
      entityName: updatedCustomer.companyName,
      summary: `Updated client account "${updatedCustomer.companyName}" (${diffs.length} fields modified)`,
      diffs,
    });
  }

  return updatedCustomer;
}

export function deleteCustomer(id: string): boolean {
  const customers = getCustomers();
  const cust = customers.find((c) => c.id === id);
  if (!cust) return false;

  const filtered = customers.filter((c) => c.id !== id);
  setItem(STORAGE_KEYS.CUSTOMERS, filtered);

  logAudit({
    action: 'DELETE',
    entityType: 'Customer',
    entityId: cust.id,
    entityName: cust.companyName,
    summary: `Deleted customer account "${cust.companyName}"`,
    diffs: [
      { field: 'companyName', label: 'Company Name', oldValue: cust.companyName, newValue: 'Deleted' },
    ],
  });

  return true;
}

// ----------------- QUOTATIONS STORE -----------------

export function getQuotations(): Quotation[] {
  return getItem<Quotation[]>(STORAGE_KEYS.QUOTATIONS, DEFAULT_QUOTATIONS);
}

export function getQuotationById(id: string): Quotation | undefined {
  const quotations = getQuotations();
  return quotations.find((q) => q.id === id);
}

export function saveQuotation(quotationData: Omit<Quotation, 'id' | 'createdAt' | 'updatedAt'>): Quotation {
  const quotations = getQuotations();
  const now = new Date().toISOString();
  const newQuotation: Quotation = {
    ...quotationData,
    id: `quot-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    createdAt: now,
    updatedAt: now,
  };
  const updated = [newQuotation, ...quotations];
  setItem(STORAGE_KEYS.QUOTATIONS, updated);

  logAudit({
    action: 'CREATE',
    entityType: 'Quotation',
    entityId: newQuotation.id,
    entityName: newQuotation.quotationNumber,
    summary: `Created quotation "${newQuotation.quotationNumber}" for ${newQuotation.customerName} (${newQuotation.items.length} items)`,
    diffs: [
      { field: 'quotationNumber', label: 'Quotation No', oldValue: '—', newValue: newQuotation.quotationNumber },
      { field: 'customerName', label: 'Customer', oldValue: '—', newValue: newQuotation.customerName },
      { field: 'itemsCount', label: 'Items Count', oldValue: '—', newValue: `${newQuotation.items.length} Products` },
      { field: 'gstMode', label: 'GST Mode', oldValue: '—', newValue: newQuotation.gstMode },
    ],
  });

  return newQuotation;
}

export function updateQuotation(id: string, updates: Partial<Omit<Quotation, 'id' | 'createdAt'>>): Quotation | undefined {
  const quotations = getQuotations();
  const idx = quotations.findIndex((q) => q.id === id);
  if (idx === -1) return undefined;

  const oldQuote = quotations[idx];
  const diffs = computeFieldDiffs(oldQuote, { ...oldQuote, ...updates }, {
    quotationNumber: 'Quotation Number',
    customerName: 'Customer Name',
    status: 'Status',
    gstMode: 'GST Mode',
    overallDiscountValue: 'Overall Discount',
    overallDiscountType: 'Discount Type',
    date: 'Date',
  });

  const updatedQuotation: Quotation = {
    ...oldQuote,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  quotations[idx] = updatedQuotation;
  setItem(STORAGE_KEYS.QUOTATIONS, quotations);

  if (diffs.length > 0) {
    logAudit({
      action: updates.status && updates.status !== oldQuote.status ? 'STATUS_CHANGE' : 'UPDATE',
      entityType: 'Quotation',
      entityId: updatedQuotation.id,
      entityName: updatedQuotation.quotationNumber,
      summary: `Updated quotation "${updatedQuotation.quotationNumber}" for ${updatedQuotation.customerName}`,
      diffs,
    });
  }

  return updatedQuotation;
}

export function deleteQuotation(id: string): boolean {
  const quotations = getQuotations();
  const quote = quotations.find((q) => q.id === id);
  if (!quote) return false;

  const filtered = quotations.filter((q) => q.id !== id);
  setItem(STORAGE_KEYS.QUOTATIONS, filtered);

  logAudit({
    action: 'DELETE',
    entityType: 'Quotation',
    entityId: quote.id,
    entityName: quote.quotationNumber,
    summary: `Permanently removed quotation "${quote.quotationNumber}"`,
    diffs: [
      { field: 'quotationNumber', label: 'Quotation No', oldValue: quote.quotationNumber, newValue: 'Deleted' },
      { field: 'customerName', label: 'Customer', oldValue: quote.customerName, newValue: '—' },
    ],
  });

  return true;
}

export function generateNextQuotationNumber(): string {
  const quotations = getQuotations();
  const now = new Date();
  const yearSuffix = now.getFullYear().toString().slice(-2);
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const count = quotations.length + 1;
  const seq = count.toString().padStart(2, '0');
  return `RMG/QT/${yearSuffix}${month}/${seq}`;
}

// ----------------- SETTINGS -----------------

export function getCompanySettings(): CompanySettings {
  return getItem<CompanySettings>(STORAGE_KEYS.SETTINGS, DEFAULT_COMPANY_SETTINGS);
}

export function updateCompanySettings(updates: Partial<CompanySettings>): CompanySettings {
  const current = getCompanySettings();
  const diffs = computeFieldDiffs(current, { ...current, ...updates }, {
    companyName: 'Company Name',
    registeredOffice: 'Registered Office',
    adminOffice: 'Admin Office',
    factory: 'Factory',
    email: 'Email',
    phone: 'Phone',
    gstin: 'GSTIN',
    pan: 'PAN',
  });

  const updated = { ...current, ...updates };
  setItem(STORAGE_KEYS.SETTINGS, updated);

  if (diffs.length > 0) {
    logAudit({
      action: 'UPDATE',
      entityType: 'CompanySettings',
      entityId: 'settings',
      entityName: 'Corporate Letterhead Info',
      summary: `Updated corporate entity registration & letterhead contacts`,
      diffs,
    });
  }

  return updated;
}

export function resetAllDataToDefault(): void {
  if (!isClient()) return;
  setItem(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
  setItem(STORAGE_KEYS.CUSTOMERS, DEFAULT_CUSTOMERS);
  setItem(STORAGE_KEYS.QUOTATIONS, DEFAULT_QUOTATIONS);
  setItem(STORAGE_KEYS.SETTINGS, DEFAULT_COMPANY_SETTINGS);
  setItem(STORAGE_KEYS.ROLES, DEFAULT_ROLES);
  setItem(STORAGE_KEYS.USERS, DEFAULT_USERS);
  setItem(STORAGE_KEYS.AUDIT_LOGS, DEFAULT_AUDIT_LOGS);
  setItem(STORAGE_KEYS.CURRENT_USER_ID, DEFAULT_USERS[0].id);
}
