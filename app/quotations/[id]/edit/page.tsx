'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  FileText,
  Save,
  ArrowLeft,
  Users,
  Eye,
  Plus,
  Building,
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
  Quotation,
} from '@/lib/types';
import { api } from '@/lib/apiClient';
import { calculateQuotationSummary } from '@/lib/calculations';

function EditQuotationForm() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [existingQuotation, setExistingQuotation] = useState<Quotation | null>(null);

  // Form State
  const [quotationNumber, setQuotationNumber] = useState('');
  const [date, setDate] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [designation, setDesignation] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerGstin, setCustomerGstin] = useState('');

  const [items, setItems] = useState<QuotationItem[]>([]);
  const [gstMode, setGstMode] = useState<GstMode>('IGST');
  const [overallDiscountType, setOverallDiscountType] = useState<DiscountType>('percentage');
  const [overallDiscountValue, setOverallDiscountValue] = useState<number>(0);
  const [autoRoundOff, setAutoRoundOff] = useState<boolean>(true);
  const [manualRoundOff, setManualRoundOff] = useState<number>(0);

  const [terms, setTerms] = useState<QuotationTerms>({
    cylinderCost: 'By RMG',
    transportation: 'Included',
    gstTerms: 'Extra as applicable',
    paymentTerms: '30 Days',
    deliveryTime: '2 to 3 Weeks',
    validity: '30 Days',
  });

  const [status, setStatus] = useState<Quotation['status']>('Sent');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    Promise.all([api.products.list(), api.customers.list(), api.quotations.get(id)]).then(([productList, customerList, found]) => {
      if (!active) return;
      setProducts(productList);
      setCustomers(customerList);
      setExistingQuotation(found);
      setQuotationNumber(found.quotationNumber);
      setDate(found.date);
      setValidUntil(found.validUntil || '');
      setSelectedCustomerId(found.customerId || '');
      setCustomerName(found.customerName);
      setContactPerson(found.contactPerson);
      setDesignation(found.designation);
      setCustomerEmail(found.customerEmail || '');
      setCustomerPhone(found.customerPhone || '');
      setCustomerAddress(found.customerAddress || '');
      setCustomerGstin(found.customerGstin || '');
      setItems(found.items);
      setGstMode(found.gstMode);
      setOverallDiscountType(found.overallDiscountType);
      setOverallDiscountValue(found.overallDiscountValue);
      setAutoRoundOff(found.autoRoundOff);
      setManualRoundOff(found.manualRoundOff || 0);
      setTerms(found.terms);
      setStatus(found.status);
    }).catch((e) => { if (active) setDataError(e instanceof Error ? e.message : 'Unable to load quotation form data.'); });
    return () => { active = false; };
  }, [id]);

  const handleSelectProduct = (product: Product) => {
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
  };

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

  const handleUpdateItem = (itemId: string, updates: Partial<QuotationItem>) => {
    setItems((prev) => prev.map((i) => (i.id === itemId ? { ...i, ...updates } : i)));
  };

  const handleRemoveItem = (itemId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  const handleDuplicateItem = (itemId: string) => {
    const item = items.find((i) => i.id === itemId);
    if (!item) return;
    setItems((prev) => [
      ...prev,
      { ...item, id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}` },
    ]);
  };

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
    if (items.length === 0) errs.items = 'Please include at least one product item';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (viewMode: 'details' | 'preview') => {
    if (!validate() || !existingQuotation) return;
    setIsSubmitting(true);

    try {
    await api.quotations.update(existingQuotation.id, {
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
      router.push(`/quotations/${existingQuotation.id}?preview=true`);
    } else {
      router.push(`/quotations/${existingQuotation.id}`);
    }
    } catch (e) {
      setDataError(e instanceof Error ? e.message : 'Unable to update quotation.');
      setIsSubmitting(false);
    }
  };

  if (!existingQuotation) {
    return <div role={dataError ? 'alert' : undefined} className="p-8 text-xs text-slate-500">{dataError || 'Loading quotation...'}</div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {dataError && <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{dataError}</div>}
      <div className="flex items-center justify-between">
        <Link
          href={`/quotations/${existingQuotation.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Cancel & Return to Details</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSubmit('preview')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Update & Preview PDF</span>
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSubmit('details')}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {errors.items && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {errors.items}
        </div>
      )}

      {/* Header & Customer */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b pb-3 border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Building className="w-4 h-4 text-blue-600" />
            <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Quotation Header & Customer Information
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
              <option value="Revised">Revised</option>
              <option value="Declined">Declined</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Quotation Number <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={quotationNumber}
              onChange={(e) => setQuotationNumber(e.target.value)}
              className="w-full px-3 py-1.5 text-xs font-mono font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Company Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Kind Attn. (Contact Person)
            </label>
            <input
              type="text"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Designation
            </label>
            <input
              type="text"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Customer GSTIN
            </label>
            <input
              type="text"
              value={customerGstin}
              onChange={(e) => setCustomerGstin(e.target.value.toUpperCase())}
              className="w-full px-3 py-1.5 text-xs font-mono uppercase rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
        </div>
      </div>

      {/* Catalog Selector */}
      <ProductSelectorSection
        products={products}
        currentItems={items}
        onSelectProduct={handleSelectProduct}
        onAddCustomItem={handleAddCustomItem}
      />

      {/* Items Table */}
      <div className="space-y-2">
        <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
          Quotation Items ({items.length})
        </h2>
        <QuotationItemsTable
          items={items}
          calculations={calculationSummary.itemsCalculated}
          gstMode={gstMode}
          onUpdateItem={handleUpdateItem}
          onRemoveItem={handleRemoveItem}
          onDuplicateItem={handleDuplicateItem}
        />
      </div>

      {/* Summary Card */}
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

      {/* Terms & Conditions */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider border-b pb-2 border-slate-100 dark:border-slate-800">
          Commercial Terms & Conditions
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
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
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
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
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
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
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
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function EditQuotationPage() {
  return (
    <AppShell
      title="Edit Quotation"
      breadcrumbs={[
        { label: 'Home', href: '/' },
        { label: 'Quotations', href: '/quotations' },
        { label: 'Edit' },
      ]}
    >
      <Suspense fallback={<div className="p-8 text-xs text-slate-500">Loading editor...</div>}>
        <EditQuotationForm />
      </Suspense>
    </AppShell>
  );
}
