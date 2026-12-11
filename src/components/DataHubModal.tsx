import React, { useState } from 'react';
import { 
  X, 
  FileSpreadsheet, 
  FileText, 
  Download, 
  Upload, 
  MessageSquare, 
  Database, 
  Sparkles, 
  Check, 
  Copy, 
  Printer, 
  FileCheck,
  PhoneCall,
  UserPlus
} from 'lucide-react';
import { Client, Task, Invoice } from '../types';
import { CurrencyCode, formatMoney } from '../utils/format';
import { 
  exportClientsToCSV, 
  exportInvoicesToCSV, 
  exportTasksToCSV, 
  importClientsFromCSV, 
  importInvoicesFromCSV, 
  exportFullExcelReport,
  parseWhatsAppText,
  WhatsAppParsedResult,
  triggerDownload
} from '../utils/dataTransfer';

interface DataHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  businessName: string;
  currency: CurrencyCode;
  monthlyGoal: number;
  userName: string;
  clients: Client[];
  invoices: Invoice[];
  tasks: Task[];
  onImportClients: (newClients: Omit<Client, 'id'>[]) => void;
  onImportInvoices: (newInvoices: Omit<Invoice, 'id'>[]) => void;
  onRestoreBackup: (backup: { clients: Client[]; tasks: Task[]; invoices: Invoice[] }) => void;
  showToast: (msg: string) => void;
}

export const DataHubModal: React.FC<DataHubModalProps> = ({
  isOpen,
  onClose,
  businessName,
  currency,
  monthlyGoal,
  userName,
  clients,
  invoices,
  tasks,
  onImportClients,
  onImportInvoices,
  onRestoreBackup,
  showToast,
}) => {
  const [activeTab, setActiveTab] = useState<'informes' | 'csv' | 'whatsapp' | 'backup'>('informes');

  // CSV Import State
  const [csvText, setCsvText] = useState('');
  const [csvTarget, setCsvTarget] = useState<'clients' | 'invoices'>('clients');

  // WhatsApp Import State
  const [whatsAppInput, setWhatsAppInput] = useState(
`[10/10/24 14:22] +53 5 432 9871: Hola, somos Restaurante El Malecón. Queremos encargar la página web con menú digital por 8500 CUP.
[10/10/24 16:05] +53 5 881 2345: Saludos VTS, soy Roberto de Logística Caribe. Nos interesa cotizar el sistema por 12000 CUP.`
  );
  const [parsedResults, setParsedResults] = useState<WhatsAppParsedResult[]>([]);

  if (!isOpen) return null;

  // 1. Generate Printable PDF Report
  const handlePrintPDF = () => {
    const totalPaid = invoices.filter(i => i.status === 'pagada').reduce((s, i) => s + i.amount, 0);
    const totalPending = invoices.filter(i => i.status === 'pendiente').reduce((s, i) => s + i.amount, 0);

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Por favor permite ventanas emergentes para generar el informe PDF.');
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Informe Ejecutivo — ${businessName}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #1e293b; padding: 40px; }
          .header { border-bottom: 2px solid #ea580c; padding-bottom: 15px; margin-bottom: 25px; display: flex; justify-content: space-between; align-items: flex-end; }
          .title { font-size: 24px; font-weight: bold; color: #0f172a; margin: 0; }
          .sub { font-size: 13px; color: #64748b; margin-top: 5px; }
          .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 30px; }
          .kpi { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; }
          .kpi-label { font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 600; }
          .kpi-val { font-size: 20px; font-weight: bold; color: #0f172a; margin-top: 5px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 12px; }
          th { background: #f1f5f9; text-align: left; padding: 10px; border-bottom: 2px solid #cbd5e1; font-weight: 600; }
          td { padding: 9px 10px; border-bottom: 1px solid #e2e8f0; }
          .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; }
          .badge-pagada { background: #dcfce7; color: #166534; }
          .badge-pendiente { background: #fef3c7; color: #92400e; }
          .footer { text-align: center; font-size: 11px; color: #94a3b8; margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 15px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1 class="title">INFORME EJECUTIVO DE GESTIÓN</h1>
            <p class="sub">${businessName} · Moneda oficial: ${currency}</p>
          </div>
          <div style="text-align: right;">
            <p class="sub" style="margin: 0;">Fecha: ${new Date().toLocaleDateString('es-ES')}</p>
            <p class="sub" style="margin: 0;">Generado por: ${userName}</p>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi">
            <div class="kpi-label">Ingresos Cobrados</div>
            <div class="kpi-val">${formatMoney(totalPaid, currency)}</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Por Cobrar</div>
            <div class="kpi-val">${formatMoney(totalPending, currency)}</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Meta Mensual</div>
            <div class="kpi-val">${formatMoney(monthlyGoal, currency)}</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Clientes en Cartera</div>
            <div class="kpi-val">${clients.length}</div>
          </div>
        </div>

        <h3 style="font-size: 14px; margin-bottom: 10px;">Facturación y Cobranzas</h3>
        <table>
          <thead>
            <tr>
              <th>Número</th>
              <th>Cliente</th>
              <th>Monto</th>
              <th>Estado</th>
              <th>Fecha</th>
              <th>Concepto</th>
            </tr>
          </thead>
          <tbody>
            ${invoices.map(i => `
              <tr>
                <td><strong>${i.number}</strong></td>
                <td>${i.client}</td>
                <td><strong>${formatMoney(i.amount, currency)}</strong></td>
                <td><span class="badge ${i.status === 'pagada' ? 'badge-pagada' : 'badge-pendiente'}">${i.status.toUpperCase()}</span></td>
                <td>${i.date}</td>
                <td>${i.concept || '-'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <h3 style="font-size: 14px; margin-bottom: 10px;">Pipeline de Clientes y Oportunidades</h3>
        <table>
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Sector</th>
              <th>Valor Estimado</th>
              <th>Etapa</th>
              <th>Contacto</th>
            </tr>
          </thead>
          <tbody>
            ${clients.map(c => `
              <tr>
                <td><strong>${c.name}</strong></td>
                <td>${c.category}</td>
                <td>${formatMoney(c.value, currency)}</td>
                <td style="text-transform: capitalize;">${c.stage}</td>
                <td>${c.contactName || '-'} (${c.phone || c.email || '-'})</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="footer">
          Documento generado por Forja · Centro de Mando Empresarial para ${businessName}
        </div>

        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  // CSV Import Action
  const handleExecuteCSVImport = () => {
    if (!csvText.trim()) return;
    try {
      if (csvTarget === 'clients') {
        const parsed = importClientsFromCSV(csvText);
        if (parsed.length > 0) {
          onImportClients(parsed);
          showToast(`¡${parsed.length} clientes importados desde CSV con éxito!`);
          setCsvText('');
        } else {
          alert('No se encontraron filas válidas en el texto CSV.');
        }
      } else {
        const parsed = importInvoicesFromCSV(csvText);
        if (parsed.length > 0) {
          onImportInvoices(parsed);
          showToast(`¡${parsed.length} facturas importadas desde CSV con éxito!`);
          setCsvText('');
        } else {
          alert('No se encontraron filas válidas en el texto CSV.');
        }
      }
    } catch (err) {
      alert('Error al procesar el archivo CSV. Revisa el formato.');
    }
  };

  // WhatsApp Parsing Action
  const handleParseWhatsApp = () => {
    const results = parseWhatsAppText(whatsAppInput);
    setParsedResults(results);
    if (results.length > 0) {
      showToast(`¡${results.length} contactos/pedidos identificados en el mensaje!`);
    } else {
      alert('No se pudieron extraer datos del texto. Intenta copiar directamente el mensaje.');
    }
  };

  const handleRegisterWhatsAppClient = (item: WhatsAppParsedResult) => {
    onImportClients([{
      name: item.clientName,
      category: item.category || 'Servicios',
      value: item.amount || 2500,
      stage: 'prospecto',
      phone: item.phone,
      notes: `Importado desde WhatsApp: ${item.concept || ''}`,
    }]);
    showToast(`Cliente "${item.clientName}" registrado desde WhatsApp`);
    setParsedResults(prev => prev.filter(r => r !== item));
  };

  // Complete JSON Backup
  const handleDownloadFullBackup = () => {
    const backup = {
      businessName,
      currency,
      monthlyGoal,
      userName,
      exportedAt: new Date().toISOString(),
      clients,
      tasks,
      invoices,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    triggerDownload(blob, `respaldo_${businessName}_${new Date().toISOString().slice(0, 10)}.json`);
    showToast('Copia de seguridad completa descargada');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (file.name.endsWith('.json')) {
        try {
          const parsed = JSON.parse(content);
          if (parsed.clients || parsed.invoices || parsed.tasks) {
            onRestoreBackup({
              clients: parsed.clients || [],
              tasks: parsed.tasks || [],
              invoices: parsed.invoices || [],
            });
            showToast('¡Respaldo restaurado con éxito!');
            onClose();
          }
        } catch {
          alert('Archivo JSON de respaldo no válido.');
        }
      } else if (file.name.endsWith('.csv')) {
        setCsvText(content);
        setActiveTab('csv');
        showToast('Archivo CSV cargado en el editor. Haz clic en Procesar.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
      <div className="bg-[#131926] border border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl relative max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-950/90 border border-emerald-800 text-emerald-400 flex items-center justify-center">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  Centro de Datos, Informes y WhatsApp
                </h3>
                <p className="text-xs text-slate-400">
                  Exporta, importa y genera informes ejecutivos para {businessName} ({currency})
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-2 border-b border-slate-800 py-2.5 text-xs font-semibold overflow-x-auto">
          <button
            onClick={() => setActiveTab('informes')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'informes'
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Informes Excel & PDF</span>
          </button>

          <button
            onClick={() => setActiveTab('csv')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'csv'
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Exportar / Importar CSV</span>
          </button>

          <button
            onClick={() => setActiveTab('whatsapp')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'whatsapp'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Captura desde WhatsApp</span>
          </button>

          <button
            onClick={() => setActiveTab('backup')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'backup'
                ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Respaldo Completo (JSON)</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4 text-xs">
          {/* TAB 1: INFORMES EXCEL & PDF */}
          {activeTab === 'informes' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-white text-sm flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                      Informe Completo en Excel (.XLSX)
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Libro de cálculo formal con 4 pestañas: Resumen Ejecutivo, Facturas, Clientes CRM y Tareas.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      exportFullExcelReport(businessName, currency, clients, invoices, tasks, monthlyGoal);
                      showToast('Libro Excel generado y descargado');
                    }}
                    className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 shadow-md"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar Excel</span>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-white text-sm flex items-center gap-2">
                      <Printer className="w-4 h-4 text-orange-400" />
                      Informe Ejecutivo Imprimible / Guardar PDF
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Genera una vista ejecutiva lista para imprimir o guardar como PDF en tu navegador con membrete de {businessName}.
                    </p>
                  </div>
                  <button
                    onClick={handlePrintPDF}
                    className="px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 shadow-md"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Generar PDF</span>
                  </button>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-400 leading-relaxed text-[11px]">
                💡 <strong>Consejo empresarial:</strong> Los informes incorporan la moneda seleccionada (<strong>{currency}</strong>) y reflejan automáticamente las facturas cobradas frente a los objetivos vigentes.
              </div>
            </div>
          )}

          {/* TAB 2: EXPORTAR / IMPORTAR CSV */}
          {activeTab === 'csv' && (
            <div className="space-y-4">
              {/* Export Buttons */}
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <h4 className="font-bold text-white text-xs">Exportar datos a CSV</h4>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => { exportClientsToCSV(clients, currency); showToast('CSV de clientes descargado'); }}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold cursor-pointer flex items-center gap-1.5"
                  >
                    <Download className="w-3 h-3 text-orange-400" />
                    <span>Clientes CSV ({clients.length})</span>
                  </button>
                  <button
                    onClick={() => { exportInvoicesToCSV(invoices, currency); showToast('CSV de facturas descargado'); }}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold cursor-pointer flex items-center gap-1.5"
                  >
                    <Download className="w-3 h-3 text-emerald-400" />
                    <span>Facturas CSV ({invoices.length})</span>
                  </button>
                  <button
                    onClick={() => { exportTasksToCSV(tasks); showToast('CSV de tareas descargado'); }}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold cursor-pointer flex items-center gap-1.5"
                  >
                    <Download className="w-3 h-3 text-sky-400" />
                    <span>Tareas CSV ({tasks.length})</span>
                  </button>
                </div>
              </div>

              {/* Import CSV Form */}
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-white text-xs">Importar datos desde CSV</h4>
                  <div className="flex gap-2">
                    <label className={`cursor-pointer px-2 py-0.5 rounded text-[10px] font-semibold border ${csvTarget === 'clients' ? 'bg-orange-500/20 text-orange-400 border-orange-500/40' : 'text-slate-400 border-slate-800'}`}>
                      <input type="radio" name="target" checked={csvTarget === 'clients'} onChange={() => setCsvTarget('clients')} className="hidden" />
                      Para Clientes
                    </label>
                    <label className={`cursor-pointer px-2 py-0.5 rounded text-[10px] font-semibold border ${csvTarget === 'invoices' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'text-slate-400 border-slate-800'}`}>
                      <input type="radio" name="target" checked={csvTarget === 'invoices'} onChange={() => setCsvTarget('invoices')} className="hidden" />
                      Para Facturas
                    </label>
                  </div>
                </div>

                <textarea
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                  placeholder={`Pega aquí el contenido CSV o carga un archivo .csv.\nEjemplo para clientes:\nNombre,Giro,Valor,Etapa,Contacto,Email,Telefono\nDistribuidora Alfa,Comercio,4500,prospecto,Juan,alfa@mail.com,+5351234567`}
                  rows={4}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white placeholder-slate-600 font-mono text-[11px] focus:outline-hidden focus:border-orange-500"
                />

                <div className="flex items-center justify-between pt-1">
                  <label className="text-[11px] text-slate-400 hover:text-white cursor-pointer flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5 text-orange-400" />
                    <span>Cargar archivo .csv</span>
                    <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
                  </label>

                  <button
                    onClick={handleExecuteCSVImport}
                    disabled={!csvText.trim()}
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-lg disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    Procesar e Importar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CAPTURA DESDE WHATSAPP WEB Y MENSAJES */}
          {activeTab === 'whatsapp' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-emerald-400 text-xs flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    Pegar mensajes o conversaciones de WhatsApp
                  </h4>
                  <button
                    onClick={handleParseWhatsApp}
                    className="px-3 py-1 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors cursor-pointer"
                  >
                    Analizar Texto
                  </button>
                </div>
                <p className="text-[11px] text-slate-400">
                  Copia cualquier mensaje o chat de WhatsApp Web. El sistema extraerá automáticamente el nombre del cliente, teléfono y montos cotizados en {currency}.
                </p>

                <textarea
                  value={whatsAppInput}
                  onChange={(e) => setWhatsAppInput(e.target.value)}
                  rows={4}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white placeholder-slate-600 text-[11px] font-mono focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              {/* Parsed results cards */}
              {parsedResults.length > 0 && (
                <div className="space-y-2">
                  <span className="font-bold text-white text-xs">
                    Contactos identificados ({parsedResults.length}):
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {parsedResults.map((res, i) => (
                      <div key={i} className="p-3 rounded-xl bg-slate-900 border border-emerald-800/60 space-y-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-bold text-white text-xs">{res.clientName}</p>
                            {res.phone && (
                              <p className="text-[11px] text-emerald-400 font-mono flex items-center gap-1">
                                <PhoneCall className="w-3 h-3" /> {res.phone}
                              </p>
                            )}
                          </div>
                          <span className="font-mono font-bold text-white text-xs bg-slate-800 px-2 py-0.5 rounded">
                            {formatMoney(res.amount || 0, currency)}
                          </span>
                        </div>

                        <p className="text-[10px] text-slate-400 truncate">
                          {res.concept}
                        </p>

                        <button
                          onClick={() => handleRegisterWhatsAppClient(res)}
                          className="w-full py-1.5 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <UserPlus className="w-3 h-3" />
                          <span>Guardar en Clientes CRM</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: RESPALDO COMPLETO JSON */}
          {activeTab === 'backup' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <div>
                  <h4 className="font-bold text-white text-xs">Descargar copia de seguridad completa (.JSON)</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Guarda un archivo de respaldo con todos tus clientes, tareas, facturas y configuración de {businessName}.
                  </p>
                </div>
                <button
                  onClick={handleDownloadFullBackup}
                  className="px-4 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-md"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar Respaldo JSON</span>
                </button>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <div>
                  <h4 className="font-bold text-white text-xs">Restaurar copia de seguridad</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Sube un archivo de respaldo (.json) descargado previamente para restaurar tu centro de mando.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5 text-purple-400" />
                  <span>Seleccionar archivo .json</span>
                  <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
