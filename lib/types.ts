export type DiscountType = 'percentage' | 'fixed';

export type GstMode = 'NO_GST' | 'IGST' | 'CGST_SGST';

// RBAC Roles
export type RoleKey = 'super_admin' | 'admin' | 'manager' | 'executive' | 'viewer';

// Granular Permissions
export type PermissionKey =
  // Quotations
  | 'quotations:read'
  | 'quotations:create'
  | 'quotations:update'
  | 'quotations:delete'
  | 'quotations:export'
  | 'quotations:approve'
  // Products
  | 'products:read'
  | 'products:create'
  | 'products:update'
  | 'products:delete'
  // Customers
  | 'customers:read'
  | 'customers:create'
  | 'customers:update'
  | 'customers:delete'
  // Administration & RBAC
  | 'users:manage'
  | 'roles:manage'
  | 'audit:read'
  | 'settings:update';

export interface PermissionMeta {
  key: PermissionKey;
  label: string;
  description: string;
  category: 'Quotations' | 'Product Catalog' | 'Customers' | 'Administration';
}

export interface RoleDefinition {
  key: RoleKey;
  name: string;
  description: string;
  isSystem: boolean; // cannot be deleted
  permissions: Record<PermissionKey, boolean>;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: RoleKey;
  designation: string;
  department: string;
  initials: string;
  isActive: boolean;
  phone?: string;
  lastLoginIst?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser extends User {}

// Audit Logs
export type AuditActionType =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'STATUS_CHANGE'
  | 'PERMISSION_CHANGE'
  | 'LOGIN_SWITCH';

export type AuditEntityType =
  | 'Product'
  | 'Quotation'
  | 'Customer'
  | 'User'
  | 'Role'
  | 'CompanySettings';

export interface FieldDiff {
  field: string;
  label: string;
  oldValue: any;
  newValue: any;
}

export interface AuditLog {
  id: string;
  timestampIst: string; // Indian Standard Time: e.g. "10 Dec 2026, 01:25:30 PM IST"
  timestampIso: string;
  action: AuditActionType;
  entityType: AuditEntityType;
  entityId: string;
  entityName: string;
  userId: string;
  userName: string;
  userRole: RoleKey;
  summary: string;
  diffs?: FieldDiff[];
}

export interface Product {
  id: string;
  name: string;
  code: string;
  description?: string;
  structure: string;
  unit: string;
  defaultRate: number;
  gstRate: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  companyName: string;
  contactPerson: string;
  designation: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  gstin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuotationItem {
  id: string;
  productId?: string;
  productName: string;
  productCode?: string;
  structure: string;
  quantity: number;
  unit: string;
  rate: number;
  discountType: DiscountType;
  discountValue: number;
  gstRate: number;
}

export interface QuotationTerms {
  cylinderCost: string;
  transportation: string;
  gstTerms: string;
  paymentTerms: string;
  deliveryTime?: string;
  validity?: string;
  notes?: string;
}

export interface Quotation {
  id: string;
  quotationNumber: string;
  date: string;
  validUntil?: string;
  customerId?: string;
  customerName: string;
  contactPerson: string;
  designation: string;
  customerEmail?: string;
  customerPhone?: string;
  customerAddress?: string;
  customerGstin?: string;
  items: QuotationItem[];
  gstMode: GstMode;
  overallDiscountType: DiscountType;
  overallDiscountValue: number;
  autoRoundOff: boolean;
  manualRoundOff?: number;
  terms: QuotationTerms;
  status: 'Draft' | 'Sent' | 'Approved' | 'Revised' | 'Declined';
  createdAt: string;
  updatedAt: string;
}

export interface ItemCalculation {
  id: string;
  grossAmount: number;
  itemDiscountAmount: number;
  taxableBeforeOverall: number;
  overallDiscountAllocated: number;
  netTaxableAmount: number;
  gstRate: number;
  igstAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  totalGstAmount: number;
  lineTotal: number;
}

export interface TaxSlabBreakdown {
  rate: number;
  taxableAmount: number;
  igstAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  totalTax: number;
}

export interface QuotationCalculationSummary {
  itemsCalculated: ItemCalculation[];
  grossSubtotal: number;
  itemDiscountsTotal: number;
  taxableBeforeOverall: number;
  overallDiscountAmount: number;
  totalDiscount: number;
  taxableAmount: number;
  gstMode: GstMode;
  totalIgst: number;
  totalCgst: number;
  totalSgst: number;
  totalGst: number;
  taxBreakdown: TaxSlabBreakdown[];
  grandTotalBeforeRoundOff: number;
  roundOff: number;
  finalPayableAmount: number;
}

export interface CompanySettings {
  companyName: string;
  tagline: string;
  registeredOffice: string;
  adminOffice: string;
  factory: string;
  email: string;
  phone: string;
  gstin: string;
  pan: string;
  website: string;
}
