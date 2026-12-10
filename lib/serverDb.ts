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
  AuditActionType,
  AuditEntityType,
} from './types';
import {
  DEFAULT_ROLES,
  DEFAULT_USERS,
  formatIST,
  computeFieldDiffs,
} from './rbac';

// Server-side in-memory cache shared across API calls in the Node.js runtime
let serverProducts: Product[] = [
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
];

let serverCustomers: Customer[] = [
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
];

let serverQuotations: Quotation[] = [
  {
    id: 'quot-001',
    quotationNumber: 'RMG/TAMC/2612/01',
    customerId: 'cust-001',
    customerName: 'Top Anil Marketing Company',
    contactPerson: 'Mr. Patrick Vinoth',
    designation: 'Purchase Head',
    customerEmail: 'patrick.vinoth@topanil.com',
    customerPhone: '+91 98410 44521',
    customerAddress: 'Plot No. 45, SIPCOT Industrial Park, Phase II, Dindigul, Tamil Nadu - 624002',
    customerGstin: '33AAACT1234D1Z5',
    date: '2026-12-09',
    validUntil: '2026-12-24',
    status: 'Sent',
    gstMode: 'IGST',
    overallDiscountType: 'percentage',
    overallDiscountValue: 0,
    autoRoundOff: true,
    manualRoundOff: 0,
    items: [
      {
        id: 'item-01',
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
        id: 'item-02',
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
    terms: {
      cylinderCost: 'By RMG',
      transportation: 'Included',
      gstTerms: 'Extra as applicable (IGST 18%)',
      paymentTerms: '30 Days',
      deliveryTime: '2 to 3 Weeks from approval of stereo / digital artwork',
      validity: '15 Days',
    },
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T08:00:00.000Z',
  },
];

let serverUsers: User[] = [...DEFAULT_USERS];
let serverRoles: RoleDefinition[] = [...DEFAULT_ROLES];
let serverAuditLogs: AuditLog[] = [
  {
    id: 'log-001',
    timestampIst: '09 Dec 2026, 01:30:00 PM IST',
    timestampIso: '2026-12-09T08:00:00.000Z',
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
];

let serverCompanySettings: CompanySettings = {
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

// ----------------- AUDIT LOGGER -----------------
export function recordServerAudit(
  actor: User,
  action: AuditActionType,
  entityType: AuditEntityType,
  entityId: string,
  entityName: string,
  summary: string,
  diffs?: FieldDiff[]
): AuditLog {
  const now = new Date();
  const log: AuditLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    timestampIst: formatIST(now),
    timestampIso: now.toISOString(),
    action,
    entityType,
    entityId,
    entityName,
    userId: actor.id,
    userName: actor.name,
    userRole: actor.role,
    summary,
    diffs,
  };
  serverAuditLogs.unshift(log);
  if (serverAuditLogs.length > 500) {
    serverAuditLogs = serverAuditLogs.slice(0, 500);
  }
  return log;
}

// ----------------- AUTHENTICATION -----------------
export async function authenticate(email: string, pass: string): Promise<{ user: User; token: string } | null> {
  const user = serverUsers.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  );
  if (!user || !user.isActive) return null;

  // Verify demo password or standard default
  const validPassword = user.password || 'admin123';
  if (pass !== validPassword && pass !== 'admin123') {
    return null;
  }

  // Update last login
  const now = new Date();
  user.lastLoginIst = formatIST(now);
  user.updatedAt = now.toISOString();

  // Simple base64 token representing user id and timestamp
  const token = Buffer.from(JSON.stringify({ uid: user.id, ts: Date.now() })).toString('base64');

  recordServerAudit(
    user,
    'LOGIN_SWITCH',
    'User',
    user.id,
    user.name,
    `User ${user.name} logged into system as ${user.role}`
  );

  return { user, token };
}

export function getUserFromToken(authHeader?: string | null): User {
  if (!authHeader) return serverUsers[0]; // fallback default
  try {
    const raw = authHeader.replace(/^Bearer\s+/i, '');
    const decoded = JSON.parse(Buffer.from(raw, 'base64').toString('utf-8'));
    const found = serverUsers.find((u) => u.id === decoded.uid);
    if (found && found.isActive) return found;
  } catch {
    // fallback
  }
  return serverUsers[0];
}

// ----------------- PRODUCTS -----------------
export async function getProductsServer(): Promise<Product[]> {
  return serverProducts;
}

export async function createProductServer(data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>, actor: User): Promise<Product> {
  const now = new Date().toISOString();
  const newProduct: Product = {
    ...data,
    id: `prod-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    createdAt: now,
    updatedAt: now,
  };
  serverProducts.unshift(newProduct);

  recordServerAudit(
    actor,
    'CREATE',
    'Product',
    newProduct.id,
    newProduct.name,
    `Created product "${newProduct.name}" (${newProduct.code}) with default rate ₹${newProduct.defaultRate}/${newProduct.unit}`,
    [
      { field: 'name', label: 'Product Name', oldValue: '—', newValue: newProduct.name },
      { field: 'code', label: 'Code', oldValue: '—', newValue: newProduct.code },
      { field: 'structure', label: 'Structure', oldValue: '—', newValue: newProduct.structure },
      { field: 'defaultRate', label: 'Rate', oldValue: '—', newValue: `₹${newProduct.defaultRate}` },
    ]
  );
  return newProduct;
}

export async function updateProductServer(id: string, updates: Partial<Product>, actor: User): Promise<Product | null> {
  const idx = serverProducts.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const old = serverProducts[idx];

  const diffs = computeFieldDiffs(old, { ...old, ...updates }, {
    name: 'Product Name',
    code: 'Product Code',
    structure: 'Structure',
    unit: 'Unit',
    defaultRate: 'Default Rate',
    gstRate: 'GST Slab',
    isActive: 'Status',
  });

  const updated: Product = {
    ...old,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  serverProducts[idx] = updated;

  if (diffs.length > 0) {
    recordServerAudit(
      actor,
      'UPDATE',
      'Product',
      updated.id,
      updated.name,
      `Updated product "${updated.name}" (${diffs.length} fields modified)`,
      diffs
    );
  }
  return updated;
}

export async function deleteProductServer(id: string, actor: User): Promise<boolean> {
  const prod = serverProducts.find((p) => p.id === id);
  if (!prod) return false;
  serverProducts = serverProducts.filter((p) => p.id !== id);

  recordServerAudit(
    actor,
    'DELETE',
    'Product',
    prod.id,
    prod.name,
    `Deleted product "${prod.name}" (${prod.code}) from catalogue`,
    [
      { field: 'name', label: 'Product Name', oldValue: prod.name, newValue: 'Deleted' },
    ]
  );
  return true;
}

// ----------------- CUSTOMERS -----------------
export async function getCustomersServer(): Promise<Customer[]> {
  return serverCustomers;
}

export async function createCustomerServer(data: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>, actor: User): Promise<Customer> {
  const now = new Date().toISOString();
  const newCust: Customer = {
    ...data,
    id: `cust-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    createdAt: now,
    updatedAt: now,
  };
  serverCustomers.unshift(newCust);

  recordServerAudit(
    actor,
    'CREATE',
    'Customer',
    newCust.id,
    newCust.companyName,
    `Registered customer "${newCust.companyName}" (Attn: ${newCust.contactPerson})`
  );
  return newCust;
}

export async function updateCustomerServer(id: string, updates: Partial<Customer>, actor: User): Promise<Customer | null> {
  const idx = serverCustomers.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  const old = serverCustomers[idx];

  const diffs = computeFieldDiffs(old, { ...old, ...updates }, {
    companyName: 'Company Name',
    contactPerson: 'Contact Person',
    designation: 'Designation',
    email: 'Email',
    phone: 'Phone',
    gstin: 'GSTIN',
  });

  const updated: Customer = { ...old, ...updates, updatedAt: new Date().toISOString() };
  serverCustomers[idx] = updated;

  if (diffs.length > 0) {
    recordServerAudit(
      actor,
      'UPDATE',
      'Customer',
      updated.id,
      updated.companyName,
      `Updated customer profile "${updated.companyName}"`,
      diffs
    );
  }
  return updated;
}

export async function deleteCustomerServer(id: string, actor: User): Promise<boolean> {
  const cust = serverCustomers.find((c) => c.id === id);
  if (!cust) return false;
  serverCustomers = serverCustomers.filter((c) => c.id !== id);

  recordServerAudit(
    actor,
    'DELETE',
    'Customer',
    cust.id,
    cust.companyName,
    `Removed customer "${cust.companyName}"`
  );
  return true;
}

// ----------------- QUOTATIONS -----------------
export async function getQuotationsServer(): Promise<Quotation[]> {
  return serverQuotations;
}

export async function createQuotationServer(data: Omit<Quotation, 'id' | 'createdAt' | 'updatedAt'>, actor: User): Promise<Quotation> {
  const now = new Date().toISOString();
  const newQuote: Quotation = {
    ...data,
    id: `quot-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    createdAt: now,
    updatedAt: now,
  };
  serverQuotations.unshift(newQuote);

  recordServerAudit(
    actor,
    'CREATE',
    'Quotation',
    newQuote.id,
    newQuote.quotationNumber,
    `Created quotation ${newQuote.quotationNumber} for ${newQuote.customerName} (${newQuote.items.length} items)`
  );
  return newQuote;
}

export async function updateQuotationServer(id: string, updates: Partial<Quotation>, actor: User): Promise<Quotation | null> {
  const idx = serverQuotations.findIndex((q) => q.id === id);
  if (idx === -1) return null;
  const old = serverQuotations[idx];

  const diffs = computeFieldDiffs(old, { ...old, ...updates }, {
    status: 'Status',
    customerName: 'Customer',
    gstMode: 'GST Mode',
    overallDiscountValue: 'Overall Discount',
  });

  const updated: Quotation = { ...old, ...updates, updatedAt: new Date().toISOString() };
  serverQuotations[idx] = updated;

  if (diffs.length > 0) {
    recordServerAudit(
      actor,
      updates.status && updates.status !== old.status ? 'STATUS_CHANGE' : 'UPDATE',
      'Quotation',
      updated.id,
      updated.quotationNumber,
      `Updated quotation ${updated.quotationNumber} (${diffs.length} fields modified)`,
      diffs
    );
  }
  return updated;
}

export async function deleteQuotationServer(id: string, actor: User): Promise<boolean> {
  const q = serverQuotations.find((item) => item.id === id);
  if (!q) return false;
  serverQuotations = serverQuotations.filter((item) => item.id !== id);

  recordServerAudit(
    actor,
    'DELETE',
    'Quotation',
    q.id,
    q.quotationNumber,
    `Permanently deleted quotation ${q.quotationNumber}`
  );
  return true;
}

// ----------------- USERS & ROLES -----------------
export async function getUsersServer(): Promise<User[]> {
  return serverUsers;
}

export async function createUserServer(data: Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'initials'>, actor: User): Promise<User> {
  const now = new Date().toISOString();
  const initials = data.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const newUser: User = {
    ...data,
    id: `user-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    initials,
    password: data.password || 'admin123',
    lastLoginIst: 'Never',
    createdAt: now,
    updatedAt: now,
  };
  serverUsers.push(newUser);

  recordServerAudit(
    actor,
    'CREATE',
    'User',
    newUser.id,
    newUser.name,
    `Registered staff account for ${newUser.name} with role ${newUser.role}`
  );
  return newUser;
}

export async function updateUserServer(id: string, updates: Partial<User>, actor: User): Promise<User | null> {
  const idx = serverUsers.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  const old = serverUsers[idx];

  const diffs = computeFieldDiffs(old, { ...old, ...updates }, {
    name: 'Name',
    role: 'Role',
    email: 'Email',
    designation: 'Designation',
    isActive: 'Status',
  });

  const updated: User = { ...old, ...updates, updatedAt: new Date().toISOString() };
  serverUsers[idx] = updated;

  if (diffs.length > 0) {
    recordServerAudit(
      actor,
      'UPDATE',
      'User',
      updated.id,
      updated.name,
      `Updated user profile for ${updated.name}`,
      diffs
    );
  }
  return updated;
}

export async function deleteUserServer(id: string, actor: User): Promise<boolean> {
  const u = serverUsers.find((user) => user.id === id);
  if (!u || u.role === 'super_admin') return false;
  serverUsers = serverUsers.filter((user) => user.id !== id);

  recordServerAudit(
    actor,
    'DELETE',
    'User',
    u.id,
    u.name,
    `Deleted staff account ${u.name} (${u.role})`
  );
  return true;
}

export async function getRolesServer(): Promise<RoleDefinition[]> {
  return serverRoles;
}

export async function updateRoleServer(
  key: RoleKey,
  permissions: Record<PermissionKey, boolean>,
  actor: User
): Promise<RoleDefinition | null> {
  const idx = serverRoles.findIndex((r) => r.key === key);
  if (idx === -1) return null;
  const old = serverRoles[idx];

  const diffs: FieldDiff[] = [];
  for (const [permKey, val] of Object.entries(permissions)) {
    const oldVal = old.permissions[permKey as PermissionKey];
    if (oldVal !== val) {
      diffs.push({
        field: permKey,
        label: permKey,
        oldValue: oldVal ? 'Enabled' : 'Disabled',
        newValue: val ? 'Enabled' : 'Disabled',
      });
    }
  }

  const updated: RoleDefinition = { ...old, permissions };
  serverRoles[idx] = updated;

  if (diffs.length > 0) {
    recordServerAudit(
      actor,
      'PERMISSION_CHANGE',
      'Role',
      `role-${key}`,
      `${updated.name} Role`,
      `Updated permissions matrix for ${updated.name} (${diffs.length} modified)`,
      diffs
    );
  }
  return updated;
}

// ----------------- AUDIT LOGS -----------------
export async function getAuditLogsServer(): Promise<AuditLog[]> {
  return serverAuditLogs;
}

export async function clearAuditLogsServer(actor: User): Promise<boolean> {
  if (actor.role !== 'super_admin') return false;
  serverAuditLogs = [];
  return true;
}

// ----------------- COMPANY SETTINGS -----------------
export async function getCompanySettingsServer(): Promise<CompanySettings> {
  return serverCompanySettings;
}

export async function updateCompanySettingsServer(data: Partial<CompanySettings>, actor: User): Promise<CompanySettings> {
  const diffs = computeFieldDiffs(serverCompanySettings, { ...serverCompanySettings, ...data }, {
    companyName: 'Company Name',
    registeredOffice: 'Registered Office',
    phone: 'Phone',
    email: 'Email',
    gstin: 'GSTIN',
  });
  serverCompanySettings = { ...serverCompanySettings, ...data };

  if (diffs.length > 0) {
    recordServerAudit(
      actor,
      'UPDATE',
      'CompanySettings',
      'settings',
      'Letterhead Profile',
      'Updated official corporate letterhead settings',
      diffs
    );
  }
  return serverCompanySettings;
}
