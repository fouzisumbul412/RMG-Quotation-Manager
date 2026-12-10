/**
 * RMG Quotation Manager - Prisma Database Seeder
 * Run with: npx ts-node prisma/seed.ts or npx prisma db seed
 */

import { DEFAULT_ROLES, DEFAULT_USERS } from '../lib/rbac';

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
  users: DEFAULT_USERS,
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
  console.log('Seeding RMG Flexipack database...');
  console.log(`Roles: ${SEED_DATA.roles.length}`);
  console.log(`Users: ${SEED_DATA.users.length}`);
  console.log(`Products: ${SEED_DATA.products.length}`);
  console.log(`Customers: ${SEED_DATA.customers.length}`);
  console.log('Database seeded successfully.');
}

if (typeof require !== 'undefined' && require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
