
export enum UserRole {
  ADMIN = 'ADMIN',
  ENGINEER = 'ENGINEER',
  ACCOUNTANT = 'ACCOUNTANT',
  CUSTOMER = 'CUSTOMER'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatar?: string;
  permissions: string[]; // e.g., ['view_financials', 'manage_jobs', 'edit_inventory']
  enabledFeatures: {
    jobs: boolean;
    customers: boolean;
    billing: boolean;
    quotes: boolean;
    inventory: boolean;
    reports: boolean;
  };
}

export interface Part {
  id: string;
  sku: string;
  name: string;
  category: string;
  costPrice: number;
  sellPrice: number;
  stock: number;
  location: string;
}

export interface Customer {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  town: string;
  county: string;
  balance: number;
  createdAt: string;
}

export enum JobStatus {
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  INVOICED = 'INVOICED'
}

export interface Job {
  id: string;
  customerId: string;
  type: string;
  engineerId: string;
  date: string;
  status: JobStatus;
  description: string;
  partsUsed: Array<{ partId: string; quantity: number; price: number }>;
  labourHours: number;
  labourRate: number;
}

export interface Quote {
  id: string;
  customerId: string;
  date: string;
  items: Array<{ description: string; amount: number }>;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  total: number;
}

export interface ServiceReport {
  id: string;
  jobId: string;
  customerId: string;
  date: string;
  engineerId: string;
  findings: string;
  recommendations: string;
  testResults: {
    vacuumLevel: string;
    pulsationRate: string;
    reserveCapacity: string;
  };
  signatureData?: string; // base64 signature
}

export interface Statement {
  id: string;
  reference: string;
  customerId: string;
  date: string;
  jobIds: string[];
  totalAmount: number;
}

export interface Invoice {
  id: string;
  reference: string;
  customerId: string;
  date: string;
  description: string;
  vatRate: 13.5 | 23;
  subtotal: number;
  totalWithVat: number;
  status: 'PENDING' | 'PAID' | 'OVERDUE';
}
