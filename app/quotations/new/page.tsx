'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  FileText,
  Save,
  ArrowLeft,
  Users,
  Eye,
  Plus,
  Calendar,
  Building,
  CheckCircle2,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import ProductSelectorSection from '@/components/ProductSelectorSection';
import QuotationItemsTable from '@/components/QuotationItemsTable';
import QuotationSummaryCard from '@/components/QuotationSummaryCard';
import {
  Product,
  Customer,
  QuotationItem,
  DiscountType,
  GstMode,
  QuotationTerms,
} from '@/lib/types';
import { api } from '@/lib/apiClient';
import { calculateQuotationSummary } from '@/lib/calculations';

function CreateQuotationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectId = searchParams.get('preselect');

  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  // Quotation header info
  const [quotationNumber, setQuotationNumber] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [validUntil, setValidUntil] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split('T')[0];
  });

  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [designation, setDesignation] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerGstin, setCustomerGstin] = useState('');

  const [items, setItems] = useState<QuotationItem[]>([]);

  // Calculation parameters
  const [gstMode, setGstMode] = useState<GstMode>('IGST');
  const [overallDiscountType, setOverallDiscountType] = useState<DiscountType>('percentage');
  const [overallDiscountValue, setOverallDiscountValue] = useState<number>(0);
  const [autoRoundOff, setAutoRoundOff] = useState<boolean>(true);
  const [manualRoundOff, setManualRoundOff] = useState<number>(0);

  // Commercial Terms
  const [terms, setTerms] = useState<QuotationTerms>({
    cylinderCost: 'By RMG',
    transportation: 'Included',
    gstTerms: 'Extra as applicable',
    paymentTerms: '30 Days',
    deliveryTime: '2 to 3 Weeks from artwork approval',
    validity: '30 Days',
    notes: 'Price includes delivery up to destination warehouse. Cylinder engraving charges fully absorbed by RMG Flexipack LLP.',
  });

  const [status, setStatus] = useState<'Draft' | 'Sent' | 'Approved'>('Sent');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.products.list(), api.customers.list(), api.quotations.nextNumber()])
      .then(([productList, customerList, { quotationNumber: nextQuotationNumber }]) => {
        setProducts(productList);
        setCustomers(customerList);
        const nextCustomer = customerList[0];
        setQuotationNumber(nextQuotationNumber);
        if (nextCustomer) {
          setSelectedCustomerId(nextCustomer.id);
          setCustomerName(nextCustomer.companyName);
          setContactPerson(nextCustomer.contactPerson);
          setDesignation(nextCustomer.designation);
          setCustomerEmail(nextCustomer.email || '');
          setCustomerPhone(nextCustomer.phone || '');
          setCustomerAddress([nextCustomer.address, nextCustomer.city, nextCustomer.state, nextCustomer.pincode].filter(Boolean).join(', '));
          setCustomerGstin(nextCustomer.gstin || '');
          setGstMode(nextCustomer.state?.toLowerCase().includes('telangana') ? 'CGST_SGST' : 'IGST');
        }
      })
      .catch((e) => setDataError(e instanceof Error ? e.message : 'Unable to load quotation form data.'))
      .finally(() => setLoadingData(false));
  }, []);

  const handleSelectCustomer = (customerId: string) => {
    setSelectedCustomerId(customerId);
    const customer = customers.find((c) => c.id === customerId);
    if (customer) {
      setCustomerName(customer.companyName);
      setContactPerson(customer.contactPerson);
      setDesignation(customer.designation);
      setCustomerEmail(customer.email || '');
      setCustomerPhone(customer.phone || '');
      setCustomerAddress(
        [customer.address, customer.city, customer.state, customer.pincode]
          .filter(Boolean)
          .join(', ')
      );
      setCustomerGstin(customer.gstin || '');

      if (customer.state?.toLowerCase().includes('telangana')) {
        setGstMode('CGST_SGST');
      } else {
        setGstMode('IGST');
      }
    }
  };

  // Add Product from Catalog
  const handleSelectProduct = React.useCallback((product: Product) => {
    const newItem: QuotationItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      productId: product.id,
      productName: product.name,
      productCode: product.code,
      structure: product.structure,
      quantity: 3000,
      unit: product.unit || 'KG',
      rate: product.defaultRate,
      discountType: 'percentage',
      discountValue: 0,
      gstRate: product.gstRate || 18,
    };
    setItems((prev) => [...prev, newItem]);
  }, []);

  // Handle preselected product from URL query if user came from "Create Quotation" on a product
  useEffect(() => {
    if (preselectId) {
      const matched = products.find((p) => p.id === preselectId);
      if (matched) {
        handleSelectProduct(matched);
      }
    }
  }, [preselectId, products, handleSelectProduct]);


  // Add Custom one-time Item
  const handleAddCustomItem = () => {
    const newItem: QuotationItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      productName: '',
      productCode: '',
      structure: '',
      quantity: 1000,
      unit: 'KG',
      rate: 0,
      discountType: 'percentage',
      discountValue: 0,
      gstRate: 18,
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleUpdateItem = (id: string, updates: Partial<QuotationItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleDuplicateItem = (id: string) => {
    const existing = items.find((item) => item.id === id);
    if (!existing) return;
    const duplicated: QuotationItem = {
      ...existing,
      id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    };
    setItems((prev) => [...prev, duplicated]);
  };

  // Immediate reactive calculations
  const calculationSummary = useMemo(() => {
    return calculateQuotationSummary(
      items,
      gstMode,
      overallDiscountType,
      overallDiscountValue,
      autoRoundOff,
      manualRoundOff
    );
  }, [items, gstMode, overallDiscountType, overallDiscountValue, autoRoundOff, manualRoundOff]);

  const validate = () => {
    const errs: { [key: string]: string } = {};
    if (!quotationNumber.trim()) errs.quotationNumber = 'Quotation number is required';
    if (!customerName.trim()) errs.customerName = 'Customer company name is required';
    if (items.length === 0) errs.items = 'Please add at least one product item to the quotation';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (viewMode: 'details' | 'preview') => {
    if (!validate()) return;
    setIsSubmitting(true);

    try {
    const created = await api.quotations.create({
      quotationNumber: quotationNumber.trim(),
      date,
      validUntil,
      customerId: selectedCustomerId || undefined,
      customerName: customerName.trim(),
      contactPerson: contactPerson.trim(),
      designation: designation.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim(),
      customerGstin: customerGstin.trim(),
      items,
      gstMode,
      overallDiscountType,
      overallDiscountValue,
      autoRoundOff,
      manualRoundOff,
      terms,
      status,
    });

    if (viewMode === 'preview') {
      router.push(`/quotations/${created.id}?preview=true`);
    } else {
      router.push(`/quotations/${created.id}`);
    }
    } catch (e) {
      setDataError(e instanceof Error ? e.message : 'Unable to create quotation.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {dataError && <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{dataError}</div>}
      {loadingData && <div className="text-xs text-slate-500">Loading products and customers...</div>}
      {/* Top Breadcrumb & Cancel Action */}
      <div className="flex items-center justify-between">
        <Link
          href="/quotations"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Quotations List</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSubmit('preview')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Save & Preview PDF</span>
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSubmit('details')}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Quotation</span>
          </button>
        </div>
      </div>

      {errors.items && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-950/60 dark:border-rose-900 dark:text-rose-300 text-xs font-medium">
          {errors.items}
        </div>
      )}

      {/* SECTION 1: Quotation Header & Customer Info */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b pb-3 border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Building className="w-4 h-4 text-blue-600" />
            <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Quotation & Customer Details
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Status:</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="px-2 py-0.5 rounded text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold"
            >
              <option value="Draft">Draft</option>
              <option value="Sent">Sent</option>
              <option value="Approved">Approved</option>
            </select>
          </div>
        </div>

        {/* Header Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Quotation Number */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Quotation Number <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={quotationNumber}
              onChange={(e) => setQuotationNumber(e.target.value)}
              className="w-full px-3 py-1.5 text-xs font-mono font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Quotation Date */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Customer Quick Dropdown */}
          <div className="space-y-1 sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Load Saved Customer (Optional)
            </label>
            <select
              value={selectedCustomerId}
              onChange={(e) => handleSelectCustomer(e.target.value)}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">-- Choose Existing Customer or Enter Manually --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.companyName} ({c.contactPerson})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Customer fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          <div className="space-y-1 sm:col-span-2 lg:col-span-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Company Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Top Anil Marketing Company"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Kind Attn. (Contact Person)
            </label>
            <input
              type="text"
              placeholder="e.g. Mr. Patrick Vinoth"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Designation
            </label>
            <input
              type="text"
              placeholder="e.g. Purchase Head"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Billing & Delivery Address
            </label>
            <input
              type="text"
              placeholder="e.g. Plot No. 45, SIPCOT Industrial Park, Dindigul, Tamil Nadu - 624002"
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Customer GSTIN
            </label>
            <input
              type="text"
              placeholder="e.g. 33AAACT1234D1Z5"
              value={customerGstin}
              onChange={(e) => setCustomerGstin(e.target.value.toUpperCase())}
              className="w-full px-3 py-1.5 text-xs font-mono uppercase rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: Product Catalogue Search & Add Section */}
      <ProductSelectorSection
        products={products}
        currentItems={items}
        onSelectProduct={handleSelectProduct}
        onAddCustomItem={handleAddCustomItem}
      />

      {/* SECTION 3: Quotation Items Table */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Quotation Items ({items.length})
          </h2>
          <span className="text-[11px] text-slate-500">
            Edit quantities, rates, item discounts, or GST slabs inline below.
          </span>
        </div>

        <QuotationItemsTable
          items={items}
          calculations={calculationSummary.itemsCalculated}
          gstMode={gstMode}
          onUpdateItem={handleUpdateItem}
          onRemoveItem={handleRemoveItem}
          onDuplicateItem={handleDuplicateItem}
        />
      </div>

      {/* SECTION 4: Quotation Summary, GST & Discount Controls */}
      <QuotationSummaryCard
        summary={calculationSummary}
        gstMode={gstMode}
        onChangeGstMode={setGstMode}
        overallDiscountType={overallDiscountType}
        overallDiscountValue={overallDiscountValue}
        onChangeOverallDiscountType={setOverallDiscountType}
        onChangeOverallDiscountValue={setOverallDiscountValue}
        autoRoundOff={autoRoundOff}
        onToggleAutoRoundOff={setAutoRoundOff}
        manualRoundOff={manualRoundOff}
        onChangeManualRoundOff={setManualRoundOff}
      />

      {/* SECTION 5: Commercial Terms & Conditions */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider border-b pb-2 border-slate-100 dark:border-slate-800">
          Terms & Conditions
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Cylinder Cost
            </label>
            <input
              type="text"
              value={terms.cylinderCost}
              onChange={(e) => setTerms({ ...terms, cylinderCost: e.target.value })}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Transportation
            </label>
            <input
              type="text"
              value={terms.transportation}
              onChange={(e) => setTerms({ ...terms, transportation: e.target.value })}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              GST Terms
            </label>
            <input
              type="text"
              value={terms.gstTerms}
              onChange={(e) => setTerms({ ...terms, gstTerms: e.target.value })}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Payment Terms
            </label>
            <input
              type="text"
              value={terms.paymentTerms}
              onChange={(e) => setTerms({ ...terms, paymentTerms: e.target.value })}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Delivery Schedule
            </label>
            <input
              type="text"
              value={terms.deliveryTime}
              onChange={(e) => setTerms({ ...terms, deliveryTime: e.target.value })}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Additional Commercial Notes
            </label>
            <input
              type="text"
              value={terms.notes}
              onChange={(e) => setTerms({ ...terms, notes: e.target.value })}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Bottom Save Actions */}
      <div className="flex items-center justify-between pt-2 pb-8">
        <Link
          href="/quotations"
          className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          Cancel
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSubmit('preview')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Save & View PDF Preview</span>
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSubmit('details')}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Quotation</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CreateQuotationPage() {
  return (
    <AppShell
      title="Create Price Quotation"
      subtitle="Select packaging products, customize laminate specs, apply discounts, and compute GST."
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Quotations', href: '/quotations' },
        { label: 'New Quotation' },
      ]}
    >
      <Suspense fallback={<div className="p-8 text-xs text-slate-500">Loading quotation editor...</div>}>
        <CreateQuotationForm />
      </Suspense>
    </AppShell>
  );
}
