/**
 * RMG Quotation Manager - Prisma Database Seeder
 * Run with: npm run db:seed
 */

import { DEFAULT_ROLES } from '../lib/rbac';
import { prisma } from '../lib/prisma';
import { hashPassword } from '../lib/password';

export const SEED_DATA = {
  company: {
    id: 'default',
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
  },
  roles: DEFAULT_ROLES,
  products: [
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
    },
  ],
  customers: [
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
    },
  ],
};

export async function main() {
  const adminEmail = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword || adminPassword.length < 12) {
    throw new Error(
      'Set INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD (at least 12 characters) before seeding.'
    );
  }

  console.log('Seeding RMG Flexipack database...');
  for (const role of SEED_DATA.roles) {
    await prisma.role.upsert({
      where: { key: role.key },
      create: role,
      update: {},
    });
  }

  for (const product of SEED_DATA.products) {
    await prisma.product.upsert({
      where: { code: product.code },
      create: product,
      update: {},
    });
  }

  for (const customer of SEED_DATA.customers) {
    await prisma.customer.upsert({
      where: { id: customer.id },
      create: customer,
      update: {},
    });
  }

  await prisma.companySetting.upsert({
    where: { id: SEED_DATA.company.id },
    create: SEED_DATA.company,
    update: {},
  });

  const adminName = process.env.INITIAL_ADMIN_NAME?.trim() || 'RMG Administrator';
  const initials = adminName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  await prisma.user.upsert({
    where: { email: adminEmail },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash: hashPassword(adminPassword),
      role: 'super_admin',
      designation: 'System Administrator',
      department: 'Administration',
      initials,
      isActive: true,
    },
    update: {},
  });

  console.log('Database seed completed. Existing records were left unchanged.');
}

main()
  .catch((error) => {
    console.error('Database seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
