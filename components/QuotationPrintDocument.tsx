'use client';

import React from 'react';
import Image from 'next/image';
import {
  CompanySettings,
  Quotation,
  QuotationCalculationSummary,
  QuotationItem,
} from '@/lib/types';
import { calculateQuotationSummary, formatINR, numberToWordsINR } from '@/lib/calculations';

type QuotationPage = {
  items: QuotationItem[];
  startIndex: number;
  isFirst: boolean;
  isLast: boolean;
};

interface QuotationPrintDocumentProps {
  quotation: Quotation;
  settings: CompanySettings;
  styleMode: 'OFFICIAL_LETTERHEAD' | 'GRAPHIC_BANNER';
}

function paginateItems(items: QuotationItem[]): QuotationPage[] {
  if (items.length <= 6) {
    return [{ items, startIndex: 0, isFirst: true, isLast: true }];
  }

  const firstPageCount = items.length <= 16
    ? Math.max(3, Math.ceil(items.length / 2))
    : 8;
  const pages: QuotationPage[] = [{
    items: items.slice(0, firstPageCount),
    startIndex: 0,
    isFirst: true,
    isLast: false,
  }];
  let startIndex = firstPageCount;

  while (items.length - startIndex > 8) {
    const remaining = items.length - startIndex;
    const pageCount = Math.min(12, remaining - 8);
    pages.push({
      items: items.slice(startIndex, startIndex + pageCount),
      startIndex,
      isFirst: false,
      isLast: false,
    });
    startIndex += pageCount;
  }

  pages.push({
    items: items.slice(startIndex),
    startIndex,
    isFirst: false,
    isLast: true,
  });
  return pages;
}

function getQuotationDate(date: string): string {
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return date;
  return parsedDate.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function QuotationItemsTable({
  quotation,
  items,
  startIndex,
  summary,
}: {
  quotation: Quotation;
  items: QuotationItem[];
  startIndex: number;
  summary: QuotationCalculationSummary;
}) {
  const showDiscount = summary.totalDiscount > 0;
  const showGst = quotation.gstMode !== 'NO_GST';
  const columns = [
    { key: 'number', label: 'S. No.', weight: 5 },
    { key: 'product', label: 'Product', weight: 20 },
    { key: 'structure', label: 'Structure', weight: 22 },
    { key: 'quantity', label: 'Qty', weight: 10 },
    { key: 'rate', label: 'Rate', weight: 10 },
    ...(showDiscount ? [{ key: 'discount', label: 'Disc.', weight: 8 }] : []),
    { key: 'taxable', label: 'Taxable', weight: 14 },
    ...(showGst ? [{ key: 'gst', label: 'GST', weight: 6 }] : []),
    { key: 'total', label: 'Total', weight: 15 },
  ];
  const totalWeight = columns.reduce((total, column) => total + column.weight, 0);

  return (
    <table className="quotation-print-table">
      <colgroup>
        {columns.map((column) => (
          <col key={column.key} style={{ width: `${(column.weight / totalWeight) * 100}%` }} />
        ))}
      </colgroup>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.key} className={`quotation-print-${column.key}`}>
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {items.map((item, pageIndex) => {
          const itemIndex = startIndex + pageIndex;
          const calculation = summary.itemsCalculated[itemIndex];
          return (
            <tr key={item.id}>
              <td className="quotation-print-number">{itemIndex + 1}</td>
              <td className="quotation-print-product">
                <strong>{item.productName}</strong>
                {item.productCode && <small>Code: {item.productCode}</small>}
              </td>
              <td className="quotation-print-structure">{item.structure}</td>
              <td className="quotation-print-numeric">
                {item.quantity.toLocaleString('en-IN')} {item.unit}
              </td>
              <td className="quotation-print-numeric">{formatINR(item.rate)}</td>
              {showDiscount && (
                <td className="quotation-print-numeric quotation-print-discount">
                  {calculation && calculation.itemDiscountAmount > 0
                    ? `- ${formatINR(calculation.itemDiscountAmount)}`
                    : '—'}
                </td>
              )}
              <td className="quotation-print-numeric">
                {formatINR(calculation?.netTaxableAmount ?? item.quantity * item.rate)}
              </td>
              {showGst && <td className="quotation-print-numeric">{item.gstRate}%</td>}
              <td className="quotation-print-numeric quotation-print-total">
                {formatINR(calculation?.lineTotal ?? item.quantity * item.rate)}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function QuotationTotals({
  quotation,
  summary,
}: {
  quotation: Quotation;
  summary: QuotationCalculationSummary;
}) {
  return (
    <div className="quotation-print-closing-grid">
      <section className="quotation-print-terms">
        <h2>Terms &amp; Conditions</h2>
        <dl>
          <div><dt>Cylinder Cost</dt><dd>{quotation.terms.cylinderCost || 'By RMG'}</dd></div>
          <div><dt>Transportation</dt><dd>{quotation.terms.transportation || 'Included'}</dd></div>
          <div><dt>GST Terms</dt><dd>{quotation.terms.gstTerms || 'Extra as applicable'}</dd></div>
          <div><dt>Payment Terms</dt><dd>{quotation.terms.paymentTerms || '30 Days'}</dd></div>
          {quotation.terms.deliveryTime && (
            <div><dt>Delivery</dt><dd>{quotation.terms.deliveryTime}</dd></div>
          )}
        </dl>
        {quotation.terms.notes && <p>{quotation.terms.notes}</p>}
      </section>

      <section className="quotation-print-summary">
        <h2>Commercial Summary</h2>
        <dl>
          <div><dt>Gross Subtotal</dt><dd>{formatINR(summary.grossSubtotal)}</dd></div>
          {summary.itemDiscountsTotal > 0 && (
            <div><dt>Item Discounts</dt><dd>- {formatINR(summary.itemDiscountsTotal)}</dd></div>
          )}
          {summary.overallDiscountAmount > 0 && (
            <div><dt>Overall Discount</dt><dd>- {formatINR(summary.overallDiscountAmount)}</dd></div>
          )}
          <div><dt>Taxable Amount</dt><dd>{formatINR(summary.taxableAmount)}</dd></div>
          {quotation.gstMode === 'IGST' && (
            <div><dt>Integrated GST (IGST)</dt><dd>{formatINR(summary.totalIgst)}</dd></div>
          )}
          {quotation.gstMode === 'CGST_SGST' && (
            <>
              <div><dt>Central GST (CGST)</dt><dd>{formatINR(summary.totalCgst)}</dd></div>
              <div><dt>State GST (SGST)</dt><dd>{formatINR(summary.totalSgst)}</dd></div>
            </>
          )}
          {summary.roundOff !== 0 && (
            <div><dt>Round Off</dt><dd>{formatINR(summary.roundOff)}</dd></div>
          )}
          <div className="quotation-print-final-total">
            <dt>Final Payable Amount</dt><dd>{formatINR(summary.finalPayableAmount)}</dd>
          </div>
        </dl>
        <p className="quotation-print-amount-words">
          {numberToWordsINR(summary.finalPayableAmount)}
        </p>
      </section>
    </div>
  );
}

export default function QuotationPrintDocument({
  quotation,
  settings,
  styleMode,
}: QuotationPrintDocumentProps) {
  const summary = calculateQuotationSummary(
    quotation.items,
    quotation.gstMode,
    quotation.overallDiscountType,
    quotation.overallDiscountValue,
    quotation.autoRoundOff,
    quotation.manualRoundOff
  );
  const pages = paginateItems(quotation.items);
  const formattedDate = getQuotationDate(quotation.date);

  return (
    <div id="quotation-print-document" className="quotation-print-document">
      {pages.map((page, pageIndex) => (
        <section
          key={`${page.startIndex}-${page.items.length}`}
          className={`quotation-print-page${page.isLast ? ' quotation-print-page-last' : ''}`}
          data-template={styleMode}
        >
          {styleMode === 'OFFICIAL_LETTERHEAD' ? (
            <Image
              src="/assets/aistudio/rmg_letterhead_bg.png"
              alt=""
              fill
              sizes="210mm"
              loading="eager"
              className="quotation-print-background"
            />
          ) : (
            <div className="quotation-print-graphic-background" />
          )}

          <div className="quotation-print-brand">
            {styleMode === 'GRAPHIC_BANNER' && (
              <Image
                src="/assets/aistudio/rmg_icon.png"
                alt=""
                width={46}
                height={46}
                className="quotation-print-logo"
              />
            )}
            <div>
              <strong>{settings.companyName}</strong>
              <span>{settings.tagline}</span>
            </div>
          </div>
          <div className="quotation-print-title">PRICE QUOTATION</div>

          <div className={`quotation-print-content${page.isFirst ? ' quotation-print-content-first' : ''}`}>
            {page.isFirst ? (
              <>
                <div className="quotation-print-customer">
                  <div>
                    <span className="quotation-print-to">To,</span>
                    <strong className="quotation-print-customer-name">{quotation.customerName}</strong>
                    {quotation.contactPerson && (
                      <span><b>Kind Attn.:</b> {quotation.contactPerson}</span>
                    )}
                    {quotation.designation && (
                      <span><b>Designation:</b> {quotation.designation}</span>
                    )}
                    {quotation.customerAddress && <span>{quotation.customerAddress}</span>}
                    {quotation.customerGstin && (
                      <span><b>GSTIN:</b> {quotation.customerGstin}</span>
                    )}
                  </div>
                  <div className="quotation-print-reference">
                    <div><span>Date</span><strong>{formattedDate}</strong></div>
                    <div><span>Quotation No.</span><strong>{quotation.quotationNumber}</strong></div>
                  </div>
                </div>
                <div className="quotation-print-intro">
                  <strong>Dear Sir,</strong>
                  <p>
                    Thank you for your valued enquiry. We are pleased to submit our best
                    commercial quotation for the following packaging products:
                  </p>
                </div>
              </>
            ) : (
              <div className="quotation-print-continuation">
                <strong>{quotation.customerName}</strong>
                <span>Quotation No.: {quotation.quotationNumber}</span>
                <span>Page {pageIndex + 1} of {pages.length}</span>
              </div>
            )}

            <QuotationItemsTable
              quotation={quotation}
              items={page.items}
              startIndex={page.startIndex}
              summary={summary}
            />

            {page.isLast && (
              <>
                <QuotationTotals quotation={quotation} summary={summary} />
                <div className="quotation-print-signoff">
                  <p>We look forward to your valuable order and a long-term business association.</p>
                  <span>With Regards,</span>
                  <strong>{settings.companyName}</strong>
                  <small>Authorized Commercial Signatory</small>
                </div>
              </>
            )}
          </div>

          <footer className="quotation-print-footer">
            <div className="quotation-print-offices">
              <div><strong>Registered Office</strong><span>{settings.registeredOffice}</span></div>
              <div><strong>Admin Office</strong><span>{settings.adminOffice}</span></div>
              <div><strong>Factory</strong><span>{settings.factory}</span></div>
            </div>
            <div className="quotation-print-contact">
              <span>{settings.email}</span>
              <span>{settings.phone}</span>
              {settings.gstin && <span>GSTIN: {settings.gstin}</span>}
            </div>
          </footer>
        </section>
      ))}
    </div>
  );
}
