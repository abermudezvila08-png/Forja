import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  ArrowUpRight, 
  Target, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  MoreHorizontal, 
  FileText, 
  Download, 
  Send,
  Eye,
  Check,
  TrendingUp,
  BarChart3,
  Calendar
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';
import confetti from 'canvas-confetti';
import { Invoice, InvoiceStatus, LinkedCard, TransfermovilPayment } from '../types';
import { CurrencyCode, formatMoney } from '../utils/format';
import { exportInvoicesToCSV } from '../utils/dataTransfer';
import { CreditCard, Smartphone, ShieldCheck } from 'lucide-react';

interface FinancesViewProps {
  invoices: Invoice[];
  currency: CurrencyCode;
  monthlyGoal: number;
  linkedCards?: LinkedCard[];
  transfermovilHistory?: TransfermovilPayment[];
  onOpenTransfermovilModal?: () => void;
  onUpdateInvoiceStatus: (id: string, status: InvoiceStatus) => void;
  onOpenNewInvoiceModal: () => void;
}

export const FinancesView: React.FC<FinancesViewProps> = ({
  invoices,
  currency,
  monthlyGoal,
  linkedCards = [],
  transfermovilHistory = [],
  onOpenTransfermovilModal,
  onUpdateInvoiceStatus,
  onOpenNewInvoiceModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [rechartsMode, setRechartsMode] = useState<'flujo' | 'comparativa'>('flujo');

  // Real-time calculations from actual invoices
  const paidInvoices = invoices.filter(inv => inv.status === 'pagada');
  const pendingInvoices = invoices.filter(inv => inv.status === 'pendiente');
  const overdueInvoices = invoices.filter(inv => inv.status === 'vencida');

  const totalPaid = paidInvoices.reduce((sum, inv) => sum + inv.amount, 0);
  const totalPending = pendingInvoices.reduce((sum, inv) => sum + inv.amount, 0);
  const totalOverdue = overdueInvoices.reduce((sum, inv) => sum + inv.amount, 0);

  // Goal calculation
  const goal = monthlyGoal > 0 ? monthlyGoal : 40000;
  const goalPercentage = Math.min(100, Math.round((totalPaid / goal) * 100));
  const remainingForGoal = Math.max(0, goal - totalPaid);

  // Circular gauge calculations
  const gaugeRadius = 38;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeStrokeDashoffset = gaugeCircumference - ((goalPercentage / 100) * gaugeCircumference);

  // Recharts Monthly Cash Flow aggregated from real invoices
  // If user has zero invoices, build baseline empty or current month
  const monthsOrder = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  
  const monthlyDataMap: Record<string, { mes: string; cobrado: number; pendiente: number; total: number }> = {};
  
  // Initialize current 6-month window
  const currentMonthIdx = new Date().getMonth(); // 0-11
  for (let i = 5; i >= 0; i--) {
    const idx = (currentMonthIdx - i + 12) % 12;
    const mName = monthsOrder[idx];
    monthlyDataMap[mName] = { mes: mName, cobrado: 0, pendiente: 0, total: 0 };
  }

  // Populate with real invoice amounts
  invoices.forEach(inv => {
    // If invoice has month property, use it, otherwise default to current month
    const invMonth = inv.month || 'Oct';
    if (!monthlyDataMap[invMonth]) {
      monthlyDataMap[invMonth] = { mes: invMonth, cobrado: 0, pendiente: 0, total: 0 };
    }
    if (inv.status === 'pagada') {
      monthlyDataMap[invMonth].cobrado += inv.amount;
    } else {
      monthlyDataMap[invMonth].pendiente += inv.amount;
    }
    monthlyDataMap[invMonth].total += inv.amount;
  });

  const cashFlowChartData = Object.values(monthlyDataMap);

  // Recharts Comparison Data: Facturas pendientes vs. pagadas
  const comparisonData = [
    {
      categoria: 'Cobradas (Pagadas)',
      monto: totalPaid,
      cantidad: paidInvoices.length,
      fill: '#10B981',
    },
    {
      categoria: 'Pendientes por Cobrar',
      monto: totalPending,
      cantidad: pendingInvoices.length,
      fill: '#F59E0B',
    },
    {
      categoria: 'Vencidas',
      monto: totalOverdue,
      cantidad: overdueInvoices.length,
      fill: '#EF4444',
    },
  ];

  const filteredInvoices = invoices.filter(inv => 
    inv.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inv.number.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleMarkAsPaid = (invoice: Invoice) => {
    onUpdateInvoiceStatus(invoice.id, 'pagada');
    confetti({
      particleCount: 40,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#10B981', '#34D399', '#F97316'],
    });
  };

  // Custom Dark Recharts Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0f141f] border border-slate-700/80 p-3 rounded-xl shadow-xl text-xs space-y-1">
          <p className="font-bold text-white border-b border-slate-800 pb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={`item-${index}`} className="flex items-center gap-2 font-mono" style={{ color: entry.color || entry.fill }}>
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color || entry.fill }} />
              <span>{entry.name}: </span>
              <span className="font-bold">{formatMoney(entry.value, currency)}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top 2 Cards: Balance + Meta del mes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Balance (Cobrado Total) */}
        <div className="bg-[#131926] border border-slate-800/90 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              Balance en Caja (Cobrado)
            </span>
            <div className="text-3xl font-extrabold tracking-tight text-white font-mono tabular-nums">
              {formatMoney(totalPaid, currency)}
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-emerald-400 font-semibold flex items-center">
                <ArrowUpRight className="w-3.5 h-3.5" /> {paidInvoices.length} facturas cobradas
              </span>
              <span className="text-slate-400">en tiempo real</span>
            </div>
          </div>

          {/* Sparkline */}
          <div className="w-32 h-16">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 100 40">
              <path
                d="M 5 32 Q 25 35, 45 20 T 75 12 T 95 6"
                fill="none"
                stroke="#10B981"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="95" cy="6" r="3.5" fill="#10B981" />
            </svg>
          </div>
        </div>

        {/* Card 2: Meta del mes */}
        <div className="bg-[#131926] border border-slate-800/90 rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* SVG Circular Progress Gauge */}
            <div className="relative w-20 h-20 shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={gaugeRadius}
                  stroke="#1e293b"
                  strokeWidth="8"
                  fill="none"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={gaugeRadius}
                  stroke="#F97316"
                  strokeWidth="8"
                  strokeDasharray={gaugeCircumference}
                  strokeDashoffset={gaugeStrokeDashoffset}
                  strokeLinecap="round"
                  fill="none"
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center font-bold text-white text-base font-mono">
                {goalPercentage}%
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-400">Meta del mes</span>
              <div className="text-xl font-bold text-white font-mono tabular-nums">
                {formatMoney(goal, currency)}
              </div>
              <div className="flex items-center gap-1.5 text-xs mt-0.5">
                <span className="text-orange-400 font-semibold flex items-center">
                  Avance: {goalPercentage}%
                </span>
                <span className="text-slate-400">del objetivo</span>
              </div>
            </div>
          </div>

          <div className="hidden sm:block text-right border-l border-slate-800/80 pl-4">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400">
              <Target className="w-3.5 h-3.5" /> {goalPercentage >= 100 ? '¡Meta alcanzada!' : 'En progreso'}
            </span>
            <p className="text-xs text-slate-400 mt-1 max-w-[150px]">
              {remainingForGoal === 0 
                ? 'Superaste tu meta fijada este mes 🎉' 
                : `Faltan ${formatMoney(remainingForGoal, currency)} para la meta`}
            </p>
          </div>
        </div>
      </div>

      {/* NEW RECHARTS CARD: Flujo de Caja y Facturas Pendientes vs Pagadas */}
      <div className="bg-[#131926] border border-slate-800/90 rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-orange-950/80 border border-orange-800/60 flex items-center justify-center text-orange-400">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                Resumen Financiero con Recharts
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/60">
                  En tiempo real
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Flujo de caja mensual y balance comparativo de facturas
              </p>
            </div>
          </div>

          {/* View Mode Toggle: Flujo vs Comparativa */}
          <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl self-start sm:self-auto">
            <button
              onClick={() => setRechartsMode('flujo')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                rechartsMode === 'flujo'
                  ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Flujo de Caja Mensual</span>
            </button>
            <button
              onClick={() => setRechartsMode('comparativa')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
                rechartsMode === 'comparativa'
                  ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Pendientes vs. Pagadas</span>
            </button>
          </div>
        </div>

        {/* Recharts Component Display */}
        {invoices.length === 0 ? (
          <div className="py-12 text-center space-y-3 bg-slate-900/30 rounded-xl border border-dashed border-slate-800">
            <BarChart3 className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-sm font-medium text-slate-300">
              No hay facturas registradas todavía
            </p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Registra facturas para visualizar el flujo de caja y la comparativa financiera.
            </p>
            <button
              onClick={onOpenNewInvoiceModal}
              className="mt-2 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-orange-500 to-amber-500 rounded-lg hover:from-orange-600 hover:to-amber-600 transition-all cursor-pointer inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nueva factura</span>
            </button>
          </div>
        ) : (
          <div className="h-72 w-full pt-2">
            {rechartsMode === 'flujo' ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={cashFlowChartData}
                  margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="cobradoGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="pendienteGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="mes" stroke="#64748b" tick={{ fontSize: 11 }} />
                  <YAxis 
                    stroke="#64748b" 
                    tick={{ fontSize: 11 }}
                    tickFormatter={(val) => `${val.toLocaleString()} ${currency}`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }}
                    formatter={(value) => <span className="text-slate-300 font-medium">{value}</span>}
                  />
                  <Area
                    type="monotone"
                    dataKey="cobrado"
                    name="Cobrado Real (Caja)"
                    stroke="#10B981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#cobradoGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="pendiente"
                    name="Por Cobrar (Pendiente)"
                    stroke="#F59E0B"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    fillOpacity={1}
                    fill="url(#pendienteGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={comparisonData}
                  margin={{ top: 10, right: 20, left: 10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="categoria" stroke="#64748b" tick={{ fontSize: 11 }} />
                  <YAxis 
                    stroke="#64748b" 
                    tick={{ fontSize: 11 }}
                    tickFormatter={(val) => `${val.toLocaleString()} ${currency}`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }}
                    formatter={(value) => <span className="text-slate-300 font-medium">{value}</span>}
                  />
                  <Bar 
                    dataKey="monto" 
                    name={`Monto Total (${currency})`} 
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        )}

        {/* Quick KPI summary bar below chart */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
            <span className="text-slate-400">Total Facturado</span>
            <span className="font-mono font-bold text-white tabular-nums">
              {formatMoney(totalPaid + totalPending + totalOverdue, currency)}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-800/50 flex items-center justify-between">
            <span className="text-emerald-300">Cobrado Efectivo</span>
            <span className="font-mono font-bold text-emerald-400 tabular-nums">
              {formatMoney(totalPaid, currency)}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-800/50 flex items-center justify-between">
            <span className="text-amber-300">Pendiente de Cobro</span>
            <span className="font-mono font-bold text-amber-400 tabular-nums">
              {formatMoney(totalPending, currency)}
            </span>
          </div>
        </div>
      </div>

      {/* SECCIÓN: VINCULACIÓN TRANSFERMÓVIL & TARJETAS VINCULADAS (CUBA) */}
      <div className="bg-[#131926] border border-slate-800/90 rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-950/90 border border-emerald-800/80 text-emerald-400 flex items-center justify-center shrink-0">
              <Smartphone className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                Tarjetas Vinculadas & Transfermóvil (Cuba)
                <span className="text-[10px] font-mono font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-800/80 px-2 py-0.5 rounded-full">
                  Impacto en Caja
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Las transferencias bancarias confirmadas se acreditan inmediatamente al saldo de caja y movimientos de ventas.
              </p>
            </div>
          </div>

          {onOpenTransfermovilModal && (
            <button
              onClick={onOpenTransfermovilModal}
              className="px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2 self-start sm:self-auto shrink-0"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>+ Confirmar Transferencia Transfermóvil</span>
            </button>
          )}
        </div>

        {/* Tarjetas Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {linkedCards.map((card) => {
            const cardMoney = invoices
              .filter(inv => inv.status === 'pagada' && (inv.targetCard === card.alias || inv.targetCard === card.cardNumber))
              .reduce((sum, inv) => sum + inv.amount, 0);

            return (
              <div
                key={card.id}
                className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all space-y-2 relative overflow-hidden group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-emerald-400" />
                    <span className="font-bold text-white text-xs">{card.alias}</span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                    {card.bank}
                  </span>
                </div>

                <p className="text-xs font-mono text-slate-300 tracking-wider">
                  {card.cardNumber}
                </p>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px]">Acreditado en tarjeta:</span>
                  <span className="font-mono font-bold text-emerald-400 tabular-nums">
                    {formatMoney(cardMoney, 'CUP')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Recent Transfermóvil confirmation logs pill bar */}
        {transfermovilHistory.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-800/80">
            <span className="text-[11px] font-semibold text-slate-400 mb-2 block">
              Transferencias acreditadas desde Transfermóvil:
            </span>
            <div className="flex flex-wrap gap-2">
              {transfermovilHistory.slice(0, 4).map(h => (
                <div
                  key={h.id}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-800/50 text-[11px] flex items-center gap-2"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <span className="font-mono font-bold text-white">{h.transactionId}</span>
                  <span className="text-emerald-300 font-mono font-semibold">+{formatMoney(h.amount, 'CUP')}</span>
                  <span className="text-slate-400 text-[10px]">({h.targetCard})</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Facturas recientes Table */}
      <div className="bg-[#131926] border border-slate-800/90 rounded-2xl overflow-hidden shadow-xs">
        <div className="p-4 sm:p-5 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-white">Facturas y Movimientos Registrados</h3>
            <p className="text-xs text-slate-400">Historial de cobros, transferencias y emisión en tiempo real</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar factura o transacción..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-hidden"
              />
            </div>

            {invoices.length > 0 && (
              <button
                onClick={() => exportInvoicesToCSV(invoices, currency)}
                className="px-2.5 py-1.5 text-xs font-medium text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                title="Exportar facturas a CSV"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>CSV</span>
              </button>
            )}

            {onOpenTransfermovilModal && (
              <button
                onClick={onOpenTransfermovilModal}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-emerald-300 bg-emerald-950/70 hover:bg-emerald-900/80 border border-emerald-700/70 rounded-lg shadow-xs transition-all cursor-pointer whitespace-nowrap"
              >
                <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                <span>+ Transfermóvil</span>
              </button>
            )}

            <button
              onClick={onOpenNewInvoiceModal}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 rounded-lg shadow-sm transition-all cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nueva factura</span>
            </button>
          </div>
        </div>

        {invoices.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm text-slate-300 font-semibold">No hay facturas registradas</p>
            <p className="text-xs text-slate-500">Registra una factura para alimentar el balance y gráficos.</p>
            <button
              onClick={onOpenNewInvoiceModal}
              className="mt-3 px-3.5 py-1.5 bg-orange-500 text-white rounded-lg text-xs font-semibold hover:bg-orange-600 transition-colors"
            >
              + Nueva Factura
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800/80 bg-slate-900/60 text-slate-400 font-semibold">
                  <th className="py-3 px-4 font-medium">#</th>
                  <th className="py-3 px-4 font-medium">Cliente</th>
                  <th className="py-3 px-4 font-medium">Monto</th>
                  <th className="py-3 px-4 font-medium">Estado</th>
                  <th className="py-3 px-4 font-medium">Fecha</th>
                  <th className="py-3 px-4 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-slate-800/40 transition-colors group">
                    {/* # */}
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-200">
                      {invoice.number}
                    </td>

                    {/* Cliente */}
                    <td className="py-3.5 px-4 font-semibold text-white">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span>{invoice.client}</span>
                        {invoice.transfermovilTx && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-800/80 px-1.5 py-0.5 rounded">
                            <Smartphone className="w-2.5 h-2.5" />
                            {invoice.transfermovilTx}
                          </span>
                        )}
                        {invoice.targetCard && (
                          <span className="text-[10px] text-slate-400 font-mono">
                            ({invoice.targetCard})
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Monto formatMoney */}
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-100 tabular-nums">
                      {formatMoney(invoice.amount, currency)}
                    </td>

                    {/* Estado Badge */}
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                        invoice.status === 'pagada'
                          ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/60'
                          : invoice.status === 'pendiente'
                          ? 'bg-amber-950/80 text-amber-400 border border-amber-800/60'
                          : 'bg-rose-950/80 text-rose-400 border border-rose-800/60'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          invoice.status === 'pagada' ? 'bg-emerald-400' :
                          invoice.status === 'pendiente' ? 'bg-amber-400' : 'bg-rose-400'
                        }`} />
                        {invoice.status}
                      </span>
                    </td>

                    {/* Fecha */}
                    <td className="py-3.5 px-4 font-mono text-slate-400 tabular-nums">
                      {invoice.date}
                    </td>

                    {/* Acciones */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {invoice.status !== 'pagada' && (
                          <button
                            onClick={() => handleMarkAsPaid(invoice)}
                            className="px-2 py-1 text-[11px] font-medium text-emerald-400 hover:bg-emerald-950/60 rounded border border-emerald-800/60 transition-colors flex items-center gap-1 cursor-pointer"
                            title="Marcar como cobrada"
                          >
                            <Check className="w-3 h-3" />
                            <span>Cobrar</span>
                          </button>
                        )}

                        <button
                          onClick={() => setSelectedInvoice(invoice)}
                          className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
                          title="Ver detalle"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Invoice Detail Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div className="bg-[#131926] border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div>
                <span className="text-xs font-mono text-orange-400 uppercase tracking-wider">
                  Factura {selectedInvoice.number}
                </span>
                <h3 className="text-lg font-bold text-white mt-1">
                  {selectedInvoice.client}
                </h3>
              </div>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Concepto</span>
                <span className="font-semibold text-white">{selectedInvoice.concept || 'Servicios profesionales'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Monto total</span>
                <span className="font-mono font-bold text-white text-sm">{formatMoney(selectedInvoice.amount, currency)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Fecha de emisión</span>
                <span className="font-mono text-slate-200">{selectedInvoice.date}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Estado</span>
                <span className="capitalize font-semibold text-emerald-400">{selectedInvoice.status}</span>
              </div>
            </div>

            <div className="pt-2 flex gap-3">
              <button
                onClick={() => {
                  alert(`Descargando comprobante fiscal de ${formatMoney(selectedInvoice.amount, currency)}...`);
                  setSelectedInvoice(null);
                }}
                className="flex-1 py-2 px-3 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar PDF</span>
              </button>
              {selectedInvoice.status !== 'pagada' && (
                <button
                  onClick={() => {
                    handleMarkAsPaid(selectedInvoice);
                    setSelectedInvoice(null);
                  }}
                  className="flex-1 py-2 px-3 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Marcar Cobrada</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
