
import { UserRole, User, Customer, Part, Job, JobStatus } from './types';

export const mockUsers: User[] = [
  { 
    id: 'u1', 
    name: 'John Condon', 
    role: UserRole.ADMIN, 
    avatar: 'JC', 
    permissions: ['all'],
    enabledFeatures: { jobs: true, customers: true, billing: true, quotes: true, inventory: true, reports: true }
  },
  { 
    id: 'u2', 
    name: 'Pat O\'Brien', 
    role: UserRole.ENGINEER, 
    avatar: 'PO', 
    permissions: ['manage_jobs', 'edit_inventory'],
    enabledFeatures: { jobs: true, customers: true, billing: false, quotes: true, inventory: true, reports: true }
  },
  { 
    id: 'u3', 
    name: 'Accounting Dept', 
    role: UserRole.ACCOUNTANT, 
    avatar: 'AD', 
    permissions: ['view_financials'],
    enabledFeatures: { jobs: false, customers: true, billing: true, quotes: false, inventory: false, reports: false }
  }
];

export const mockCustomers: Customer[] = [
  {
    id: 'c1',
    name: 'Murphy Farm Ltd',
    contactPerson: 'John Murphy',
    email: 'john@murphyfarm.ie',
    phone: '025 84234',
    address: 'Main Street',
    town: 'Mitchelstown',
    county: 'Cork',
    balance: 4280,
    createdAt: '2024-03-15T10:00:00Z'
  },
  {
    id: 'c2',
    name: 'O\'Sullivan Dairy',
    contactPerson: 'Michael O\'Sullivan',
    email: 'michael@osullivandairy.ie',
    phone: '025 31156',
    address: 'Dublin Road',
    town: 'Fermoy',
    county: 'Cork',
    balance: 2150,
    createdAt: '2024-06-20T14:30:00Z'
  }
];

export const mockParts: Part[] = [
  { id: 'p1', sku: 'DLV-98472', name: 'Pulsator Assembly', category: 'Milking', costPrice: 142.5, sellPrice: 199, stock: 24, location: 'A1' },
  { id: 'p2', sku: 'DLV-82341', name: 'Vacuum Pump', category: 'Pumps', costPrice: 685, sellPrice: 945, stock: 8, location: 'B2' },
  { id: 'p3', sku: 'DLV-73829', name: 'Liner Set (4pc)', category: 'Consumables', costPrice: 28.9, sellPrice: 42, stock: 156, location: 'C1' }
];

export const mockJobs: Job[] = [
  {
    id: 'JOB-2847',
    customerId: 'c1',
    type: 'Milking System Service',
    engineerId: 'u2',
    date: '2025-01-28',
    status: JobStatus.COMPLETED,
    description: 'Full service of milking parlor. Replaced liners and checked vacuum levels.',
    labourHours: 3.5,
    labourRate: 60,
    partsUsed: [
      { partId: 'p3', quantity: 2, price: 42 },
      { partId: 'p1', quantity: 1, price: 199 }
    ]
  }
];
