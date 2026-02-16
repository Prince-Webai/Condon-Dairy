
import { Customer, Job, Part, Quote, ServiceReport, Invoice, Statement, User } from '../types';
import { mockCustomers, mockJobs, mockParts, mockUsers } from '../data';

const STORAGE_KEY = 'condon_dairy_db_v4';

interface DBState {
  customers: Customer[];
  jobs: Job[];
  parts: Part[];
  quotes: Quote[];
  reports: ServiceReport[];
  invoices: Invoice[];
  statements: Statement[];
  users: User[];
}

const getInitialState = (): DBState => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) return JSON.parse(stored);
  return {
    customers: mockCustomers,
    jobs: mockJobs,
    parts: mockParts,
    quotes: [],
    reports: [],
    invoices: [],
    statements: [],
    users: mockUsers
  };
};

let state: DBState = getInitialState();

const persist = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

export const db = {
  // Users (for permissions)
  getUsers: async () => [...state.users],
  updateUser: async (u: User) => {
    const idx = state.users.findIndex(curr => curr.id === u.id);
    if (idx > -1) state.users[idx] = u;
    persist();
    return u;
  },

  // Customers
  getCustomers: async () => [...state.customers],
  upsertCustomer: async (c: Customer) => {
    const index = state.customers.findIndex(curr => curr.id === c.id);
    if (index > -1) state.customers[index] = { ...state.customers[index], ...c };
    else state.customers.push(c);
    persist();
    return c;
  },
  deleteCustomer: async (id: string) => { 
    state.customers = state.customers.filter(c => c.id !== id); 
    persist(); 
  },

  // Jobs
  getJobs: async () => [...state.jobs],
  upsertJob: async (j: Job) => {
    const index = state.jobs.findIndex(curr => curr.id === j.id);
    if (index > -1) state.jobs[index] = { ...state.jobs[index], ...j };
    else state.jobs.push(j);
    persist();
    return j;
  },
  deleteJob: async (id: string) => { 
    state.jobs = state.jobs.filter(j => j.id !== id); 
    persist(); 
  },

  // Parts
  getParts: async () => [...state.parts],
  upsertPart: async (p: Part) => {
    const index = state.parts.findIndex(curr => curr.id === p.id);
    if (index > -1) state.parts[index] = { ...state.parts[index], ...p };
    else state.parts.push(p);
    persist();
    return p;
  },

  // Quotes
  getQuotes: async () => [...state.quotes],
  upsertQuote: async (q: Quote) => {
    const index = state.quotes.findIndex(curr => curr.id === q.id);
    if (index > -1) state.quotes[index] = { ...state.quotes[index], ...q };
    else state.quotes.push(q);
    persist();
    return q;
  },

  // Reports
  getReports: async () => [...state.reports],
  addReport: async (r: ServiceReport) => {
    state.reports.unshift(r);
    persist();
    return r;
  },

  // Billing Documents
  getInvoices: async () => [...state.invoices],
  addInvoice: async (inv: Invoice) => { 
    state.invoices.unshift(inv); 
    persist(); 
    return inv; 
  },
  getStatements: async () => [...state.statements],
  addStatement: async (stmt: Statement) => { 
    state.statements.unshift(stmt); 
    persist(); 
    return stmt; 
  }
};
