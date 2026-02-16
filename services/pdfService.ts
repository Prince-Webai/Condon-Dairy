
import { Customer, Job, Part } from '../types';

declare const jspdf: any;

export const generateStatementPDF = (customer: Customer, jobs: Job[], parts: Part[]) => {
  const doc = new jspdf.jsPDF();
  const ref = `STMT-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

  // Header
  doc.setFillColor(0, 81, 165);
  doc.rect(0, 0, 210, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.text('CONDON DAIRY SERVICES', 15, 20);
  doc.setFontSize(10);
  doc.text('CUSTOMER SERVICE STATEMENT', 15, 28);

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.text('Statement Details', 15, 55);
  doc.setFontSize(10);
  doc.text(`Reference: ${ref}`, 15, 62);
  doc.text(`Date: ${new Date().toLocaleDateString()}`, 15, 67);

  doc.text('Customer:', 140, 55);
  doc.text(customer.name, 140, 62);
  doc.text(customer.address, 140, 67);
  doc.text(`${customer.town}, ${customer.county}`, 140, 72);

  // Job Details
  let y = 90;
  doc.setFontSize(12);
  doc.text('Detailed Breakdown', 15, y);
  y += 10;

  jobs.forEach((job) => {
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text(`Job: ${job.id} - ${job.type} (${job.date})`, 15, y);
    y += 6;
    doc.setFont(undefined, 'normal');
    doc.text(`Labour: ${job.labourHours} hrs @ €${job.labourRate}/hr`, 20, y);
    doc.text(`€${(job.labourHours * job.labourRate).toFixed(2)}`, 170, y, { align: 'right' });
    y += 6;

    job.partsUsed.forEach(pu => {
      const part = parts.find(p => p.id === pu.partId);
      doc.text(`${part?.name || 'Part'} (x${pu.quantity})`, 20, y);
      doc.text(`€${(pu.quantity * pu.price).toFixed(2)}`, 170, y, { align: 'right' });
      y += 6;
    });
    y += 4;
  });

  const total = jobs.reduce((sum, job) => {
    const labour = job.labourHours * job.labourRate;
    const partsSum = job.partsUsed.reduce((s, p) => s + (p.quantity * p.price), 0);
    return sum + labour + partsSum;
  }, 0);

  y += 10;
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text('Total Balance:', 130, y);
  doc.text(`€${total.toFixed(2)}`, 170, y, { align: 'right' });

  doc.save(`${ref}_${customer.name.replace(/\s+/g, '_')}.pdf`);
};

export const generateInvoicePDF = (
  customer: Customer, 
  description: string, 
  total: number, 
  vatRate: number
) => {
  const doc = new jspdf.jsPDF();
  const ref = `INV-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
  
  const vatAmount = total * (vatRate / 100);
  const totalWithVat = total + vatAmount;

  // Header
  doc.setFillColor(0, 81, 165);
  doc.rect(0, 0, 210, 40, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.text('CONDON DAIRY SERVICES', 15, 20);
  doc.setFontSize(10);
  doc.text('ACCOUNTANT INVOICE', 15, 28);

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.text('Invoice Details', 15, 55);
  doc.setFontSize(10);
  doc.text(`Reference: ${ref}`, 15, 62);
  doc.text(`Date: ${new Date().toLocaleDateString()}`, 15, 67);

  doc.text('Bill To (Accountant Record):', 140, 55);
  doc.text(customer.name, 140, 62);

  // Single line item
  let y = 90;
  doc.setFillColor(240, 240, 240);
  doc.rect(15, y, 180, 10, 'F');
  doc.setFont(undefined, 'bold');
  doc.text('Description', 20, y + 7);
  doc.text('Amount', 170, y + 7, { align: 'right' });

  y += 15;
  doc.setFont(undefined, 'normal');
  doc.text(description || 'General Dairy Services', 20, y);
  doc.text(`€${total.toFixed(2)}`, 170, y, { align: 'right' });

  y += 40;
  doc.setFontSize(10);
  doc.text('Subtotal:', 130, y);
  doc.text(`€${total.toFixed(2)}`, 170, y, { align: 'right' });
  y += 6;
  doc.text(`VAT (${vatRate}%):`, 130, y);
  doc.text(`€${vatAmount.toFixed(2)}`, 170, y, { align: 'right' });
  y += 10;
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text('TOTAL DUE:', 130, y);
  doc.text(`€${totalWithVat.toFixed(2)}`, 170, y, { align: 'right' });

  doc.save(`${ref}_Accountant_Only.pdf`);
};
