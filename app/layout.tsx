import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'RMG Quotation Manager | RMG Flexipack LLP',
  description: 'Enterprise Quotation, Product Catalog, GST & Discount Calculation Management System for RMG Flexipack LLP.',
  openGraph: {
    title: 'RMG Quotation Manager | RMG Flexipack LLP',
    description: 'Enterprise Quotation, Product Catalog, GST & Discount Calculation Management System for RMG Flexipack LLP.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RMG Quotation Manager | RMG Flexipack LLP',
    description: 'Enterprise Quotation, Product Catalog, GST & Discount Calculation Management System for RMG Flexipack LLP.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-blue-600 selection:text-white dark:bg-slate-950 dark:text-slate-100" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
