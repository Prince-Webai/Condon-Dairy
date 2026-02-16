
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  LayoutDashboard, Wrench, Users, Package, FileText, Quote as QuoteIcon, 
  Menu, X, Plus, CreditCard, BarChart3, Settings, ChevronRight, Search, 
  Trash2, Edit3, Eye, Download, LogOut, CheckCircle2, AlertCircle, Home,
  Sparkles, Save, Filter, MoreVertical, RefreshCw, ShoppingCart, Info,
  PenTool, ShieldCheck, ClipboardCheck, History, MoreHorizontal, ArrowLeft,
  FileCheck, Receipt, Calendar, ExternalLink
} from 'lucide-react';
import { User, UserRole, Customer, Job, Part, JobStatus, Quote, ServiceReport, Invoice, Statement } from './types';
import { db } from './services/dbService';
import { generateStatementPDF, generateInvoicePDF } from './services/pdfService';

const App: React.FC = () => {
  // Auth & Navigation
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [systemUsers, setSystemUsers] = useState<User[]>([]);
  const [activeView, setActiveView] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Domain State
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [parts, setParts] = useState<Part[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [statements, setStatements] = useState<Statement[]>([]);
  const [reports, setReports] = useState<ServiceReport[]>([]);
  
  // Modals
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [previewJob, setPreviewJob] = useState<Job | null>(null);
  const [editingPart, setEditingPart] = useState<Part | null>(null);
  const [serviceReportJob, setServiceReportJob] = useState<Job | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState<{show: boolean, customerId?: string}>({show: false});
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<{show: boolean, type: string, id: string} | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<{ type: 'INVOICE' | 'STATEMENT' | 'REPORT', data: any } | null>(null);

  // Load Data
  const refreshData = async () => {
    const [c, j, p, q, inv, stmt, rpts, users] = await Promise.all([
      db.getCustomers(), 
      db.getJobs(), 
      db.getParts(),
      db.getQuotes(),
      db.getInvoices(),
      db.getStatements(),
      db.getReports(),
      db.getUsers()
    ]);
    setCustomers(c);
    setJobs(j);
    setParts(p);
    setQuotes(q);
    setInvoices(inv);
    setStatements(stmt);
    setReports(rpts);
    setSystemUsers(users);
    
    if (!currentUser && users.length > 0) {
      setCurrentUser(users[0]);
    } else if (currentUser) {
      const updatedMe = users.find(u => u.id === currentUser.id);
      if (updatedMe) setCurrentUser(updatedMe);
    }
  };

  useEffect(() => { refreshData(); }, []);

  // Filter Logic
  const filteredData = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return {
      customers: customers.filter(c => c.name.toLowerCase().includes(query) || c.town.toLowerCase().includes(query)),
      jobs: jobs.filter(j => {
        const c = customers.find(cust => cust.id === j.customerId);
        return j.id.toLowerCase().includes(query) || j.type.toLowerCase().includes(query) || c?.name.toLowerCase().includes(query);
      }),
      parts: parts.filter(p => p.name.toLowerCase().includes(query) || p.sku.toLowerCase().includes(query) || p.category.toLowerCase().includes(query)),
      vault: [...invoices, ...statements].filter(doc => doc.reference?.toLowerCase().includes(query))
    };
  }, [searchQuery, customers, jobs, parts, invoices, statements]);

  // RBAC Helpers
  const canView = (feature: keyof User['enabledFeatures']) => {
    if (!currentUser) return false;
    if (currentUser.role === UserRole.ADMIN) return true;
    return currentUser.enabledFeatures[feature];
  };

  const handleDelete = async () => {
    if (!showDeleteConfirm) return;
    const { type, id } = showDeleteConfirm;
    if (type === 'customer') await db.deleteCustomer(id);
    if (type === 'job') await db.deleteJob(id);
    await refreshData();
    setShowDeleteConfirm(null);
  };

  const NavItem = ({ id, icon: Icon, label, feature }: { id: string, icon: any, label: string, feature: keyof User['enabledFeatures'] }) => {
    if (!canView(feature)) return null;
    return (
      <button
        onClick={() => { setActiveView(id); setIsSidebarOpen(false); }}
        className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all ${activeView === id ? 'bg-[#0051A5] text-white shadow-lg' : 'text-slate-600 hover:bg-slate-100'}`}
      >
        <Icon size={20} />
        <span className="font-bold text-sm">{label}</span>
      </button>
    );
  };

  if (!currentUser) return <div className="h-[100dvh] flex items-center justify-center font-black text-[#0051A5] animate-pulse">BOOTING CONDON DAIRY...</div>;

  return (
    <div className="flex h-[100dvh] bg-[#F1F5F9] overflow-hidden text-slate-900 relative">
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[45] md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-[50] w-72 bg-white border-r border-slate-200 transform transition-transform duration-300 md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full p-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#0051A5] rounded-xl flex items-center justify-center text-white font-bold text-lg font-grotesk">CD</div>
              <div>
                <h1 className="font-grotesk font-bold text-slate-900 text-sm">Condon Dairy</h1>
                <p className="text-[10px] text-[#FF6B00] font-bold uppercase tracking-widest leading-none">Enterprise ERP</p>
              </div>
            </div>
            <button className="md:hidden p-2 text-slate-600 hover:bg-slate-50 rounded-xl" onClick={() => setIsSidebarOpen(false)}><X size={20} /></button>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto pr-2 custom-scrollbar">
            <p className="px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 mt-4">Operations</p>
            <NavItem id="dashboard" icon={LayoutDashboard} label="Dashboard" feature="jobs" />
            <NavItem id="jobs" icon={Wrench} label="Service Jobs" feature="jobs" />
            <NavItem id="customers" icon={Users} label="Customers" feature="customers" />
            
            <p className="px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest my-4">Financials</p>
            <NavItem id="billing" icon={CreditCard} label="Billing Hub" feature="billing" />
            <NavItem id="quotes" icon={QuoteIcon} label="Quotes" feature="quotes" />
            <NavItem id="statements" icon={FileText} label="Document Vault" feature="billing" />

            <p className="px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest my-4">Assets</p>
            <NavItem id="inventory" icon={Package} label="Parts Catalog" feature="inventory" />
            <NavItem id="reports" icon={ClipboardCheck} label="Service Reports" feature="reports" />
          </nav>

          <div className="mt-auto space-y-3 pt-4">
             {currentUser.role === UserRole.ADMIN && (
               <button onClick={() => setShowSettings(true)} className="w-full flex items-center justify-center gap-2 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold text-xs hover:bg-slate-200 transition-all border border-slate-200">
                 <Settings size={16} /> System Settings
               </button>
             )}
             <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200 shadow-sm">
               <div className="w-10 h-10 bg-white border border-slate-300 rounded-full flex items-center justify-center text-[#0051A5] font-black text-xs">
                 {currentUser.avatar}
               </div>
               <div className="flex-1 min-w-0">
                 <p className="text-xs font-black truncate text-slate-900">{currentUser.name}</p>
                 <p className="text-[10px] text-slate-500 font-bold uppercase">{currentUser.role}</p>
               </div>
               <button onClick={() => {
                 const next = (systemUsers.indexOf(systemUsers.find(u => u.id === currentUser.id)!) + 1) % systemUsers.length;
                 setCurrentUser(systemUsers[next]);
               }} className="p-2 hover:bg-white rounded-lg transition-colors text-[#0051A5] bg-white shadow-sm border border-slate-200">
                 <RefreshCw size={14} />
               </button>
             </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 h-[100dvh] overflow-hidden pb-20 md:pb-0">
        <header className="h-16 md:h-20 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 shrink-0 z-20">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2.5 bg-slate-100 rounded-xl text-slate-700 active:scale-95 transition-all" onClick={() => setIsSidebarOpen(true)}>
              <Menu size={22} />
            </button>
            <h2 className="text-lg font-grotesk font-black text-slate-900 capitalize hidden sm:block">
              {activeView.replace('_', ' ')}
            </h2>
          </div>

          <div className="flex-1 max-w-md mx-3 md:mx-8">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#0051A5]" size={18} />
              <input 
                type="text" 
                placeholder={`Search ${activeView}...`} 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border-slate-200 border text-slate-900 focus:border-[#0051A5] focus:bg-white rounded-xl text-sm font-semibold outline-none transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          <button 
            onClick={() => {
              if (activeView === 'customers') setEditingCustomer({ id: `CUST-${Date.now()}`, name: '', contactPerson: '', email: '', phone: '', address: '', town: '', county: '', balance: 0, createdAt: new Date().toISOString() });
              else if (activeView === 'inventory') setEditingPart({ id: `PART-${Date.now()}`, sku: '', name: '', category: '', costPrice: 0, sellPrice: 0, stock: 0, location: '' });
              else setEditingJob({ id: `JOB-${Math.floor(Math.random()*9000+1000)}`, customerId: '', type: '', engineerId: currentUser.id, date: new Date().toISOString().split('T')[0], status: JobStatus.SCHEDULED, description: '', partsUsed: [], labourHours: 0, labourRate: 60 });
            }}
            className="bg-[#0051A5] text-white p-2.5 sm:px-5 sm:py-2.5 rounded-xl font-black text-xs shadow-lg hover:brightness-110 active:scale-95 transition-all flex items-center gap-2"
          >
            <Plus size={20} className="sm:w-4 sm:h-4" /> <span className="hidden sm:inline">Add New</span>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 md:space-y-8 custom-scrollbar">
          {activeView === 'dashboard' && <DashboardView jobs={jobs} customers={customers} parts={parts} onPreviewJob={setPreviewJob} />}
          {activeView === 'jobs' && <JobsView jobs={filteredData.jobs} customers={customers} onEdit={setEditingJob} onPreview={setPreviewJob} onReport={setServiceReportJob} onDelete={(id) => setShowDeleteConfirm({show: true, type: 'job', id})} />}
          {activeView === 'customers' && <CustomersView customers={filteredData.customers} onEdit={setEditingCustomer} onDelete={(id) => setShowDeleteConfirm({show: true, type: 'customer', id})} />}
          {activeView === 'billing' && <BillingView customers={customers} jobs={jobs} onGenerate={(cid) => setShowInvoiceModal({show: true, customerId: cid})} />}
          {activeView === 'quotes' && <QuotesView quotes={quotes} customers={customers} />}
          {activeView === 'inventory' && <InventoryView parts={filteredData.parts} onEdit={setEditingPart} />}
          {activeView === 'statements' && <StatementsListView invoices={invoices} statements={statements} customers={customers} onPreview={(type, data) => setPreviewDoc({type, data})} />}
          {activeView === 'reports' && <ServiceReportsView reports={reports} customers={customers} onPreview={(r) => setPreviewDoc({type: 'REPORT', data: r})} />}
        </div>

        <MobileNav active={activeView} set={setActiveView} canView={canView} />
      </main>

      {editingCustomer && <CustomerModal customer={editingCustomer} onSave={async (c) => { await db.upsertCustomer(c); await refreshData(); setEditingCustomer(null); }} onClose={() => setEditingCustomer(null)} />}
      {editingJob && <JobModal job={editingJob} customers={customers} partsCatalog={parts} onSave={async (j) => { await db.upsertJob(j); await refreshData(); setEditingJob(null); }} onClose={() => setEditingJob(null)} />}
      {editingPart && <PartModal part={editingPart} onSave={async (p) => { await db.upsertPart(p); await refreshData(); setEditingPart(null); }} onClose={() => setEditingPart(null)} />}
      {previewJob && <JobPreviewModal job={previewJob} customer={customers.find(c => c.id === previewJob.customerId)} partsCatalog={parts} onClose={() => setPreviewJob(null)} />}
      {serviceReportJob && <ServiceReportModal job={serviceReportJob} customer={customers.find(c => c.id === serviceReportJob.customerId)} onSave={async (r) => { await db.addReport(r); await db.upsertJob({...serviceReportJob, status: JobStatus.COMPLETED}); await refreshData(); setServiceReportJob(null); }} onClose={() => setServiceReportJob(null)} />}
      {showDeleteConfirm && <DeleteConfirmModal item={showDeleteConfirm} onConfirm={handleDelete} onCancel={() => setShowDeleteConfirm(null)} />}
      {showInvoiceModal.show && <InvoiceGenerationModal customerId={showInvoiceModal.customerId!} customers={customers} jobs={jobs} parts={parts} onDone={async () => { await refreshData(); setShowInvoiceModal({show: false}); setActiveView('statements'); }} onClose={() => setShowInvoiceModal({show: false})} />}
      {showSettings && <PermissionsModal users={systemUsers} onUpdate={async (u) => { await db.updateUser(u); await refreshData(); }} onClose={() => setShowSettings(false)} />}
      {previewDoc && <DocumentPreviewModal type={previewDoc.type} data={previewDoc.data} customers={customers} jobs={jobs} parts={parts} onClose={() => setPreviewDoc(null)} />}
    </div>
  );
};

// --- UI HELPERS ---

const ModalWrapper = ({ children, onClose, title, sub }: any) => (
  <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
    <div className="bg-white w-full max-w-2xl max-h-[92dvh] sm:max-h-[85vh] rounded-t-[2rem] sm:rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 duration-300 sm:zoom-in-95">
      <div className="p-5 md:p-8 bg-[#0051A5] text-white shrink-0 border-b border-white/10 relative">
         <div className="flex justify-between items-start relative z-10">
           <div>
              <h3 className="text-xl md:text-2xl font-black font-grotesk leading-tight">{title}</h3>
              {sub && <p className="text-blue-100 text-[10px] font-bold uppercase mt-1 tracking-widest leading-none">{sub}</p>}
           </div>
           <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl active:scale-95 transition-all"><X /></button>
         </div>
      </div>
      <div className="flex-1 overflow-y-auto p-5 md:p-8 space-y-6 md:space-y-8 custom-scrollbar">
        {children}
      </div>
    </div>
  </div>
);

const Input = ({ label, value, onChange, type = "text", className = "", placeholder = "" }: any) => (
  <div className={`space-y-1.5 ${className}`}>
    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-1">{label}</label>
    <div className="relative">
      {type === 'date' && <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />}
      <input 
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full ${type === 'date' ? 'pl-10' : 'px-4'} py-3 bg-white border border-slate-300 text-slate-900 focus:border-[#0051A5] focus:ring-2 focus:ring-[#0051A5]/10 rounded-xl outline-none font-bold text-sm transition-all`}
      />
    </div>
  </div>
);

const Select = ({ label, value, onChange, options, className = "", placeholder = "Choose..." }: any) => (
  <div className={`space-y-1.5 ${className}`}>
    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-1">{label}</label>
    <select 
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 focus:border-[#0051A5] focus:ring-2 focus:ring-[#0051A5]/10 rounded-xl outline-none font-bold text-sm transition-all appearance-none cursor-pointer"
      style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1.2rem' }}
    >
      <option value="" className="text-slate-400">{placeholder}</option>
      {options.map((opt: any) => (
        <option key={opt.id} value={opt.id} className="text-slate-900 bg-white py-2">
          {opt.name}
        </option>
      ))}
    </select>
  </div>
);

const StatCard = ({ label, val, icon: Icon, color }: any) => (
  <div className="bg-white p-4 md:p-6 rounded-[1.5rem] md:rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
    <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl flex items-center justify-center mb-4 md:mb-6 group-hover:scale-110 transition-transform ${color === 'blue' ? 'bg-blue-50 text-blue-600 border border-blue-100' : color === 'purple' ? 'bg-purple-50 text-purple-600 border border-purple-100' : color === 'emerald' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
      <Icon size={20} className="md:w-6 md:h-6" />
    </div>
    <p className="text-xl md:text-2xl font-black text-slate-900 leading-none mb-1 md:mb-2 font-grotesk">{val}</p>
    <p className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest">{label}</p>
  </div>
);

// --- MODALS ---

const CustomerModal = ({ customer, onSave, onClose }: any) => {
  const [formData, setFormData] = useState(customer);
  return (
    <ModalWrapper title="Client Profile" sub="Enterprise CRM Entry" onClose={onClose}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Business Name" value={formData.name} onChange={(v: string) => setFormData({...formData, name: v})} placeholder="e.g. Murphy Farm Ltd" className="md:col-span-2" />
          <Input label="Primary Contact" value={formData.contactPerson} onChange={(v: string) => setFormData({...formData, contactPerson: v})} placeholder="Contact Name" />
          <Input label="Phone Number" value={formData.phone} onChange={(v: string) => setFormData({...formData, phone: v})} placeholder="0xx xxxxxxx" />
          <Input label="Email Address" value={formData.email} onChange={(v: string) => setFormData({...formData, email: v})} placeholder="office@farm.ie" className="md:col-span-2" />
          <Input label="Street Address" value={formData.address} onChange={(v: string) => setFormData({...formData, address: v})} className="md:col-span-2" />
          <Input label="Town" value={formData.town} onChange={(v: string) => setFormData({...formData, town: v})} />
          <Input label="County" value={formData.county} onChange={(v: string) => setFormData({...formData, county: v})} />
        </div>
        <div className="pt-4 border-t border-slate-100">
           <button onClick={() => onSave(formData)} className="w-full py-4.5 bg-[#0051A5] text-white rounded-2xl font-black text-sm shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-3">
              <Save size={20} /> Commit Customer Data
           </button>
        </div>
    </ModalWrapper>
  );
};

const PartModal = ({ part, onSave, onClose }: any) => {
  const [formData, setFormData] = useState(part);
  return (
    <ModalWrapper title="Inventory Asset" sub="Catalog & Stock Control" onClose={onClose}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="SKU / Reference" value={formData.sku} onChange={(v: string) => setFormData({...formData, sku: v})} placeholder="DLV-XXXXX" />
          <Input label="Category" value={formData.category} onChange={(v: string) => setFormData({...formData, category: v})} placeholder="e.g. Consumables" />
          <Input label="Item Description" value={formData.name} onChange={(v: string) => setFormData({...formData, name: v})} placeholder="Official Part Name" className="md:col-span-2" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Unit Cost (€)" value={formData.costPrice} onChange={(v: any) => setFormData({...formData, costPrice: parseFloat(v) || 0})} type="number" />
            <Input label="Retail Price (€)" value={formData.sellPrice} onChange={(v: any) => setFormData({...formData, sellPrice: parseFloat(v) || 0})} type="number" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Current Stock" value={formData.stock} onChange={(v: any) => setFormData({...formData, stock: parseInt(v) || 0})} type="number" />
            <Input label="Warehouse Location" value={formData.location} onChange={(v: string) => setFormData({...formData, location: v})} placeholder="e.g. Bin B-12" />
          </div>
        </div>
        <div className="pt-4 border-t border-slate-100">
           <button onClick={() => onSave(formData)} className="w-full py-4.5 bg-[#0051A5] text-white rounded-2xl font-black text-sm shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-3">
              <Save size={20} /> Synchronize Catalog
           </button>
        </div>
    </ModalWrapper>
  );
};

const JobModal = ({ job, customers, partsCatalog, onSave, onClose }: any) => {
  const [formData, setFormData] = useState(job);
  
  const addPart = (partId: string) => {
    const part = partsCatalog.find((p: any) => p.id === partId);
    if (!part) return;
    const existing = formData.partsUsed.find((pu: any) => pu.partId === partId);
    if (existing) {
      setFormData({
        ...formData,
        partsUsed: formData.partsUsed.map((pu: any) => pu.partId === partId ? { ...pu, quantity: pu.quantity + 1 } : pu)
      });
    } else {
      setFormData({
        ...formData,
        partsUsed: [...formData.partsUsed, { partId, quantity: 1, price: part.sellPrice }]
      });
    }
  };

  const removePart = (partId: string) => {
    setFormData({ ...formData, partsUsed: formData.partsUsed.filter((pu: any) => pu.partId !== partId) });
  };

  const calculateTotal = () => {
    const labour = (formData.labourHours || 0) * (formData.labourRate || 0);
    const partsTotal = formData.partsUsed.reduce((sum: number, pu: any) => sum + (pu.quantity * pu.price), 0);
    return labour + partsTotal;
  };

  return (
    <ModalWrapper title={`Service Entry: ${formData.id}`} sub="Internal Record Management" onClose={onClose}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select 
            label="Farmer / Customer" 
            value={formData.customerId} 
            onChange={(v: string) => setFormData({...formData, customerId: v})}
            options={customers}
            placeholder="Select a customer..."
            className="md:col-span-2"
          />
          <Input label="Service Title" value={formData.type} onChange={(v: string) => setFormData({...formData, type: v})} placeholder="e.g. Milking Machine Service" className="md:col-span-2" />
          <Input label="Date Performed" type="date" value={formData.date} onChange={(v: string) => setFormData({...formData, date: v})} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Labour (Hrs)" value={formData.labourHours} onChange={(v: any) => setFormData({...formData, labourHours: parseFloat(v) || 0})} type="number" />
            <Input label="Rate (€/Hr)" value={formData.labourRate} onChange={(v: any) => setFormData({...formData, labourRate: parseFloat(v) || 0})} type="number" />
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2 pl-1"><ShoppingCart size={14}/> Part Inventory Log</label>
          <select 
            className="w-full px-4 py-3 bg-slate-50 border border-slate-300 text-slate-900 rounded-xl outline-none font-bold text-sm focus:border-[#0051A5]"
            onChange={(e) => e.target.value && addPart(e.target.value)}
            value=""
          >
            <option value="">Search Part Catalog...</option>
            {partsCatalog.map((p: any) => (
              <option key={p.id} value={p.id} disabled={p.stock <= 0} className="text-slate-900">
                {p.name} (€{p.sellPrice})
              </option>
            ))}
          </select>
          <div className="space-y-2">
              {formData.partsUsed.map((pu: any) => {
                const part = partsCatalog.find((p: any) => p.id === pu.partId);
                return (
                  <div key={pu.partId} className="flex items-center justify-between p-3.5 bg-white border border-slate-200 rounded-xl shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#0051A5] text-white rounded-lg flex items-center justify-center font-bold text-xs">{pu.quantity}</div>
                        <div>
                            <p className="text-xs font-black text-slate-900">{part?.name}</p>
                            <p className="text-[9px] text-[#FF6B00] font-bold uppercase">€{pu.price} ea</p>
                        </div>
                      </div>
                      <button onClick={() => removePart(pu.partId)} className="p-2 text-slate-400 hover:text-red-500"><Trash2 size={16} /></button>
                  </div>
                );
              })}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-1">Technical Findings</label>
          <textarea 
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            className="w-full px-4 py-3.5 bg-white border border-slate-300 text-slate-900 focus:border-[#0051A5] rounded-xl outline-none font-bold text-sm h-28 resize-none"
            placeholder="Detailed technical notes..."
          />
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-col gap-4">
           <div className="flex justify-between items-center px-2">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Job Subtotal</span>
              <span className="text-2xl font-black text-[#0051A5] font-grotesk">€{calculateTotal().toFixed(2)}</span>
           </div>
           <button onClick={() => onSave(formData)} className="w-full py-4.5 bg-[#FF6B00] text-white rounded-2xl font-black text-sm shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-3">
              <Save size={20} /> Update Service Record
           </button>
        </div>
    </ModalWrapper>
  );
};

const ServiceReportModal = ({ job, customer, onSave, onClose }: any) => {
  const [formData, setFormData] = useState({
    id: `RPT-${Date.now()}`,
    jobId: job.id,
    customerId: job.customerId,
    date: new Date().toISOString().split('T')[0],
    findings: job.description || '',
    recommendations: '',
    testResults: { vacuumLevel: '42', pulsationRate: '60', reserveCapacity: '1200' },
    signatureData: ''
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isSigning, setIsSigning] = useState(false);

  const startSigning = (e: any) => {
    setIsSigning(true);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
    const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: any) => {
    if (!isSigning) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
    const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;
    ctx.lineTo(x, y);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (e.touches) e.preventDefault();
  };

  const stopSigning = () => setIsSigning(false);

  return (
    <ModalWrapper title="Service Finalization" sub="Final Report & Customer Acceptance" onClose={onClose}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Report Date" type="date" value={formData.date} onChange={(v: string) => setFormData({...formData, date: v})} />
          <div className="grid grid-cols-3 gap-3">
            <Input label="Vacuum (kPa)" value={formData.testResults.vacuumLevel} onChange={(v:any) => setFormData({...formData, testResults: {...formData.testResults, vacuumLevel: v}})} />
            <Input label="Pulsation (ppm)" value={formData.testResults.pulsationRate} onChange={(v:any) => setFormData({...formData, testResults: {...formData.testResults, pulsationRate: v}})} />
            <Input label="Reserve (L/m)" value={formData.testResults.reserveCapacity} onChange={(v:any) => setFormData({...formData, testResults: {...formData.testResults, reserveCapacity: v}})} />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-1">Detailed Findings</label>
          <textarea 
            value={formData.findings}
            onChange={(e) => setFormData({...formData, findings: e.target.value})}
            className="w-full px-4 py-3 bg-white border border-slate-300 text-slate-900 focus:border-[#0051A5] rounded-xl outline-none font-bold text-sm h-32 resize-none"
            placeholder="Document technical observations..."
          />
        </div>

        <div className="space-y-3">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Farmer Signature</label>
          <div className="border-2 border-dashed border-slate-200 bg-slate-50 rounded-2xl h-40 relative overflow-hidden">
             <canvas 
               ref={canvasRef} 
               width={600} 
               height={200} 
               className="w-full h-full cursor-crosshair touch-none"
               onMouseDown={startSigning}
               onMouseMove={draw}
               onMouseUp={stopSigning}
               onMouseLeave={stopSigning}
               onTouchStart={startSigning}
               onTouchMove={draw}
               onTouchEnd={stopSigning}
             />
             <p className="absolute bottom-2 left-0 right-0 text-center text-[8px] text-slate-400 font-bold uppercase pointer-events-none">Authorization Area</p>
          </div>
        </div>

        <button 
          onClick={() => onSave({...formData, signatureData: canvasRef.current?.toDataURL()})} 
          className="w-full py-4.5 bg-emerald-600 text-white rounded-2xl font-black text-sm shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-3"
        >
          <ClipboardCheck size={20} /> Close Job Cycle
        </button>
    </ModalWrapper>
  );
};

const InvoiceGenerationModal = ({ customerId, customers, jobs, parts, onDone, onClose }: any) => {
  const customer = customers.find((c:any) => c.id === customerId)!;
  const pendingJobs = jobs.filter((j:any) => j.customerId === customerId && j.status === JobStatus.COMPLETED);
  const [description, setDescription] = useState('Professional Dairy Service & Technical Component Upgrade');
  const [vatRate, setVatRate] = useState<13.5 | 23>(13.5);
  const [docDate, setDocDate] = useState(new Date().toISOString().split('T')[0]);
  const [processing, setProcessing] = useState(false);
  
  const totalAmount = pendingJobs.reduce((sum:any, job:any) => {
    const labour = job.labourHours * job.labourRate;
    const partsSum = job.partsUsed.reduce((s:any, p:any) => s + (p.quantity * p.price), 0);
    return sum + labour + partsSum;
  }, 0);

  const handleGenerate = async () => {
    setProcessing(true);
    const invoiceRef = `INV-${docDate.split('-')[0]}-${Math.floor(Math.random()*1000 + 100)}`;
    const stmtRef = `STMT-${docDate.split('-')[0]}-${Math.floor(Math.random()*1000 + 100)}`;
    
    const inv: Invoice = {
      id: `INV-${Date.now()}`,
      reference: invoiceRef,
      customerId,
      date: new Date(docDate).toISOString(),
      description,
      vatRate,
      subtotal: totalAmount,
      totalWithVat: totalAmount * (1 + vatRate/100),
      status: 'PENDING'
    };
    
    const stmt: Statement = {
       id: `STMT-${Date.now()}`,
       reference: stmtRef,
       customerId,
       date: new Date(docDate).toISOString(),
       jobIds: pendingJobs.map((j:any) => j.id),
       totalAmount
    };
    
    await db.addInvoice(inv);
    await db.addStatement(stmt);
    for(const j of pendingJobs) await db.upsertJob({ ...j, status: JobStatus.INVOICED });

    // Download locally
    generateStatementPDF(customer, pendingJobs, parts);
    generateInvoicePDF(customer, description, totalAmount, vatRate);
    
    setTimeout(() => {
      setProcessing(false);
      onDone(); // Redirects and refreshes state
    }, 1200);
  };

  return (
    <ModalWrapper title="Billing Engine" sub="Ledger Generation Cycle" onClose={onClose}>
        <div className="bg-slate-900 p-6 md:p-8 rounded-2xl text-white">
           <p className="text-[10px] font-black uppercase opacity-60">Subtotal Balance</p>
           <p className="text-4xl font-black font-grotesk mt-1">€{totalAmount.toLocaleString()}</p>
           <p className="text-[9px] text-blue-300 uppercase mt-2">{pendingJobs.length} Jobs Aggregated</p>
        </div>

        <div className="space-y-5">
           <Input label="Document Issue Date" type="date" value={docDate} onChange={setDocDate} />
           <Input label="Invoice Narrative (Accountant Record)" value={description} onChange={setDescription} />
           <div className="grid grid-cols-2 gap-3">
              {[13.5, 23].map(rate => (
                 <button key={rate} onClick={() => setVatRate(rate as any)} className={`py-4 rounded-xl font-black text-xs border-2 transition-all ${vatRate === rate ? 'bg-[#0051A5] border-[#0051A5] text-white shadow-lg' : 'bg-white border-slate-200 text-slate-500'}`}>{rate}% VAT</button>
              ))}
           </div>
        </div>

        <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 flex items-start gap-3">
           <CheckCircle2 className="text-emerald-600 shrink-0" size={18}/>
           <p className="text-[10px] font-bold text-emerald-800 leading-relaxed">This cycle will archive a Statement for the Farmer and a summary Invoice for the Accountant.</p>
        </div>

        <button disabled={processing} onClick={handleGenerate} className="w-full py-5 bg-[#FF6B00] text-white rounded-2xl font-black text-sm shadow-xl active:scale-[0.98] transition-all disabled:opacity-50">
           {processing ? 'Processing Digital Ledgers...' : 'Commit Billing Cycle'}
        </button>
    </ModalWrapper>
  );
};

const DocumentPreviewModal = ({ type, data, customers, jobs, parts, onClose }: any) => {
  const customer = customers.find((c: any) => c.id === data.customerId);
  const isInvoice = type === 'INVOICE';
  const isReport = type === 'REPORT';

  return (
    <ModalWrapper 
        title={isInvoice ? 'Invoice Preview' : isReport ? 'Service Report' : 'Statement Preview'} 
        sub={`Ref: ${data.reference || data.id}`} 
        onClose={onClose}
    >
      <div className="space-y-6">
        <div className="flex justify-between items-start border-b border-slate-100 pb-6">
          <div className="space-y-1">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Record Holder</h4>
            <p className="font-black text-slate-900 text-base">{customer?.name}</p>
            <p className="text-xs text-slate-500">{customer?.address}, {customer?.town}</p>
          </div>
          <div className="text-right space-y-1">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Document Date</h4>
            <p className="font-black text-slate-900 text-sm">{new Date(data.date).toLocaleDateString()}</p>
          </div>
        </div>

        {isInvoice ? (
          <div className="space-y-6">
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl">
               <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Accounting Narrative</h4>
               <p className="text-sm text-slate-800 font-bold leading-relaxed italic">"{data.description}"</p>
            </div>
            <div className="space-y-3">
               <div className="flex justify-between text-sm font-bold text-slate-600">
                  <span>Net Subtotal</span>
                  <span>€{data.subtotal.toFixed(2)}</span>
               </div>
               <div className="flex justify-between text-sm font-bold text-slate-600">
                  <span>VAT @ {data.vatRate}%</span>
                  <span>€{(data.totalWithVat - data.subtotal).toFixed(2)}</span>
               </div>
               <div className="flex justify-between items-center pt-4 border-t border-slate-200">
                  <span className="text-xs font-black text-slate-900 uppercase">Total Payable</span>
                  <span className="text-2xl font-black text-[#0051A5] font-grotesk">€{data.totalWithVat.toFixed(2)}</span>
               </div>
            </div>
          </div>
        ) : isReport ? (
          <div className="space-y-6">
             <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                   <p className="text-[9px] font-black text-slate-400 uppercase">Vacuum</p>
                   <p className="text-sm font-black text-slate-900">{data.testResults.vacuumLevel} kPa</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                   <p className="text-[9px] font-black text-slate-400 uppercase">Pulsation</p>
                   <p className="text-sm font-black text-slate-900">{data.testResults.pulsationRate} ppm</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                   <p className="text-[9px] font-black text-slate-400 uppercase">Reserve</p>
                   <p className="text-sm font-black text-slate-900">{data.testResults.reserveCapacity} L/m</p>
                </div>
             </div>
             <div className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Technician Findings</h4>
                <p className="text-sm text-slate-800 font-bold bg-slate-50 p-4 rounded-xl border border-slate-200 italic leading-relaxed">"{data.findings || 'No technical observations recorded.'}"</p>
             </div>
             {data.signatureData && (
                <div className="space-y-2">
                   <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Verified Signature</h4>
                   <img src={data.signatureData} className="w-full h-32 object-contain bg-slate-50 rounded-xl border border-slate-200" alt="Customer Signature" />
                </div>
             )}
          </div>
        ) : (
          <div className="space-y-6">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Statement Aggregation</h4>
            <div className="space-y-4">
              {data.jobIds.map((jid: string) => {
                const job = jobs.find((j: any) => j.id === jid);
                if (!job) return null;
                return (
                  <div key={jid} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex justify-between mb-3">
                       <span className="text-xs font-black text-slate-900">{job.type}</span>
                       <span className="text-[10px] font-bold text-slate-400 uppercase">{job.id}</span>
                    </div>
                    <div className="space-y-1 pl-2">
                       <div className="flex justify-between text-[11px] font-bold text-slate-600">
                          <span>Labour</span>
                          <span>€{(job.labourHours * job.labourRate).toFixed(2)}</span>
                       </div>
                       {job.partsUsed.map((pu: any, idx: number) => {
                         const part = parts.find((p: any) => p.id === pu.partId);
                         return (
                           <div key={idx} className="flex justify-between text-[11px] font-bold text-slate-500 italic">
                              <span>{part?.name} (x{pu.quantity})</span>
                              <span>€{(pu.quantity * pu.price).toFixed(2)}</span>
                           </div>
                         );
                       })}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-slate-200">
                <span className="text-xs font-black text-slate-900 uppercase">Statement Total</span>
                <span className="text-2xl font-black text-[#0051A5] font-grotesk">€{data.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        )}

        <div className="flex gap-3 mt-4">
           {!isReport && (
             <button 
               onClick={() => isInvoice ? generateInvoicePDF(customer, data.description, data.subtotal, data.vatRate) : generateStatementPDF(customer, data.jobIds.map((jid:any) => jobs.find((j:any) => j.id === jid)), parts)}
               className="flex-1 py-4 bg-[#0051A5] text-white rounded-2xl font-black text-sm shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-2"
             >
               <Download size={18} /> Download
             </button>
           )}
           <button onClick={onClose} className="flex-1 py-4 bg-slate-50 text-slate-600 rounded-2xl font-black text-sm active:scale-[0.98] uppercase">Close Preview</button>
        </div>
      </div>
    </ModalWrapper>
  );
};

// --- VIEWS ---

const DashboardView = ({ jobs, customers, parts, onPreviewJob }: any) => {
  const activeJobs = jobs.filter(j => j.status !== JobStatus.COMPLETED && j.status !== JobStatus.INVOICED);
  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StatCard label="Active Service" val={activeJobs.length} icon={Wrench} color="blue" />
        <StatCard label="Client Base" val={customers.length} icon={Users} color="purple" />
        <StatCard label="Awaiting Billing" val={`€${(customers.reduce((s,c)=>s+c.balance,0)/1000).toFixed(1)}k`} icon={CreditCard} color="emerald" />
        <StatCard label="Low Stock" val={parts.filter(p=>p.stock<10).length} icon={AlertCircle} color="red" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 md:gap-8">
        <div className="xl:col-span-2 bg-white p-5 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border border-slate-200 shadow-sm">
          <h3 className="font-grotesk font-black text-slate-900 mb-6 flex items-center gap-2 text-sm md:text-base"><Filter size={18}/> Operational Feed</h3>
          <div className="divide-y divide-slate-100">
            {activeJobs.slice(0, 5).map(j => (
              <div key={j.id} onClick={() => onPreviewJob(j)} className="py-4 flex items-center justify-between group cursor-pointer hover:bg-slate-50 px-2 rounded-xl transition-all">
                <div className="flex items-center gap-3 md:gap-4 overflow-hidden">
                  <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-100 border border-slate-200 rounded-xl flex items-center justify-center font-black text-slate-600 shrink-0">{customers.find(c=>c.id===j.customerId)?.name.charAt(0)}</div>
                  <div className="overflow-hidden">
                    <p className="text-xs md:text-sm font-black text-slate-900 truncate">{customers.find(c=>c.id===j.customerId)?.name}</p>
                    <p className="text-[9px] md:text-[10px] text-slate-500 font-bold uppercase truncate">{j.type} • {new Date(j.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                   <span className={`px-2 py-1 rounded-lg text-[9px] font-black ${j.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>{j.status}</span>
                   <ChevronRight size={18} className="text-slate-300 group-hover:text-[#0051A5]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const JobsView = ({ jobs, customers, onEdit, onPreview, onReport, onDelete }: any) => (
  <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-500">
    {jobs.map((j: Job) => (
      <div key={j.id} className="bg-white p-4 md:p-5 rounded-2xl md:rounded-[2rem] border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 group">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 md:w-14 md:h-14 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center text-slate-600 font-black text-lg shrink-0">
            {customers.find((c: any) => c.id === j.customerId)?.name.charAt(0) || '?'}
          </div>
          <div className="overflow-hidden">
            <div className="flex items-center gap-2 flex-wrap">
               <h4 className="font-black text-slate-900 text-sm md:text-base">{customers.find((c: any) => c.id === j.customerId)?.name || 'N/A'}</h4>
               <span className={`px-2 py-0.5 rounded-lg text-[8px] md:text-[9px] font-black ${j.status === JobStatus.COMPLETED ? 'bg-emerald-100 text-emerald-700' : j.status === JobStatus.INVOICED ? 'bg-slate-100 text-slate-700' : 'bg-blue-100 text-blue-700'}`}>{j.status}</span>
            </div>
            <p className="text-[10px] md:text-xs font-bold text-slate-600 mt-0.5 truncate">{j.type} • <span className="text-slate-900">{new Date(j.date).toLocaleDateString()}</span></p>
          </div>
        </div>
        <div className="flex items-center gap-2 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
          {j.status !== JobStatus.COMPLETED && j.status !== JobStatus.INVOICED && (
            <button onClick={() => onReport(j)} className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl font-black text-[10px] md:text-xs transition-all flex items-center justify-center gap-2">
              <ClipboardCheck size={16} className="shrink-0" /> <span>Close Job</span>
            </button>
          )}
          <button onClick={() => onPreview(j)} className="p-2.5 text-slate-600 hover:text-[#0051A5] hover:bg-blue-50 rounded-xl shrink-0"><Eye size={18} /></button>
          <button onClick={() => onEdit(j)} className="p-2.5 text-slate-600 hover:text-[#0051A5] hover:bg-blue-50 rounded-xl shrink-0"><Edit3 size={18} /></button>
          <button onClick={() => onDelete(j.id)} className="p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl shrink-0"><Trash2 size={18} /></button>
        </div>
      </div>
    ))}
  </div>
);

const StatementsListView = ({ invoices, statements, customers, onPreview }: any) => {
  const allDocs = useMemo(() => [
    ...invoices.map(inv => ({ ...inv, _type: 'INVOICE' as const })),
    ...statements.map(stmt => ({ ...stmt, _type: 'STATEMENT' as const }))
  ].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()), [invoices, statements]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <h3 className="text-base md:text-xl font-black text-slate-900 font-grotesk">Digital Document Archive</h3>
          <span className="px-3 py-1 bg-blue-50 text-[#0051A5] border border-blue-100 rounded-lg text-[9px] font-black uppercase tracking-wider">Storage Secured</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           {allDocs.map((doc: any, i) => {
             const cust = customers.find((c: any) => c.id === doc.customerId);
             const isInvoice = doc._type === 'INVOICE';
             return (
               <div key={i} className="p-4 md:p-5 bg-white border border-slate-200 rounded-2xl md:rounded-3xl flex items-center justify-between hover:bg-slate-50 transition-all cursor-pointer group shadow-sm active:scale-[0.99]" onClick={() => onPreview(doc._type, doc)}>
                  <div className="flex items-center gap-4 overflow-hidden">
                     <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center shadow-sm border shrink-0 ${isInvoice ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-blue-50 text-blue-600 border-blue-200'}`}>
                        {isInvoice ? <Receipt size={20}/> : <FileCheck size={20}/>}
                     </div>
                     <div className="overflow-hidden">
                        <p className="text-xs md:text-sm font-black text-slate-900 truncate">{doc.reference}</p>
                        <p className="text-[9px] md:text-[10px] text-slate-600 font-bold uppercase truncate">{isInvoice ? 'Accountant Invoice' : 'Farmer Statement'} • {cust?.name || 'Unknown'}</p>
                        <p className="text-[8px] text-slate-400 font-bold">{new Date(doc.date).toLocaleDateString()}</p>
                     </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                     <div className="p-2 text-slate-400 group-hover:text-[#0051A5] transition-colors">
                        <Eye size={18}/>
                     </div>
                  </div>
               </div>
             );
           })}
           {allDocs.length === 0 && <div className="md:col-span-2 text-center py-20 text-slate-400 font-bold italic border-2 border-dashed border-slate-100 rounded-3xl text-sm bg-slate-50/30">The digital vault is empty.</div>}
        </div>
      </div>
    </div>
  );
};

const MobileNav = ({ active, set, canView }: { active: string, set: any, canView: any }) => (
  <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 h-20 flex items-center justify-around px-2 z-[40] pb-safe shadow-[0_-8px_30px_rgba(0,0,0,0.08)]">
    <button onClick={() => set('dashboard')} className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${active === 'dashboard' ? 'text-[#0051A5]' : 'text-slate-400'}`}>
      <Home size={20} /><span className="text-[8px] font-black uppercase tracking-tight">Home</span>
    </button>
    {canView('jobs') && (
      <button onClick={() => set('jobs')} className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${active === 'jobs' ? 'text-[#0051A5]' : 'text-slate-400'}`}>
        <Wrench size={20} /><span className="text-[8px] font-black uppercase tracking-tight">Jobs</span>
      </button>
    )}
    <div className="relative -top-6">
       <button onClick={() => set('jobs')} className="w-14 h-14 bg-[#FF6B00] text-white rounded-2xl flex items-center justify-center shadow-xl border-[6px] border-white active:scale-90 transition-transform">
         <Plus size={28} strokeWidth={3} />
       </button>
    </div>
    {canView('customers') && (
      <button onClick={() => set('customers')} className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${active === 'customers' ? 'text-[#0051A5]' : 'text-slate-400'}`}>
        <Users size={20} /><span className="text-[8px] font-black uppercase tracking-tight">Clients</span>
      </button>
    )}
    <button onClick={() => set('statements')} className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${active === 'statements' ? 'text-[#0051A5]' : 'text-slate-400'}`}>
      <FileText size={20} /><span className="text-[8px] font-black uppercase tracking-tight">Vault</span>
    </button>
  </nav>
);

const ServiceReportsView = ({ reports, customers, onPreview }: any) => (
  <div className="space-y-6">
    <div className="bg-white p-5 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border border-slate-200 shadow-sm">
       <h3 className="text-base md:text-xl font-black text-slate-900 font-grotesk mb-6">Service Report History</h3>
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reports.map((r: ServiceReport) => {
            const customer = customers.find((c:any) => c.id === r.customerId);
            return (
              <div key={r.id} className="p-5 bg-white border border-slate-200 rounded-[2rem] hover:shadow-lg transition-all group flex flex-col">
                 <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center border border-emerald-100 shadow-sm"><ClipboardCheck size={20}/></div>
                    <span className="text-[9px] font-black text-slate-400 uppercase">{new Date(r.date).toLocaleDateString()}</span>
                 </div>
                 <h4 className="font-black text-slate-900 mb-0.5 truncate text-sm">{customer?.name || 'Unknown Farm'}</h4>
                 <p className="text-[9px] text-slate-500 font-bold uppercase mb-4">Ref: {r.id}</p>
                 <div className="flex-1">
                    <p className="text-[11px] text-slate-600 line-clamp-3 font-bold bg-slate-50 p-3 rounded-lg border border-slate-100 mb-4 italic leading-relaxed">
                        {r.findings ? `"${r.findings}"` : '"No technician observations logged."'}
                    </p>
                 </div>
                 <div className="flex gap-2 pt-2 border-t border-slate-50 mt-auto">
                    <button onClick={() => onPreview(r)} className="flex-1 py-2.5 bg-white text-slate-900 font-black text-[10px] rounded-xl border border-slate-200 hover:bg-slate-50 active:scale-95 transition-all uppercase">View Details</button>
                    <button className="px-3 py-2.5 bg-[#0051A5] text-white rounded-xl active:scale-95 shadow-md"><Download size={14}/></button>
                 </div>
              </div>
            );
          })}
          {reports.length === 0 && <div className="col-span-full py-20 text-center text-slate-400 italic font-bold">No reports available.</div>}
       </div>
    </div>
  </div>
);

const BillingView = ({ customers, jobs, onGenerate }: any) => (
  <div className="space-y-6">
     <div className="bg-white p-5 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] border border-slate-200 shadow-sm">
        <h3 className="text-base md:text-xl font-black text-slate-900 font-grotesk">Billing Workflow Hub</h3>
        <p className="text-xs md:text-sm text-slate-600 font-bold mt-1">Aggregating completed services into dual-document ledger entries.</p>
     </div>
     <div className="grid grid-cols-1 gap-4">
        {customers.map((c: any) => {
          const pending = jobs.filter((j: any) => j.customerId === c.id && j.status === JobStatus.COMPLETED).length;
          if (pending === 0) return null;
          return (
            <div key={c.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-5 hover:shadow-md transition-shadow">
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 md:w-14 md:h-14 bg-amber-50 text-[#FF6B00] rounded-xl flex items-center justify-center font-black text-xl shadow-inner border border-amber-100 shrink-0">{c.name.charAt(0)}</div>
                  <div className="overflow-hidden">
                    <h4 className="font-black text-slate-900 truncate">{c.name}</h4>
                    <p className="text-[9px] font-black text-slate-500 uppercase mt-0.5">{pending} Pending Services • Balance: <span className="text-[#FF6B00]">€{c.balance.toLocaleString()}</span></p>
                  </div>
               </div>
               <button onClick={() => onGenerate(c.id)} className="w-full sm:w-auto px-6 py-3.5 bg-[#0051A5] text-white rounded-xl font-black text-[10px] shadow-lg active:scale-95 transition-all uppercase">Run Billing Cycle</button>
            </div>
          );
        })}
        {!customers.some((c: any) => jobs.some((j: any) => j.customerId === c.id && j.status === JobStatus.COMPLETED)) && (
          <div className="text-center py-20 bg-white border-2 border-dashed border-slate-200 rounded-3xl text-slate-400 font-bold italic">
            All service cycles are currently up to date.
          </div>
        )}
     </div>
  </div>
);

const DeleteConfirmModal = ({ item, onConfirm, onCancel }: any) => (
  <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-in fade-in duration-200">
    <div className="bg-white w-full max-w-sm p-8 rounded-[2rem] shadow-2xl text-center space-y-6 animate-in zoom-in-95">
       <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto border border-red-100"><AlertCircle size={32} /></div>
       <div>
         <h3 className="text-xl font-black text-slate-900 font-grotesk">Secure Deletion</h3>
         <p className="text-[13px] text-slate-600 font-bold mt-2 leading-relaxed">This record will be permanently purged from the Enterprise archive.</p>
       </div>
       <div className="flex gap-2 pt-2">
          <button onClick={onCancel} className="flex-1 py-4 bg-slate-50 text-slate-800 border border-slate-200 rounded-xl font-black text-xs uppercase">Cancel</button>
          <button onClick={onConfirm} className="flex-1 py-4 bg-red-600 text-white rounded-xl font-black text-xs shadow-lg active:scale-95 uppercase">Confirm Purge</button>
       </div>
    </div>
  </div>
);

const PermissionsModal = ({ users, onUpdate, onClose }: any) => (
  <ModalWrapper title="System Access" sub="Global Feature Permissions" onClose={onClose}>
    <div className="space-y-6">
      {users.map((u: User) => (
        <div key={u.id} className="p-5 bg-slate-50 border border-slate-200 rounded-2xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-black text-[#0051A5] border border-slate-200 shadow-sm shrink-0">{u.avatar}</div>
            <p className="font-black text-slate-900 text-sm">{u.name}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {Object.keys(u.enabledFeatures).map((feat) => (
              <button key={feat} onClick={() => onUpdate({...u, enabledFeatures: {...u.enabledFeatures, [feat]: !u.enabledFeatures[feat as keyof User['enabledFeatures']]}})} className={`flex items-center justify-between p-2.5 rounded-lg border transition-all ${u.enabledFeatures[feat as keyof User['enabledFeatures']] ? 'bg-white border-[#0051A5] text-[#0051A5] shadow-sm' : 'bg-slate-100 border-slate-200 text-slate-400'}`}>
                <span className="text-[9px] font-black uppercase">{feat}</span>
                {u.enabledFeatures[feat as keyof User['enabledFeatures']] ? <CheckCircle2 size={12} strokeWidth={3}/> : <X size={12}/>}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  </ModalWrapper>
);

const CustomersView = ({ customers, onEdit, onDelete }: any) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 animate-in fade-in duration-500">
    {customers.map((c: Customer) => (
      <div key={c.id} className="bg-white p-5 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-lg transition-all relative group">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-12 h-12 bg-gradient-to-br from-[#0051A5] to-[#003B78] text-white rounded-xl flex items-center justify-center font-black text-xl shadow-lg shrink-0">{c.name.charAt(0)}</div>
          <div className="min-w-0 flex-1">
            <h4 className="font-black text-slate-900 font-grotesk truncate text-sm">{c.name}</h4>
            <p className="text-[9px] font-black text-slate-500 uppercase">{c.town}</p>
          </div>
        </div>
        <div className="flex justify-between items-center px-1 mb-5 border-t pt-4 border-slate-50">
             <span className="text-[9px] text-slate-400 uppercase font-black">Ledger</span>
             <span className="text-[#FF6B00] font-black text-sm">€{c.balance.toLocaleString()}</span>
        </div>
        <div className="flex gap-2">
          <button onClick={() => onEdit(c)} className="flex-1 py-3 bg-slate-50 text-slate-800 rounded-xl font-black text-[10px] hover:bg-slate-100 border border-slate-200 active:scale-95 uppercase">Edit</button>
          <button onClick={() => onDelete(c.id)} className="p-3 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl active:bg-red-100 transition-colors"><Trash2 size={16}/></button>
          <button className="flex-[1.4] py-3 bg-slate-900 text-white rounded-xl font-black text-[10px] shadow-lg active:scale-95 uppercase">Farm Hub</button>
        </div>
      </div>
    ))}
  </div>
);

const InventoryView = ({ parts, onEdit }: any) => (
  <div className="grid grid-cols-2 md:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6 animate-in fade-in duration-500">
    {parts.map((p: Part) => (
      <div key={p.id} className="bg-white p-4 md:p-6 rounded-[1.2rem] md:rounded-[2rem] border border-slate-200 shadow-sm group flex flex-col">
        <div className="flex justify-between items-start mb-3">
          <div className="p-2 bg-slate-50 text-slate-500 rounded-lg group-hover:bg-[#0051A5] group-hover:text-white transition-all"><Package size={18} /></div>
          <p className={`text-sm font-black font-grotesk ${p.stock < 10 ? 'text-red-600' : 'text-slate-900'}`}>{p.stock}</p>
        </div>
        <h4 className="font-black text-slate-900 text-xs line-clamp-2 min-h-[2.5rem] leading-snug">{p.name}</h4>
        <div className="mt-auto pt-4 flex justify-between items-center border-t border-slate-50">
          <p className="text-sm font-black text-[#0051A5] font-grotesk">€{p.sellPrice}</p>
          <button onClick={() => onEdit(p)} className="p-2 text-slate-400 hover:text-slate-900"><Edit3 size={16} /></button>
        </div>
      </div>
    ))}
  </div>
);

const QuotesView = ({ quotes, customers }: any) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
    {quotes.map((q: Quote) => {
      const customer = customers.find((c:any) => c.id === q.customerId);
      return (
        <div key={q.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center border border-indigo-100"><QuoteIcon size={20} /></div>
            <span className={`px-2.5 py-1 rounded-lg text-[8px] font-black ${q.status === 'ACCEPTED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{q.status}</span>
          </div>
          <h4 className="font-black text-slate-900 truncate text-sm">{customer?.name || 'Unknown'}</h4>
          <p className="text-[9px] font-black text-slate-500 uppercase mt-1 mb-4">Ref: {q.id} • {new Date(q.date).toLocaleDateString()}</p>
          <div className="mt-auto pt-4 border-t border-slate-50 flex justify-between items-center">
            <p className="text-[9px] font-black text-slate-400 uppercase">Estimate</p>
            <p className="text-lg font-black text-[#0051A5] font-grotesk">€{q.total.toLocaleString()}</p>
          </div>
        </div>
      );
    })}
    {quotes.length === 0 && <div className="col-span-full py-20 text-center text-slate-400 italic font-bold">No quotes found.</div>}
  </div>
);

const JobPreviewModal = ({ job, customer, partsCatalog, onClose }: any) => {
  const partsUsed = job.partsUsed.map((pu: any) => ({
    ...pu,
    details: partsCatalog.find((p: any) => p.id === pu.partId)
  }));
  const total = ((job.labourHours || 0) * (job.labourRate || 0)) + partsUsed.reduce((s: any, p: any) => s + (p.quantity * p.price), 0);

  return (
    <ModalWrapper title={`Job Preview: ${job.id}`} sub="Internal Record Audit" onClose={onClose}>
        <div className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
          <div className="w-10 h-10 bg-[#0051A5] text-white rounded-xl flex items-center justify-center font-black text-lg shrink-0">{customer?.name.charAt(0)}</div>
          <div className="overflow-hidden">
              <p className="text-sm font-black text-slate-900 truncate">{customer?.name}</p>
              <p className="text-[10px] text-slate-500 font-bold uppercase truncate">{customer?.town} • {new Date(job.date).toLocaleDateString()}</p>
          </div>
        </div>
        <div className="space-y-2">
          <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Job Narrative</h4>
          <p className="text-sm text-slate-800 font-bold bg-slate-50 p-4 rounded-xl border border-slate-100 italic">"{job.description || 'No technical notes recorded.'}"</p>
        </div>
        <div className="space-y-3">
          <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Applied Assets</h4>
          <div className="space-y-2">
              {partsUsed.map((p: any, i: number) => (
                <div key={i} className="flex justify-between items-center text-[11px] p-3 bg-white border border-slate-100 rounded-xl">
                  <span className="font-bold text-slate-900">{p.details?.name} x{p.quantity}</span>
                  <span className="font-black text-slate-900 font-mono">€{(p.quantity * p.price).toFixed(2)}</span>
                </div>
              ))}
              {partsUsed.length === 0 && <p className="text-[10px] text-slate-400 italic text-center py-2">No inventory applied.</p>}
          </div>
        </div>
        <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
            <span className="text-[10px] font-black text-slate-600 uppercase">Cycle Subtotal</span>
            <span className="text-2xl font-black text-slate-900 font-grotesk">€{total.toFixed(2)}</span>
        </div>
    </ModalWrapper>
  );
};

export default App;
