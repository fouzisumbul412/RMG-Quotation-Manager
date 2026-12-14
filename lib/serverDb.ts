import { Prisma } from '@prisma/client';
import {
  AuditActionType,
  AuditEntityType,
  AuditLog,
  CompanySettings,
  Customer,
  FieldDiff,
  PermissionKey,
  Product,
  Quotation,
  RoleDefinition,
  RoleKey,
  User,
} from './types';
import { formatIST, computeFieldDiffs, ALL_PERMISSIONS, DEFAULT_ROLES } from './rbac';
import { prisma } from './prisma';
import { hashPassword, verifyPassword } from './password';
import { createSessionToken, verifySessionToken } from './sessionToken';

type DbUser = Prisma.UserGetPayload<Record<string, never>>;
type DbQuotation = Prisma.QuotationGetPayload<{ include: { items: true } }>;

export class DuplicateProductCodeError extends Error {
  constructor() {
    super('This product code/SKU already exists. Please enter a unique code.');
    this.name = 'DuplicateProductCodeError';
  }
}

function isProductCodeConstraintError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002' &&
    (Array.isArray(error.meta?.target)
      ? error.meta.target.includes('code')
      : String(error.meta?.target || '').includes('code'));
}

function toUser(user: DbUser): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    designation: user.designation,
    department: user.department,
    initials: user.initials,
    isActive: user.isActive,
    phone: user.phone ?? undefined,
    lastLoginIst: user.lastLoginIst ?? 'Never',
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

function toProduct(product: Prisma.ProductGetPayload<Record<string, never>>): Product {
  return {
    ...product,
    description: product.description ?? undefined,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

function toCustomer(customer: Prisma.CustomerGetPayload<Record<string, never>>): Customer {
  return {
    ...customer,
    email: customer.email ?? undefined,
    phone: customer.phone ?? undefined,
    address: customer.address ?? undefined,
    city: customer.city ?? undefined,
    state: customer.state ?? undefined,
    pincode: customer.pincode ?? undefined,
    gstin: customer.gstin ?? undefined,
    createdAt: customer.createdAt.toISOString(),
    updatedAt: customer.updatedAt.toISOString(),
  };
}

function toQuotation(quotation: DbQuotation): Quotation {
  return {
    id: quotation.id,
    quotationNumber: quotation.quotationNumber,
    date: quotation.date,
    validUntil: quotation.validUntil ?? undefined,
    customerId: quotation.customerId ?? undefined,
    customerName: quotation.customerName,
    contactPerson: quotation.contactPerson ?? '',
    designation: quotation.designation ?? '',
    customerEmail: quotation.email ?? undefined,
    customerPhone: quotation.phone ?? undefined,
    customerAddress: quotation.address ?? undefined,
    customerGstin: quotation.gstin ?? undefined,
    items: quotation.items.map((item) => ({
      id: item.id,
      productId: item.productId ?? undefined,
      productName: item.productName,
      productCode: item.productCode ?? undefined,
      structure: item.structure,
      quantity: item.quantity,
      unit: item.unit,
      rate: item.rate,
      discountType: item.discountType,
      discountValue: item.discountValue,
      gstRate: item.gstRate,
    })),
    gstMode: quotation.gstMode,
    overallDiscountType: quotation.overallDiscountType,
    overallDiscountValue: quotation.overallDiscountValue,
    autoRoundOff: quotation.autoRoundOff,
    manualRoundOff: quotation.manualRoundOff,
    terms: {
      cylinderCost: quotation.cylinderCost,
      transportation: quotation.transportation,
      gstTerms: quotation.gstTerms,
      paymentTerms: quotation.paymentTerms,
      deliveryTime: quotation.deliveryTime ?? undefined,
      validity: quotation.validity ?? undefined,
      notes: quotation.notes ?? undefined,
    },
    status: quotation.status === 'Rejected' ? 'Declined' : quotation.status,
    createdAt: quotation.createdAt.toISOString(),
    updatedAt: quotation.updatedAt.toISOString(),
  };
}

function toRole(role: Prisma.RoleGetPayload<Record<string, never>>): RoleDefinition {
  const permissions: Record<PermissionKey, boolean> = Object.fromEntries(
    ALL_PERMISSIONS.map(({ key }) => [
      key,
      typeof role.permissions === 'object' &&
        role.permissions !== null &&
        !Array.isArray(role.permissions) &&
        Boolean(role.permissions[key]),
    ])
  ) as Record<PermissionKey, boolean>;

  return {
    key: role.key,
    name: role.name,
    description: role.description,
    isSystem: role.isSystem,
    permissions,
  };
}

function toAuditLog(log: Prisma.AuditLogGetPayload<Record<string, never>>): AuditLog {
  return {
    id: log.id,
    timestampIst: log.timestampIst,
    timestampIso: log.timestampIso.toISOString(),
    action: log.action,
    entityType: log.entityType as AuditEntityType,
    entityId: log.entityId,
    entityName: log.entityName,
    userId: log.userId ?? '',
    userName: log.userName,
    userRole: log.userRole as RoleKey,
    summary: log.summary,
    diffs: Array.isArray(log.diffs) ? (log.diffs as unknown as FieldDiff[]) : undefined,
  };
}

function quoteItemInput(item: Quotation['items'][number]) {
  return {
    productId: item.productId || null,
    productName: item.productName,
    productCode: item.productCode ?? null,
    structure: item.structure,
    quantity: item.quantity,
    unit: item.unit,
    rate: item.rate,
    discountType: item.discountType,
    discountValue: item.discountValue,
    gstRate: item.gstRate,
  };
}

async function recordServerAudit(
  actor: User,
  action: AuditActionType,
  entityType: AuditEntityType,
  entityId: string,
  entityName: string,
  summary: string,
  diffs?: FieldDiff[]
): Promise<void> {
  await prisma.auditLog.create({
    data: {
      timestampIst: formatIST(),
      action,
      entityType,
      entityId,
      entityName,
      userId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      summary,
      diffs: diffs as Prisma.InputJsonValue | undefined,
    },
  });
}

export async function authenticate(
  email: string,
  password: string
): Promise<{ user: User; token: string } | null> {
  const record = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  });
  if (!record || !record.isActive || !verifyPassword(password, record.passwordHash)) return null;

  const lastLoginIst = formatIST();
  const updated = await prisma.user.update({
    where: { id: record.id },
    data: { lastLoginIst },
  });
  const user = toUser(updated);
  const token = createSessionToken(user.id);
  await recordServerAudit(
    user,
    'LOGIN_SWITCH',
    'User',
    user.id,
    user.name,
    `User ${user.name} logged into system as ${user.role}`
  );
  return { user, token };
}

export async function getUserFromToken(authHeader?: string | null): Promise<User | null> {
  if (!authHeader) return null;
  const token = authHeader.replace(/^Bearer\s+/i, '');
  const session = verifySessionToken(token);
  if (!session) return null;
  const user = await prisma.user.findUnique({ where: { id: session.uid } });
  return user?.isActive ? toUser(user) : null;
}

export async function getRequestActor(request: {
  headers: { get(name: string): string | null };
  cookies: { get(name: string): { value: string } | undefined };
}): Promise<User | null> {
  const token = request.headers.get('authorization') || request.cookies.get('rmg_session_token')?.value;
  return getUserFromToken(token);
}

export async function hasPermission(role: RoleKey, permission: PermissionKey): Promise<boolean> {
  const definition = await prisma.role.findUnique({ where: { key: role } });
  if (!definition) return role === 'super_admin';
  return toRole(definition).permissions[permission];
}

export async function getProductsServer(): Promise<Product[]> {
  const products = await prisma.product.findMany({ orderBy: { createdAt: 'desc' } });
  return products.map(toProduct);
}

export async function createProductServer(
  data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
  actor: User
): Promise<Product> {
  const normalizedData = { ...data, code: data.code.trim().toUpperCase() };
  const existing = await prisma.product.findFirst({
    where: { code: { equals: normalizedData.code, mode: 'insensitive' } },
    select: { id: true },
  });
  if (existing) throw new DuplicateProductCodeError();

  let created: Prisma.ProductGetPayload<Record<string, never>>;
  try {
    created = await prisma.product.create({ data: normalizedData });
  } catch (error) {
    if (isProductCodeConstraintError(error)) throw new DuplicateProductCodeError();
    throw error;
  }
  const product = toProduct(created);
  await recordServerAudit(
    actor,
    'CREATE',
    'Product',
    product.id,
    product.name,
    `Created product "${product.name}" (${product.code}) with default rate ₹${product.defaultRate}/${product.unit}`,
    [
      { field: 'name', label: 'Product Name', oldValue: '—', newValue: product.name },
      { field: 'code', label: 'Code', oldValue: '—', newValue: product.code },
      { field: 'structure', label: 'Structure', oldValue: '—', newValue: product.structure },
      { field: 'defaultRate', label: 'Rate', oldValue: '—', newValue: `₹${product.defaultRate}` },
    ]
  );
  return product;
}

export async function updateProductServer(
  id: string,
  updates: Partial<Product>,
  actor: User
): Promise<Product | null> {
  const old = await prisma.product.findUnique({ where: { id } });
  if (!old) return null;
  const normalizedUpdates = updates.code === undefined
    ? updates
    : { ...updates, code: updates.code.trim().toUpperCase() };
  if (normalizedUpdates.code) {
    const existing = await prisma.product.findFirst({
      where: {
        code: { equals: normalizedUpdates.code, mode: 'insensitive' },
        id: { not: id },
      },
      select: { id: true },
    });
    if (existing) throw new DuplicateProductCodeError();
  }

  let updatedProduct: Prisma.ProductGetPayload<Record<string, never>>;
  try {
    updatedProduct = await prisma.product.update({ where: { id }, data: normalizedUpdates });
  } catch (error) {
    if (isProductCodeConstraintError(error)) throw new DuplicateProductCodeError();
    throw error;
  }
  const updated = toProduct(updatedProduct);
  const diffs = computeFieldDiffs(old, updated, {
    name: 'Product Name',
    code: 'Product Code',
    structure: 'Structure',
    unit: 'Unit',
    defaultRate: 'Default Rate',
    gstRate: 'GST Slab',
    isActive: 'Status',
  });
  if (diffs.length) {
    await recordServerAudit(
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
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return false;
  await prisma.product.delete({ where: { id } });
  await recordServerAudit(
    actor,
    'DELETE',
    'Product',
    product.id,
    product.name,
    `Deleted product "${product.name}" (${product.code}) from catalogue`
  );
  return true;
}

export async function getCustomersServer(): Promise<Customer[]> {
  const customers = await prisma.customer.findMany({ orderBy: { createdAt: 'desc' } });
  return customers.map(toCustomer);
}

export async function createCustomerServer(
  data: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>,
  actor: User
): Promise<Customer> {
  const customer = toCustomer(await prisma.customer.create({ data }));
  await recordServerAudit(
    actor,
    'CREATE',
    'Customer',
    customer.id,
    customer.companyName,
    `Registered customer "${customer.companyName}" (Attn: ${customer.contactPerson})`
  );
  return customer;
}

export async function updateCustomerServer(
  id: string,
  updates: Partial<Customer>,
  actor: User
): Promise<Customer | null> {
  const old = await prisma.customer.findUnique({ where: { id } });
  if (!old) return null;
  const updated = toCustomer(await prisma.customer.update({ where: { id }, data: updates }));
  const diffs = computeFieldDiffs(old, updated, {
    companyName: 'Company Name',
    contactPerson: 'Contact Person',
    designation: 'Designation',
    email: 'Email',
    phone: 'Phone',
    gstin: 'GSTIN',
  });
  if (diffs.length) {
    await recordServerAudit(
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
  const customer = await prisma.customer.findUnique({ where: { id } });
  if (!customer) return false;
  await prisma.customer.delete({ where: { id } });
  await recordServerAudit(
    actor,
    'DELETE',
    'Customer',
    customer.id,
    customer.companyName,
    `Removed customer "${customer.companyName}"`
  );
  return true;
}

export async function getQuotationsServer(): Promise<Quotation[]> {
  const quotations = await prisma.quotation.findMany({
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });
  return quotations.map(toQuotation);
}

export async function reserveNextQuotationNumber(): Promise<string> {
  const now = new Date();
  const period = `${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const prefix = `RMG/QT/${period}/`;
  let counter = await prisma.quotationSequence.findUnique({ where: { period } });

  if (!counter) {
    const existing = await prisma.quotation.findMany({
      where: { quotationNumber: { startsWith: prefix } },
      select: { quotationNumber: true },
    });
    const highestNumber = existing.reduce((highest, quotation) => {
      const suffix = Number(quotation.quotationNumber.slice(prefix.length));
      return Number.isSafeInteger(suffix) ? Math.max(highest, suffix) : highest;
    }, 0);
    counter = await prisma.quotationSequence.upsert({
      where: { period },
      create: { period, nextValue: highestNumber + 2 },
      update: { nextValue: { increment: 1 } },
    });
    return `${prefix}${String(counter.nextValue - 1).padStart(2, '0')}`;
  }

  counter = await prisma.quotationSequence.update({
    where: { period },
    data: { nextValue: { increment: 1 } },
  });
  return `${prefix}${String(counter.nextValue - 1).padStart(2, '0')}`;
}

export async function createQuotationServer(
  data: Omit<Quotation, 'id' | 'createdAt' | 'updatedAt'>,
  actor: User
): Promise<Quotation> {
  const createData: Prisma.QuotationUncheckedCreateInput = {
    quotationNumber: data.quotationNumber,
    customerId: data.customerId || null,
    customerName: data.customerName,
    contactPerson: data.contactPerson,
    designation: data.designation,
    email: data.customerEmail ?? null,
    phone: data.customerPhone ?? null,
    address: data.customerAddress ?? null,
    gstin: data.customerGstin ?? null,
    date: data.date,
    validUntil: data.validUntil ?? null,
    status: data.status,
    gstMode: data.gstMode,
    overallDiscountType: data.overallDiscountType,
    overallDiscountValue: data.overallDiscountValue,
    autoRoundOff: data.autoRoundOff,
    manualRoundOff: data.manualRoundOff ?? 0,
    cylinderCost: data.terms.cylinderCost,
    transportation: data.terms.transportation,
    gstTerms: data.terms.gstTerms,
    paymentTerms: data.terms.paymentTerms,
    deliveryTime: data.terms.deliveryTime ?? null,
    validity: data.terms.validity ?? null,
    notes: data.terms.notes ?? null,
    items: { create: data.items.map(quoteItemInput) },
  };
  const quotation = toQuotation(await prisma.quotation.create({
    data: createData,
    include: { items: true },
  }));
  await recordServerAudit(
    actor,
    'CREATE',
    'Quotation',
    quotation.id,
    quotation.quotationNumber,
    `Created quotation ${quotation.quotationNumber} for ${quotation.customerName} (${quotation.items.length} items)`
  );
  return quotation;
}

export async function updateQuotationServer(
  id: string,
  updates: Partial<Quotation>,
  actor: User
): Promise<Quotation | null> {
  const previous = await prisma.quotation.findUnique({ where: { id }, include: { items: true } });
  if (!previous) return null;

  const updateData: Prisma.QuotationUncheckedUpdateInput = {};
  const fields: Array<keyof Quotation> = [
    'quotationNumber', 'customerName', 'contactPerson', 'designation', 'date',
    'validUntil', 'status', 'gstMode', 'overallDiscountType', 'overallDiscountValue',
    'autoRoundOff', 'manualRoundOff',
  ];
  for (const field of fields) {
    if (updates[field] !== undefined) {
      (updateData as Record<string, unknown>)[field] = updates[field];
    }
  }
  if (updates.customerId !== undefined) updateData.customerId = updates.customerId || null;
  if (updates.customerEmail !== undefined) updateData.email = updates.customerEmail ?? null;
  if (updates.customerPhone !== undefined) updateData.phone = updates.customerPhone ?? null;
  if (updates.customerAddress !== undefined) updateData.address = updates.customerAddress ?? null;
  if (updates.customerGstin !== undefined) updateData.gstin = updates.customerGstin ?? null;
  if (updates.terms) {
    updateData.cylinderCost = updates.terms.cylinderCost;
    updateData.transportation = updates.terms.transportation;
    updateData.gstTerms = updates.terms.gstTerms;
    updateData.paymentTerms = updates.terms.paymentTerms;
    updateData.deliveryTime = updates.terms.deliveryTime ?? null;
    updateData.validity = updates.terms.validity ?? null;
    updateData.notes = updates.terms.notes ?? null;
  }
  if (updates.items) {
    updateData.items = {
      deleteMany: {},
      create: updates.items.map(quoteItemInput),
    };
  }

  const quotation = toQuotation(await prisma.quotation.update({
    where: { id },
    data: updateData,
    include: { items: true },
  }));
  const oldData = toQuotation(previous);
  const diffs = computeFieldDiffs(oldData, quotation, {
    status: 'Status',
    customerName: 'Customer',
    gstMode: 'GST Mode',
    overallDiscountValue: 'Overall Discount',
  });
  if (diffs.length) {
    await recordServerAudit(
      actor,
      updates.status && updates.status !== oldData.status ? 'STATUS_CHANGE' : 'UPDATE',
      'Quotation',
      quotation.id,
      quotation.quotationNumber,
      `Updated quotation ${quotation.quotationNumber} (${diffs.length} fields modified)`,
      diffs
    );
  }
  return quotation;
}

export async function deleteQuotationServer(id: string, actor: User): Promise<boolean> {
  const quotation = await prisma.quotation.findUnique({ where: { id } });
  if (!quotation) return false;
  await prisma.quotation.delete({ where: { id } });
  await recordServerAudit(
    actor,
    'DELETE',
    'Quotation',
    quotation.id,
    quotation.quotationNumber,
    `Permanently deleted quotation ${quotation.quotationNumber}`
  );
  return true;
}

export async function getUsersServer(): Promise<User[]> {
  const users = await prisma.user.findMany({ orderBy: { createdAt: 'asc' } });
  return users.map(toUser);
}

export async function getUserByIdServer(id: string): Promise<User | null> {
  const user = await prisma.user.findUnique({ where: { id } });
  return user ? toUser(user) : null;
}

export async function createUserServer(
  data: Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'initials'>,
  actor: User
): Promise<User> {
  if (!data.password || data.password.length < 8) {
    throw new Error('A password with at least 8 characters is required.');
  }
  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email.trim().toLowerCase(),
      passwordHash: hashPassword(data.password),
      role: data.role,
      designation: data.designation,
      department: data.department,
      initials: data.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase(),
      phone: data.phone ?? null,
      isActive: data.isActive,
      lastLoginIst: 'Never',
    },
  });
  const created = toUser(user);
  await recordServerAudit(
    actor,
    'CREATE',
    'User',
    created.id,
    created.name,
    `Registered staff account for ${created.name} with role ${created.role}`
  );
  return created;
}

export async function updateUserServer(
  id: string,
  updates: Partial<User>,
  actor: User
): Promise<User | null> {
  const previous = await prisma.user.findUnique({ where: { id } });
  if (!previous) return null;
  const data: Prisma.UserUpdateInput = {};
  if (updates.name !== undefined) data.name = updates.name;
  if (updates.email !== undefined) data.email = updates.email.trim().toLowerCase();
  if (updates.role !== undefined) data.role = updates.role;
  if (updates.designation !== undefined) data.designation = updates.designation;
  if (updates.department !== undefined) data.department = updates.department;
  if (updates.phone !== undefined) data.phone = updates.phone ?? null;
  if (updates.isActive !== undefined) data.isActive = updates.isActive;
  if (updates.password) {
    if (updates.password.length < 8) throw new Error('Password must contain at least 8 characters.');
    data.passwordHash = hashPassword(updates.password);
  }
  const updated = toUser(await prisma.user.update({ where: { id }, data }));
  const diffs = computeFieldDiffs(toUser(previous), updated, {
    name: 'Name',
    role: 'Role',
    email: 'Email',
    designation: 'Designation',
    isActive: 'Status',
  });
  if (diffs.length) {
    await recordServerAudit(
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
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.role === 'super_admin') return false;
  await prisma.user.delete({ where: { id } });
  await recordServerAudit(
    actor,
    'DELETE',
    'User',
    user.id,
    user.name,
    `Deleted staff account ${user.name} (${user.role})`
  );
  return true;
}

export async function getRolesServer(): Promise<RoleDefinition[]> {
  const roles = await prisma.role.findMany({ orderBy: { key: 'asc' } });
  return roles.map(toRole);
}

export async function updateRoleServer(
  key: RoleKey,
  permissions: Record<PermissionKey, boolean>,
  actor: User
): Promise<RoleDefinition | null> {
  const oldRole = await prisma.role.findUnique({ where: { key } });
  if (!oldRole) return null;
  const previous = toRole(oldRole);
  const updatedRecord = await prisma.role.update({
    where: { key },
    data: { permissions: permissions as Prisma.InputJsonValue },
  });
  const updated = toRole(updatedRecord);
  const diffs: FieldDiff[] = ALL_PERMISSIONS.flatMap(({ key: permission }) =>
    previous.permissions[permission] === updated.permissions[permission]
      ? []
      : [{
          field: permission,
          label: permission,
          oldValue: previous.permissions[permission] ? 'Enabled' : 'Disabled',
          newValue: updated.permissions[permission] ? 'Enabled' : 'Disabled',
        }]
  );
  if (diffs.length) {
    await recordServerAudit(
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

export async function getAuditLogsServer(): Promise<AuditLog[]> {
  const logs = await prisma.auditLog.findMany({
    orderBy: { timestampIso: 'desc' },
    take: 500,
  });
  return logs.map(toAuditLog);
}

export async function clearAuditLogsServer(actor: User): Promise<boolean> {
  if (actor.role !== 'super_admin') return false;
  await prisma.auditLog.deleteMany();
  return true;
}

export async function getCompanySettingsServer(): Promise<CompanySettings> {
  const settings = await prisma.companySetting.findUnique({ where: { id: 'default' } });
  if (!settings) {
    throw new Error('Company settings are not initialized. Run the database seed command.');
  }
  const { id: _id, updatedAt: _updatedAt, ...companySettings } = settings;
  return companySettings;
}

export async function updateCompanySettingsServer(
  data: Partial<CompanySettings>,
  actor: User
): Promise<CompanySettings> {
  const current = await getCompanySettingsServer();
  const diffs = computeFieldDiffs(current, { ...current, ...data }, {
    companyName: 'Company Name',
    registeredOffice: 'Registered Office',
    phone: 'Phone',
    email: 'Email',
    gstin: 'GSTIN',
  });
  const updated = await prisma.companySetting.update({
    where: { id: 'default' },
    data,
  });
  const { id: _id, updatedAt: _updatedAt, ...companySettings } = updated;
  if (diffs.length) {
    await recordServerAudit(
      actor,
      'UPDATE',
      'CompanySettings',
      'settings',
      'Letterhead Profile',
      'Updated official corporate letterhead settings',
      diffs
    );
  }
  return companySettings;
}

export function getSessionUserId(authHeader?: string | null): string | null {
  if (!authHeader) return null;
  return verifySessionToken(authHeader.replace(/^Bearer\s+/i, ''))?.uid ?? null;
}
