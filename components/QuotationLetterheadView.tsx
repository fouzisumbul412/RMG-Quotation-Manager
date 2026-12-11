'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Printer,
  Download,
  ArrowLeft,
  Edit2,
  FileText,
  Building2,
  CheckCircle,
  Eye,
  Layers,
} from 'lucide-react';
import { Quotation, CompanySettings } from '@/lib/types';
import { calculateQuotationSummary, formatINR, numberToWordsINR } from '@/lib/calculations';
import { api } from '@/lib/apiClient';
import QuotationPrintDocument from '@/components/QuotationPrintDocument';

interface QuotationLetterheadViewProps {
  quotation: Quotation;
  onEdit?: () => void;
  onReady?: () => void;
}

export default function QuotationLetterheadView({
  quotation,
  onEdit,
  onReady,
}: QuotationLetterheadViewProps) {
  const [settings, setSettings] = useState<CompanySettings | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const readyNotified = useRef(false);
  const [styleMode, setStyleMode] = useState<'OFFICIAL_LETTERHEAD' | 'GRAPHIC_BANNER'>('OFFICIAL_LETTERHEAD');

  useEffect(() => {
    api.company.get().then(setSettings)
      .catch((e) => setSettingsError(e instanceof Error ? e.message : 'Unable to load company settings.'));
  }, []);

  useEffect(() => {
    if (!settings || readyNotified.current) return;

    let cancelled = false;
    const preparePrintDocument = async () => {
      try {
        await document.fonts.ready;
        const images = Array.from(
          document.querySelectorAll<HTMLImageElement>('#quotation-print-document img')
        );
        await Promise.all(images.map((image) => image.decode()));
        if (!cancelled) {
          readyNotified.current = true;
          onReady?.();
        }
      } catch (error) {
        if (!cancelled) {
          setSettingsError(
            error instanceof Error ? `Unable to prepare quotation pages: ${error.message}` : 'Unable to prepare quotation pages.'
          );
        }
      }
    };

    void preparePrintDocument();
    return () => {
      cancelled = true;
    };
  }, [settings, onReady]);

  // Compute live financial summary
  const summary = calculateQuotationSummary(
    quotation.items,
    quotation.gstMode,
    quotation.overallDiscountType,
    quotation.overallDiscountValue,
    quotation.autoRoundOff,
    quotation.manualRoundOff
  );

  const handlePrint = async () => {
    try {
      await document.fonts.ready;
      const images = Array.from(
        document.querySelectorAll<HTMLImageElement>('#quotation-print-document img')
      );
      await Promise.all(images.map((image) => image.decode()));

      setSettingsError(null);
      window.print();
    } catch (error) {
      setSettingsError(
        error instanceof Error ? `Unable to prepare quotation for printing: ${error.message}` : 'Unable to prepare quotation for printing.'
      );
    }
  };

  // Format date display (e.g. 09 December 2026)
  const formattedDate = React.useMemo(() => {
    try {
      const d = new Date(quotation.date);
      if (isNaN(d.getTime())) return quotation.date;
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
    } catch {
      return quotation.date;
    }
  }, [quotation.date]);

  if (!settings) {
    return <div role={settingsError ? 'alert' : undefined} className="p-6 text-xs text-slate-500">{settingsError || 'Loading company letterhead settings...'}</div>;
  }

  return (
    <div className="space-y-4">
      {/* Top Toolbar (Hidden on Print) */}
      <div className="no-print bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2">
          <Link
            href={`/quotations/${quotation.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quotation Record</span>
          </Link>
          <span className="text-xs text-slate-400">|</span>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
            {quotation.quotationNumber}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Template Style Toggle */}
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-100 dark:bg-slate-800 text-xs">
            <button
              type="button"
              onClick={() => setStyleMode('OFFICIAL_LETTERHEAD')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                styleMode === 'OFFICIAL_LETTERHEAD'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Official Letterhead
            </button>
            <button
              type="button"
              onClick={() => setStyleMode('GRAPHIC_BANNER')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                styleMode === 'GRAPHIC_BANNER'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Executive Banner
            </button>
          </div>

          <Link
            href={`/quotations/${quotation.id}/edit`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit</span>
          </Link>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {settingsError && (
        <div role="alert" className="no-print rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
          {settingsError}
        </div>
      )}

      {/* A4 Document Container */}
      <div className="quotation-preview-viewport overflow-x-auto pb-8 flex justify-center">
        <div
          id="quotation-print-sheet"
          className="print-page w-[210mm] min-h-[297mm] bg-white text-slate-900 shadow-xl border border-slate-200 rounded-sm relative flex flex-col justify-between"
          data-template={styleMode}
          style={{
            boxSizing: 'border-box',
          }}
        >
          {/* Background Letterhead Image Layer */}
          {styleMode === 'OFFICIAL_LETTERHEAD' && (
            <Image
              src="/assets/aistudio/rmg_letterhead_bg.png"
              alt=""
              fill
              sizes="210mm"
              priority
              className="quotation-screen-background absolute inset-0 pointer-events-none z-0 object-fill opacity-95"
            />
          )}
          {styleMode === 'OFFICIAL_LETTERHEAD' && (
            <div className="quotation-company-brand" aria-hidden="true">
              <strong>{settings.companyName}</strong>
              <span>{settings.tagline}</span>
            </div>
          )}

          {/* Letterhead Content Layer */}
          <div className="quotation-letterhead-content relative z-10 flex-1 flex flex-col justify-between p-8 sm:p-12">
            <div>
              {/* TOP HEADER SECTION */}
              {styleMode === 'GRAPHIC_BANNER' ? (
                /* Executive Graphic Banner Style (from image_21af5caa.png) */
                <div className="quotation-screen-header mb-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b-2 border-blue-600">
                    <div className="flex items-center gap-3">
                      {/* Logo Graphic extracted from PDF */}
                      <div className="relative w-12 h-12 shrink-0">
                        <Image
                          src="/assets/aistudio/rmg_icon.png"
                          alt="RMG Flexipack Logo"
                          width={48}
                          height={48}
                          className="object-contain"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div>
                        <div className="text-xl font-black tracking-tight text-blue-900 font-serif">
                          {settings.companyName}
                        </div>
                        <div className="text-[10px] tracking-widest text-slate-500 font-bold uppercase">
                          {settings.tagline}
                        </div>
                      </div>
                    </div>

                    {/* Quotation Badge */}
                    <div className="bg-blue-900 text-white px-5 py-2 rounded-r-lg clip-path-badge font-bold text-sm tracking-wider uppercase shadow-xs">
                      PRICE QUOTATION
                    </div>
                  </div>
                </div>
              ) : (
                /* Official Letterhead Header Spacing (header elements already present on the background) */
                <div className="quotation-screen-header h-32 sm:h-36 flex items-start justify-between">
                  {/* Invisible spacer matching the pre-printed RMG Flexipack letterhead top ribbon */}
                  <div />
                  {/* Floating Quotation Title Pill */}
                  <div className="quotation-title-badge mt-8 bg-blue-900 text-white px-4 py-1.5 rounded text-xs font-bold uppercase tracking-wider shadow-xs">
                    PRICE QUOTATION
                  </div>
                </div>
              )}

              {/* RECIPIENT & METADATA SECTION */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
                {/* To: Customer Details */}
                <div className="space-y-0.5 text-xs text-slate-800">
                  <span className="font-semibold text-slate-500 block">To,</span>
                  <div className="text-base font-bold text-blue-950">
                    {quotation.customerName}
                  </div>
                  {quotation.contactPerson && (
                    <div className="text-slate-700">
                      <span className="font-medium text-slate-500">Kind Attn. : </span>
                      <strong className="font-bold text-slate-900">{quotation.contactPerson}</strong>
                    </div>
                  )}
                  {quotation.designation && (
                    <div className="text-slate-700">
                      <span className="font-medium text-slate-500">Designation : </span>
                      {quotation.designation}
                    </div>
                  )}
                  {quotation.customerAddress && (
                    <div className="text-[11px] text-slate-600 max-w-sm mt-1">
                      {quotation.customerAddress}
                    </div>
                  )}
                  {quotation.customerGstin && (
                    <div className="text-[11px] font-mono text-slate-600">
                      <span className="text-slate-500">GSTIN: </span>{quotation.customerGstin}
                    </div>
                  )}
                </div>

                {/* Quotation No & Date Box */}
                <div className="bg-blue-950 text-white p-3.5 rounded-xl text-xs space-y-1.5 shadow-xs min-w-[210px]">
                  <div className="flex items-center gap-2">
                    <span className="text-blue-300 font-medium">Date :</span>
                    <span className="font-bold">{formattedDate}</span>
                  </div>
                  <div className="flex items-center gap-2 pt-1 border-t border-blue-800">
                    <span className="text-blue-300 font-medium">Quotation No :</span>
                    <span className="font-mono font-bold tracking-tight">{quotation.quotationNumber}</span>
                  </div>
                </div>
              </div>

              {/* Salutation Prose */}
              <div className="mb-4 text-xs text-slate-800 space-y-1">
                <div className="font-bold text-slate-900">Dear Sir,</div>
                <p className="text-slate-700 leading-relaxed">
                  Thank you for your valued enquiry. We are pleased to submit our best commercial quotation for the following packaging products:
                </p>
              </div>

              {/* PRODUCTS & PRICING TABLE */}
              <div className="quotation-items-table border border-slate-300 rounded-lg overflow-hidden mb-6 shadow-2xs">
                <table className="w-full text-left text-xs">
                  <thead className="quotation-table-head bg-[#0a3770] text-white font-semibold text-[11px]">
                    <tr>
                      <th scope="col" className="px-3 py-2.5 text-center w-10">S. No.</th>
                      <th scope="col" className="px-3 py-2.5">Product</th>
                      <th scope="col" className="px-3 py-2.5">Structure</th>
                      <th scope="col" className="px-3 py-2.5 text-right">Qty</th>
                      <th scope="col" className="px-3 py-2.5 text-right">Rate</th>
                      {summary.totalDiscount > 0 && (
                        <th scope="col" className="px-3 py-2.5 text-right">Disc.</th>
                      )}
                      <th scope="col" className="px-3 py-2.5 text-right">Taxable</th>
                      {quotation.gstMode !== 'NO_GST' && (
                        <th scope="col" className="px-3 py-2.5 text-center">GST</th>
                      )}
                      <th scope="col" className="px-3 py-2.5 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-800">
                    {quotation.items.map((item, idx) => {
                      const calc = summary.itemsCalculated[idx];
                      return (
                        <tr key={item.id} className={idx % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'}>
                          <td className="px-3 py-2.5 text-center font-mono font-semibold text-slate-500">
                            {idx + 1}
                          </td>
                          <td className="px-3 py-2.5 font-bold text-slate-900">
                            {item.productName}
                            {item.productCode && (
                              <span className="block text-[10px] font-mono text-slate-500 font-normal">
                                Code: {item.productCode}
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-[11px] text-slate-700">
                            {item.structure}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono font-semibold">
                            {item.quantity.toLocaleString('en-IN')} {item.unit}
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono font-semibold">
                            {formatINR(item.rate)}
                          </td>
                          {summary.totalDiscount > 0 && (
                            <td className="px-3 py-2.5 text-right font-mono text-emerald-700 text-[11px]">
                              {calc && calc.itemDiscountAmount > 0 ? `- ${formatINR(calc.itemDiscountAmount)}` : '—'}
                            </td>
                          )}
                          <td className="px-3 py-2.5 text-right font-mono font-semibold">
                            {formatINR(calc?.netTaxableAmount ?? item.quantity * item.rate)}
                          </td>
                          {quotation.gstMode !== 'NO_GST' && (
                            <td className="px-3 py-2.5 text-center font-mono text-[11px]">
                              {item.gstRate}%
                            </td>
                          )}
                          <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-950">
                            {formatINR(calc?.lineTotal ?? item.quantity * item.rate)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* COMMERCIAL SUMMARY & TERMS SECTION */}
              <div className="print-break-inside-avoid grid grid-cols-1 sm:grid-cols-12 gap-5 mb-6">
                {/* Terms & Conditions Box (Styled matching image_21af5caa.png) */}
                <div className="sm:col-span-6 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-2">
                  <div className="bg-[#0a3770] text-white px-3 py-1 rounded text-[11px] font-bold uppercase tracking-wider inline-block">
                    Terms & Conditions
                  </div>

                  <div className="space-y-1.5 pt-1 text-slate-700">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">• Cylinder Cost :</span>
                      <span>{quotation.terms.cylinderCost || 'By RMG'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">• Transportation :</span>
                      <span>{quotation.terms.transportation || 'Included'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">• GST Terms :</span>
                      <span>{quotation.terms.gstTerms || 'Extra as applicable'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">• Payment Terms :</span>
                      <span>{quotation.terms.paymentTerms || '30 Days'}</span>
                    </div>
                    {quotation.terms.deliveryTime && (
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-900">• Delivery :</span>
                        <span>{quotation.terms.deliveryTime}</span>
                      </div>
                    )}
                  </div>

                  {quotation.terms.notes && (
                    <div className="pt-2 text-[10px] text-slate-500 border-t border-slate-200 italic">
                      {quotation.terms.notes}
                    </div>
                  )}
                </div>

                {/* Financial Totals Breakdown Card */}
                <div className="sm:col-span-6 border border-slate-200 rounded-xl p-4 bg-white text-xs space-y-2">
                  <div className="text-[11px] font-bold text-slate-900 uppercase tracking-wider pb-1 border-b border-slate-200">
                    Commercial Summary
                  </div>

                  <div className="space-y-1.5 text-slate-700">
                    <div className="flex justify-between">
                      <span>Gross Subtotal</span>
                      <span className="font-mono tabular-nums font-semibold">{formatINR(summary.grossSubtotal)}</span>
                    </div>

                    {summary.itemDiscountsTotal > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>Item Discounts</span>
                        <span className="font-mono tabular-nums">- {formatINR(summary.itemDiscountsTotal)}</span>
                      </div>
                    )}

                    {summary.overallDiscountAmount > 0 && (
                      <div className="flex justify-between text-emerald-700">
                        <span>Overall Discount</span>
                        <span className="font-mono tabular-nums">- {formatINR(summary.overallDiscountAmount)}</span>
                      </div>
                    )}

                    <div className="flex justify-between font-semibold text-slate-900 pt-1 border-t border-slate-100">
                      <span>Taxable Amount</span>
                      <span className="font-mono tabular-nums">{formatINR(summary.taxableAmount)}</span>
                    </div>

                    {/* Tax Breakdown */}
                    {quotation.gstMode === 'IGST' && (
                      <div className="flex justify-between text-slate-800">
                        <span>Integrated GST (IGST)</span>
                        <span className="font-mono tabular-nums font-semibold">{formatINR(summary.totalIgst)}</span>
                      </div>
                    )}

                    {quotation.gstMode === 'CGST_SGST' && (
                      <>
                        <div className="flex justify-between text-slate-800">
                          <span>Central GST (CGST)</span>
                          <span className="font-mono tabular-nums font-semibold">{formatINR(summary.totalCgst)}</span>
                        </div>
                        <div className="flex justify-between text-slate-800">
                          <span>State GST (SGST)</span>
                          <span className="font-mono tabular-nums font-semibold">{formatINR(summary.totalSgst)}</span>
                        </div>
                      </>
                    )}

                    {summary.roundOff !== 0 && (
                      <div className="flex justify-between text-slate-500 text-[11px]">
                        <span>Round Off</span>
                        <span className="font-mono tabular-nums">
                          {summary.roundOff > 0 ? `+ ${formatINR(summary.roundOff)}` : formatINR(summary.roundOff)}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between items-center pt-2 border-t-2 border-slate-900 font-bold text-slate-950">
                      <span className="text-xs">Final Payable Amount</span>
                      <span className="text-sm font-mono text-blue-900">{formatINR(summary.finalPayableAmount)}</span>
                    </div>

                    <div className="text-[10px] text-slate-500 italic pt-1">
                      {numberToWordsINR(summary.finalPayableAmount)}
                    </div>
                  </div>
                </div>
              </div>

              {/* CLOSING SALUTATION */}
              <div className="print-break-inside-avoid space-y-4 pt-2 text-xs">
                <p className="text-slate-700">
                  We look forward to your valuable order and a long-term business association.
                </p>

                <div className="pt-2">
                  <div className="text-slate-600">With Regards,</div>
                  <div className="text-sm font-extrabold text-[#0a3770] tracking-tight">
                    {settings.companyName}
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium">Authorized Commercial Signatory</div>
                </div>
              </div>
            </div>

            {/* LETTERHEAD FOOTER (OFFICE LOCATIONS & CONTACTS) */}
            {styleMode === 'GRAPHIC_BANNER' ? (
              <div className="quotation-screen-footer mt-8 pt-4 border-t-2 border-red-600 text-[10px] text-slate-600 space-y-1">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <strong className="block text-slate-900 uppercase font-semibold">Registered Office</strong>
                    {settings.registeredOffice}
                  </div>
                  <div>
                    <strong className="block text-slate-900 uppercase font-semibold">Admin Office</strong>
                    {settings.adminOffice}
                  </div>
                  <div>
                    <strong className="block text-slate-900 uppercase font-semibold">Factory</strong>
                    {settings.factory}
                  </div>
                </div>
                <div className="text-center pt-2 text-slate-500 border-t border-slate-100 flex items-center justify-center gap-4">
                  <span>Email: {settings.email}</span>
                  <span>·</span>
                  <span>Phone: {settings.phone}</span>
                </div>
              </div>
            ) : (
              /* Spacer for pre-printed letterhead bottom contacts */
              <div className="quotation-screen-footer h-24 sm:h-28" />
            )}
          </div>
          {styleMode === 'OFFICIAL_LETTERHEAD' && (
            <div className="quotation-company-footer" aria-hidden="true">
              <div className="quotation-company-offices">
                <div>
                  <strong>Registered Office</strong>
                  <span>{settings.registeredOffice}</span>
                </div>
                <div>
                  <strong>Admin Office</strong>
                  <span>{settings.adminOffice}</span>
                </div>
                <div>
                  <strong>Factory</strong>
                  <span>{settings.factory}</span>
                </div>
              </div>
              <div className="quotation-company-contact">
                <span>{settings.email}</span>
                <span>{settings.phone}</span>
                {settings.gstin && <span>GSTIN: {settings.gstin}</span>}
              </div>
            </div>
          )}
        </div>
      </div>

      <QuotationPrintDocument
        quotation={quotation}
        settings={settings}
        styleMode={styleMode}
      />
    </div>
  );
}
