import * as XLSX from 'xlsx';
import { Client, Task, Invoice, BusinessSettings } from '../types';
import { CurrencyCode, formatMoney } from './format';

// Helper to download blob
export const triggerDownload = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// 1. EXPORT TO CSV
export const exportClientsToCSV = (clients: Client[], currency: CurrencyCode) => {
  const headers = ['Nombre', 'Giro/Categoria', `Valor (${currency})`, 'Etapa', 'Contacto', 'Email', 'Telefono', 'Notas'];
  const rows = clients.map(c => [
    `"${c.name.replace(/"/g, '""')}"`,
    `"${c.category.replace(/"/g, '""')}"`,
    c.value,
    c.stage,
    `"${(c.contactName || '').replace(/"/g, '""')}"`,
    `"${(c.email || '').replace(/"/g, '""')}"`,
    `"${(c.phone || '').replace(/"/g, '""')}"`,
    `"${(c.notes || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `clientes_${new Date().toISOString().slice(0, 10)}.csv`);
};

export const exportInvoicesToCSV = (invoices: Invoice[], currency: CurrencyCode) => {
  const headers = ['Numero', 'Cliente', `Monto (${currency})`, 'Estado', 'Fecha', 'Vencimiento', 'Concepto'];
  const rows = invoices.map(i => [
    `"${i.number}"`,
    `"${i.client.replace(/"/g, '""')}"`,
    i.amount,
    i.status,
    `"${i.date}"`,
    `"${i.dueDate || ''}"`,
    `"${(i.concept || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `facturas_${new Date().toISOString().slice(0, 10)}.csv`);
};

export const exportTasksToCSV = (tasks: Task[]) => {
  const headers = ['Tarea', 'Proyecto', 'Cliente', 'Prioridad', 'Fecha Limite', 'Estado', 'Asignado'];
  const rows = tasks.map(t => [
    `"${t.title.replace(/"/g, '""')}"`,
    `"${t.project.replace(/"/g, '""')}"`,
    `"${t.client.replace(/"/g, '""')}"`,
    t.priority,
    `"${t.dueDate}"`,
    t.status,
    `"${t.assignee.name}"`,
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `tareas_${new Date().toISOString().slice(0, 10)}.csv`);
};

// 2. PARSE CSV FILES (IMPORT)
export const parseCSVText = (text: string): string[][] => {
  const lines = text.trim().split(/\r?\n/);
  return lines.map(line => {
    // Regex for CSV with quotes
    const pattern = /(?:^|,)(?:"([^"]*(?:""[^"]*)*)"|([^,]*))/g;
    const row: string[] = [];
    let match;
    while ((match = pattern.exec(line)) !== null) {
      if (match.index === pattern.lastIndex) pattern.lastIndex++;
      const val = match[1] !== undefined ? match[1].replace(/""/g, '"') : match[2] || '';
      row.push(val.trim());
    }
    return row;
  });
};

export const importClientsFromCSV = (csvText: string): Omit<Client, 'id'>[] => {
  const rows = parseCSVText(csvText);
  if (rows.length < 2) return [];

  // Skip header row
  return rows.slice(1).filter(r => r[0] && r[0].length > 0).map(r => ({
    name: r[0] || 'Cliente Importado',
    category: r[1] || 'Servicios',
    value: parseFloat(r[2]?.replace(/[^0-9.]/g, '')) || 0,
    stage: (['prospecto', 'propuesta', 'negociacion', 'cerrado'].includes(r[3]?.toLowerCase())
      ? r[3].toLowerCase()
      : 'prospecto') as any,
    contactName: r[4] || undefined,
    email: r[5] || undefined,
    phone: r[6] || undefined,
    notes: r[7] || undefined,
  }));
};

export const importInvoicesFromCSV = (csvText: string): Omit<Invoice, 'id'>[] => {
  const rows = parseCSVText(csvText);
  if (rows.length < 2) return [];

  return rows.slice(1).filter(r => r[0] || r[1]).map(r => ({
    number: r[0] || `#${Math.floor(Math.random() * 900) + 100}`,
    client: r[1] || 'Cliente General',
    amount: parseFloat(r[2]?.replace(/[^0-9.]/g, '')) || 0,
    status: (['pagada', 'pendiente', 'vencida'].includes(r[3]?.toLowerCase())
      ? r[3].toLowerCase()
      : 'pendiente') as any,
    date: r[4] || '11 oct 2024',
    dueDate: r[5] || '25 oct 2024',
    concept: r[6] || 'Servicios profesionales',
    month: 'Oct',
  }));
};

// 3. EXCEL WORKBOOK GENERATOR (.XLSX)
export const exportFullExcelReport = (
  businessName: string,
  currency: CurrencyCode,
  clients: Client[],
  invoices: Invoice[],
  tasks: Task[],
  monthlyGoal: number
) => {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Resumen Ejecutivo
  const totalPaid = invoices.filter(i => i.status === 'pagada').reduce((s, i) => s + i.amount, 0);
  const totalPending = invoices.filter(i => i.status === 'pendiente').reduce((s, i) => s + i.amount, 0);
  const totalClients = clients.length;
  const closedClients = clients.filter(c => c.stage === 'cerrado').length;
  const conversionRate = totalClients > 0 ? `${Math.round((closedClients / totalClients) * 100)}%` : '0%';

  const summaryData = [
    ['INFORME EJECUTIVO DE GESTIÓN EMPRESARIAL', ''],
    ['Empresa:', businessName],
    ['Fecha de Emisión:', new Date().toLocaleDateString('es-ES')],
    ['Moneda Principal:', currency],
    ['', ''],
    ['MÉTRICA', 'VALOR'],
    ['Balance en Caja (Cobrado)', formatMoney(totalPaid, currency)],
    ['Total por Cobrar (Pendiente)', formatMoney(totalPending, currency)],
    ['Meta del Mes', formatMoney(monthlyGoal, currency)],
    ['Cumplimiento de Meta', `${monthlyGoal > 0 ? Math.round((totalPaid / monthlyGoal) * 100) : 0}%`],
    ['Clientes Totales en Cartera', totalClients],
    ['Clientes Cerrados / Ventas', closedClients],
    ['Tasa de Conversión de Ventas', conversionRate],
    ['Tareas Abiertas', tasks.filter(t => t.status !== 'completada').length],
    ['Tareas Completadas', tasks.filter(t => t.status === 'completada').length],
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen');

  // Sheet 2: Facturas
  if (invoices.length > 0) {
    const invData = [
      ['Número', 'Cliente', `Monto (${currency})`, 'Estado', 'Fecha Emisión', 'Fecha Vencimiento', 'Concepto'],
      ...invoices.map(i => [i.number, i.client, i.amount, i.status, i.date, i.dueDate || '', i.concept || ''])
    ];
    const wsInv = XLSX.utils.aoa_to_sheet(invData);
    XLSX.utils.book_append_sheet(wb, wsInv, 'Facturas');
  }

  // Sheet 3: Clientes
  if (clients.length > 0) {
    const clData = [
      ['Nombre Empresa', 'Giro/Sector', `Valor Estimado (${currency})`, 'Etapa Embudo', 'Contacto', 'Email', 'Teléfono', 'Notas'],
      ...clients.map(c => [c.name, c.category, c.value, c.stage, c.contactName || '', c.email || '', c.phone || '', c.notes || ''])
    ];
    const wsCl = XLSX.utils.aoa_to_sheet(clData);
    XLSX.utils.book_append_sheet(wb, wsCl, 'Clientes');
  }

  // Sheet 4: Tareas
  if (tasks.length > 0) {
    const tsData = [
      ['Tarea', 'Proyecto', 'Cliente', 'Prioridad', 'Fecha Límite', 'Estado', 'Asignado a'],
      ...tasks.map(t => [t.title, t.project, t.client, t.priority, t.dueDate, t.status, t.assignee.name])
    ];
    const wsTs = XLSX.utils.aoa_to_sheet(tsData);
    XLSX.utils.book_append_sheet(wb, wsTs, 'Tareas');
  }

  XLSX.writeFile(wb, `Informe_${businessName}_${new Date().toISOString().slice(0, 10)}.xlsx`);
};

// 4. PARSER INTELIGENTE DE WHATSAPP / MENSAJES DE TEXTO
export interface WhatsAppParsedResult {
  clientName: string;
  phone?: string;
  amount?: number;
  concept?: string;
  category?: string;
}

export const parseWhatsAppText = (text: string): WhatsAppParsedResult[] => {
  const results: WhatsAppParsedResult[] = [];
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

  // Strategy A: If multiline chat log e.g.:
  // "[10/10/24 10:30] +53 5 123 4567: Hola, soy Carlos de Cafetería Roma, nos interesa el servicio de 3500 CUP..."
  const phoneRegex = /(?:\+?53\s?|5\d{7}|\+?\d{2,3}[\s-]?\d{3,4}[\s-]?\d{3,4})/;
  const amountRegex = /(?:(\$|monto|precio|total|valor|cotizacion|pago)[\s:]*)?(\d{1,3}(?:[.,]\d{3})*|\d+)\s*(?:cup|usd|eur|pesos|\$)?/i;

  // Scan text as block or line-by-line
  for (const line of lines) {
    if (line.length < 5) continue;

    const phoneMatch = line.match(phoneRegex);
    const amountMatch = line.match(/(\d{3,7})/); // 3+ digits number usually an amount in CUP/USD

    // Extract potential client name
    let clientName = '';
    const nameMatch = line.match(/(?:soy|cliente|empresa|para|de)\s+([A-Za-zÁ-ÿ\s]{3,25})/i);
    if (nameMatch) {
      clientName = nameMatch[1].trim();
    } else if (phoneMatch) {
      // Use phone or start of line
      const cleanLine = line.replace(/\[.*?\]/g, '').replace(phoneRegex, '').replace(/[:\-]/g, '').trim();
      clientName = cleanLine.slice(0, 25) || 'Prospecto WhatsApp';
    } else {
      clientName = line.slice(0, 25);
    }

    const parsedAmount = amountMatch ? parseFloat(amountMatch[1]) : 2000;

    results.push({
      clientName: clientName.replace(/^(Hola|Buenas|Que tal|Estimado)\s+/i, '').trim() || 'Contacto WhatsApp',
      phone: phoneMatch ? phoneMatch[0].trim() : undefined,
      amount: parsedAmount,
      concept: line.length > 30 ? line.slice(0, 60) + '...' : line,
      category: 'Servicios',
    });
  }

  // If no lines matched specifically, parse the whole block as single entry
  if (results.length === 0 && text.trim().length > 0) {
    const amountMatch = text.match(/(\d{3,7})/);
    const phoneMatch = text.match(phoneRegex);
    results.push({
      clientName: 'Nuevo Contacto WhatsApp',
      phone: phoneMatch ? phoneMatch[0] : undefined,
      amount: amountMatch ? parseFloat(amountMatch[1]) : 2500,
      concept: text.slice(0, 80),
      category: 'Servicios',
    });
  }

  return results.slice(0, 10); // return at most 10 items
};
