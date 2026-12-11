import React, { useState } from 'react';
import { 
  TrendingUp, 
  Users, 
  CheckSquare, 
  DollarSign, 
  Flag, 
  CheckCircle2, 
  ArrowUpRight, 
  Clock, 
  FileText, 
  Calendar, 
  Sparkles, 
  ChevronRight,
  Plus,
  ArrowRight,
  Target,
  FileSpreadsheet,
  Download
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ReferenceLine
} from 'recharts';
import { Client, Task, Invoice, TodayTask, TabType } from '../types';
import { CurrencyCode, formatMoney } from '../utils/format';

interface DashboardViewProps {
  clients: Client[];
  tasks: Task[];
  invoices: Invoice[];
  todayTasks: TodayTask[];
  currency: CurrencyCode;
  businessName: string;
  userName: string;
  monthlyGoal: number;
  focusMode?: boolean;
  onToggleTodayTask: (id: string) => void;
  onToggleTaskComplete?: (taskId: string) => void;
  onToggleFocusMode?: () => void;
  onNavigate: (tab: TabType) => void;
  onOpenNewModal: (type: 'client' | 'task' | 'invoice') => void;
  onOpenDataHubModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  clients,
  tasks,
  invoices,
  todayTasks,
  currency,
  businessName,
  userName,
  monthlyGoal,
  focusMode = false,
  onToggleTodayTask,
  onToggleTaskComplete,
  onToggleFocusMode,
  onNavigate,
  onOpenNewModal,
  onOpenDataHubModal,
}) => {
  // Real-time calculations
  const paidInvoices = invoices.filter(inv => inv.status === 'pagada');
  const pendingInvoices = invoices.filter(inv => inv.status === 'pendiente');

  const monthlyRevenue = paidInvoices.reduce((sum, inv) => sum + inv.amount, 0);
  const amountToCollect = pendingInvoices.reduce((sum, inv) => sum + inv.amount, 0);

  const activeClients = clients.filter(c => c.stage === 'negociacion' || c.stage === 'cerrado');
  const openTasks = tasks.filter(t => t.status !== 'completada');

  // Funnel calculations
  const prospectsCount = clients.filter(c => c.stage === 'prospecto').length;
  const proposalsCount = clients.filter(c => c.stage === 'propuesta').length;
  const closedCount = clients.filter(c => c.stage === 'cerrado').length;
  const totalFunnel = clients.length;
  const conversionRate = totalFunnel > 0 ? Math.round((closedCount / totalFunnel) * 100) : 0;

  // Monthly revenue trend vs targets over the last 6 months using Recharts
  const months = ['May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct'];
  const targetPerMonth = monthlyGoal > 0 ? monthlyGoal : 40000;

  // Map monthly data dynamically
  const rechartsTrendData = months.map((m, idx) => {
    const rev = invoices
      .filter(inv => inv.status === 'pagada' && (inv.month === m || (!inv.month && m === 'Oct')))
      .reduce((sum, inv) => sum + inv.amount, 0);

    // Goal line: slight progressive target curve leading to the current monthlyGoal
    const progressiveGoal = Math.round(targetPerMonth * (0.75 + (idx * 0.05)));

    return {
      mes: m,
      ingresos: rev,
      objetivo: progressiveGoal,
    };
  });

  // Custom Recharts dark tooltip
  const CustomRechartsTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0f141f] border border-slate-700/90 p-3 rounded-xl shadow-2xl text-xs space-y-1.5 z-50">
          <p className="font-bold text-white border-b border-slate-800 pb-1 flex items-center justify-between gap-4">
            <span>Mes: {label}</span>
            <span className="text-[10px] text-slate-400 font-mono">{currency}</span>
          </p>
          {payload.map((entry: any, index: number) => (
            <div key={`entry-${index}`} className="flex items-center justify-between gap-4 text-xs font-mono">
              <span className="flex items-center gap-1.5" style={{ color: entry.color }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                <span>{entry.name}:</span>
              </span>
              <span className="font-bold text-white">
                {formatMoney(entry.value, currency)}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const isCompletelyEmpty = clients.length === 0 && tasks.length === 0 && invoices.length === 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Focus Mode Active Banner */}
      {focusMode && (
        <div className="p-3.5 rounded-xl bg-gradient-to-r from-orange-950/60 via-slate-900 to-orange-950/40 border border-orange-500/50 flex items-center justify-between gap-3 text-xs shadow-md">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse"></span>
            <div>
              <span className="font-bold text-white">⚡ Modo Enfoque Activo:</span>
              <span className="text-slate-300 ml-1.5 hidden sm:inline">
                Barra lateral y elementos secundarios ocultos. Espacio de trabajo maximizado en tareas urgentes.
              </span>
            </div>
          </div>
          {onToggleFocusMode && (
            <button
              onClick={onToggleFocusMode}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-white font-semibold text-xs transition-colors cursor-pointer shrink-0"
            >
              Salir de Enfoque
            </button>
          )}
        </div>
      )}

      {/* 4 Top KPI Cards with Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Ingresos del mes */}
        <div className="bg-[#131926] border border-slate-800/90 rounded-2xl p-4.5 hover:border-slate-700/80 transition-all shadow-xs relative overflow-hidden group">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                Ingresos del mes
              </span>
              <div className="text-2xl font-bold tracking-tight text-white font-mono tabular-nums">
                {formatMoney(monthlyRevenue, currency)}
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-emerald-400 font-semibold flex items-center">
                  <ArrowUpRight className="w-3.5 h-3.5" /> {paidInvoices.length} cobros
                </span>
                <span className="text-slate-400">en tiempo real</span>
              </div>
            </div>

            <div className="w-20 h-10">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 100 40">
                <path
                  d="M 5 32 Q 25 28, 45 22 T 80 12 T 95 6"
                  fill="none"
                  stroke="#F97316"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="95" cy="6" r="3" fill="#F97316" />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 2: Clientes activos */}
        <div className="bg-[#131926] border border-slate-800/90 rounded-2xl p-4.5 hover:border-slate-700/80 transition-all shadow-xs relative overflow-hidden group">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-emerald-400" />
                Clientes activos
              </span>
              <div className="text-2xl font-bold tracking-tight text-white font-mono tabular-nums">
                {activeClients.length}
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-emerald-400 font-semibold flex items-center">
                  <ArrowUpRight className="w-3.5 h-3.5" /> {clients.length}
                </span>
                <span className="text-slate-400">total en pipeline</span>
              </div>
            </div>

            <div className="w-20 h-10">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 100 40">
                <path
                  d="M 5 35 Q 30 30, 50 20 T 75 16 T 95 8"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="95" cy="8" r="3" fill="#10B981" />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 3: Tareas abiertas */}
        <div className="bg-[#131926] border border-slate-800/90 rounded-2xl p-4.5 hover:border-slate-700/80 transition-all shadow-xs relative overflow-hidden group">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-purple-400" />
                Tareas abiertas
              </span>
              <div className="text-2xl font-bold tracking-tight text-white font-mono tabular-nums">
                {openTasks.length}
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-purple-400 font-semibold flex items-center">
                  {tasks.filter(t => t.status === 'completada').length}
                </span>
                <span className="text-slate-400">completadas</span>
              </div>
            </div>

            <div className="w-20 h-10">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 100 40">
                <path
                  d="M 5 28 Q 25 34, 45 25 T 75 18 T 95 10"
                  fill="none"
                  stroke="#8B5CF6"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="95" cy="10" r="3" fill="#8B5CF6" />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 4: Por cobrar */}
        <div className="bg-[#131926] border border-slate-800/90 rounded-2xl p-4.5 hover:border-slate-700/80 transition-all shadow-xs relative overflow-hidden group">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-rose-400" />
                Por cobrar
              </span>
              <div className="text-2xl font-bold tracking-tight text-white font-mono tabular-nums">
                {formatMoney(amountToCollect, currency)}
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-amber-400 font-semibold flex items-center">
                  {pendingInvoices.length}
                </span>
                <span className="text-slate-400">facturas pendientes</span>
              </div>
            </div>

            <div className="w-20 h-10">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 100 40">
                <path
                  d="M 5 36 Q 30 28, 55 24 T 80 18 T 95 12"
                  fill="none"
                  stroke="#F43F5E"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="95" cy="12" r="3" fill="#F43F5E" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* REQUESTED FEATURE: RECHARTS LINE CHART FOR MONTHLY REVENUE VS TARGETS (ÚLTIMOS 6 MESES) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recharts Line Chart: 3 cols in focus mode, 2 cols otherwise */}
        <div className={`${focusMode ? 'lg:col-span-3' : 'lg:col-span-2'} bg-[#131926] border border-slate-800/90 rounded-2xl p-5 shadow-xs`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-orange-950/80 border border-orange-800/60 flex items-center justify-center text-orange-400">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  Tendencia de Ingresos Mensuales vs. Objetivos
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/60">
                    Recharts
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  Histórico de facturación y proyección semestral
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-300 font-mono bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                Meta: {formatMoney(targetPerMonth, currency)}
              </span>
            </div>
          </div>

          {/* Recharts Line Chart Canvas */}
          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={rechartsTrendData}
                margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis 
                  dataKey="mes" 
                  stroke="#64748b" 
                  tick={{ fontSize: 11 }} 
                />
                <YAxis 
                  stroke="#64748b" 
                  tick={{ fontSize: 11 }}
                  tickFormatter={(val) => `${val.toLocaleString()} ${currency}`}
                />
                <Tooltip content={<CustomRechartsTooltip />} />
                <Legend 
                  wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }}
                  formatter={(value) => <span className="text-slate-300 font-medium">{value}</span>}
                />
                {/* Real Income Trend Line */}
                <Line
                  type="monotone"
                  dataKey="ingresos"
                  name="Ingresos Cobrados Reales"
                  stroke="#F97316"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#F97316', stroke: '#0f141f', strokeWidth: 2 }}
                  activeDot={{ r: 7, fill: '#F97316', stroke: '#fff', strokeWidth: 2 }}
                />
                {/* Target / Goal Objective Line */}
                <Line
                  type="monotone"
                  dataKey="objetivo"
                  name="Objetivo / Meta Proyectada"
                  stroke="#38BDF8"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ r: 3, fill: '#38BDF8' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Embudo de ventas Dinámico - Oculto en Modo Enfoque */}
        {!focusMode && (
          <div className="bg-[#131926] border border-slate-800/90 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span>
                  <h3 className="text-sm font-semibold text-white">Embudo de ventas</h3>
                </div>
                <span className="text-xs text-slate-400 font-mono">
                  {totalFunnel} {totalFunnel === 1 ? 'cliente' : 'clientes'}
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-300">Prospectos</span>
                    <span className="font-mono font-bold text-white tabular-nums">{prospectsCount}</span>
                  </div>
                  <div className="h-3.5 bg-slate-900 rounded-full overflow-hidden p-0.5">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-sky-400 rounded-full transition-all duration-500"
                      style={{ width: `${totalFunnel > 0 ? (prospectsCount / totalFunnel) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-300">Propuestas</span>
                    <span className="font-mono font-bold text-white tabular-nums">{proposalsCount}</span>
                  </div>
                  <div className="h-3.5 bg-slate-900 rounded-full overflow-hidden p-0.5">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-500 to-indigo-400 rounded-full transition-all duration-500"
                      style={{ width: `${totalFunnel > 0 ? (proposalsCount / totalFunnel) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-300">Cerrados</span>
                    <span className="font-mono font-bold text-white tabular-nums">{closedCount}</span>
                  </div>
                  <div className="h-3.5 bg-slate-900 rounded-full overflow-hidden p-0.5">
                    <div 
                      className="h-full bg-gradient-to-r from-amber-500 to-orange-400 rounded-full transition-all duration-500"
                      style={{ width: `${totalFunnel > 0 ? (closedCount / totalFunnel) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-white font-mono text-base tabular-nums">
                  {conversionRate}% de conversión
                </p>
                <p className="text-[11px] text-slate-400">
                  {closedCount} cerrados de {totalFunnel} registros
                </p>
              </div>
              <button
                onClick={() => onNavigate('clientes')}
                className="text-orange-400 hover:text-orange-300 font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>Ver CRM</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Grid: Tareas + Acceso Rápido al Centro de Datos / Informes */}
      {focusMode ? (
        /* VISTA MAXIMIZADA DE MODO ENFOQUE PARA TAREAS URGENTES */
        <div className="bg-[#131926] border border-orange-500/40 rounded-2xl p-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-orange-500/20 border border-orange-500/40 text-orange-400 flex items-center justify-center">
                <CheckSquare className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  Espacio de Tareas Urgentes y Prioritarias
                  <span className="text-[10px] font-mono font-bold bg-orange-500/20 text-orange-300 border border-orange-500/30 px-2 py-0.5 rounded-full">
                    Máximo Espacio
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  {openTasks.length} tareas pendientes · Elementos secundarios ocultos para máxima concentración
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenNewModal('task')}
                className="px-3.5 py-2 text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-md shadow-orange-500/20"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Nueva Tarea Urgente</span>
              </button>
              <button
                onClick={() => onNavigate('tareas')}
                className="px-3 py-2 text-xs font-semibold text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl transition-colors cursor-pointer"
              >
                Ver Lista Completa
              </button>
            </div>
          </div>

          {tasks.length === 0 ? (
            <div className="py-12 text-center space-y-3 border border-dashed border-slate-800 rounded-xl">
              <CheckCircle2 className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-300">¡Bandeja de tareas despejada!</p>
              <p className="text-xs text-slate-500">No hay tareas pendientes en este momento.</p>
              <button
                onClick={() => onOpenNewModal('task')}
                className="mt-2 px-4 py-2 text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl cursor-pointer"
              >
                + Crear Tarea Urgente
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Prioritize urgent/high priority tasks first */}
              {[...tasks]
                .sort((a, b) => {
                  if (a.status === 'completada' && b.status !== 'completada') return 1;
                  if (a.status !== 'completada' && b.status === 'completada') return -1;
                  if (a.priority === 'alta' && b.priority !== 'alta') return -1;
                  if (a.priority !== 'alta' && b.priority === 'alta') return 1;
                  return 0;
                })
                .map((t) => (
                  <div
                    key={t.id}
                    className={`p-3.5 rounded-xl border transition-all flex items-center justify-between gap-4 ${
                      t.status === 'completada'
                        ? 'bg-slate-900/40 border-slate-800/60 opacity-60'
                        : t.priority === 'alta'
                        ? 'bg-orange-950/20 border-orange-500/40 hover:border-orange-500/70'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <button
                        onClick={() => onToggleTaskComplete?.(t.id)}
                        className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                          t.status === 'completada'
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-slate-600 hover:border-orange-400 bg-slate-900'
                        }`}
                        title={t.status === 'completada' ? 'Marcar pendiente' : 'Completar tarea'}
                      >
                        {t.status === 'completada' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </button>

                      <div className="min-w-0">
                        <p className={`text-xs font-semibold truncate ${
                          t.status === 'completada' ? 'line-through text-slate-500' : 'text-slate-100'
                        }`}>
                          {t.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400">
                          <span>{t.client || 'General'}</span>
                          {t.project && <span>· {t.project}</span>}
                          <span>· Vence: {t.dueDate}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        t.priority === 'alta'
                          ? 'bg-rose-950/80 text-rose-400 border border-rose-800/60'
                          : t.priority === 'media'
                          ? 'bg-amber-950/80 text-amber-400 border border-amber-800/60'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}>
                        {t.priority}
                      </span>

                      <button
                        onClick={() => onToggleTaskComplete?.(t.id)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                      >
                        {t.status === 'completada' ? 'Reabrir' : 'Completar'}
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      ) : (
        /* VISTA ESTÁNDAR DE 2 COLUMNAS FUERA DE MODO ENFOQUE */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Mis tareas de hoy */}
          <div className="bg-[#131926] border border-slate-800/90 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-orange-400" />
                Tareas operativas
              </h3>
              <button 
                onClick={() => onNavigate('tareas')}
                className="text-xs text-orange-400 hover:text-orange-300 font-medium flex items-center gap-1 group transition-colors cursor-pointer"
              >
                <span>Ver todas ({tasks.length})</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            {tasks.length === 0 ? (
              <div className="py-8 text-center space-y-2 border border-dashed border-slate-800 rounded-xl">
                <p className="text-xs text-slate-400">No hay tareas creadas todavía.</p>
                <button
                  onClick={() => onOpenNewModal('task')}
                  className="text-xs font-semibold text-orange-400 hover:underline cursor-pointer"
                >
                  + Nueva tarea
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {tasks.slice(0, 4).map((t) => (
                  <div 
                    key={t.id}
                    onClick={() => onNavigate('tareas')}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-800/90 bg-slate-900/90 hover:border-slate-700/90 transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        t.status === 'completada' ? 'bg-emerald-400' :
                        t.status === 'en_curso' ? 'bg-sky-400' : 'bg-slate-500'
                      }`} />
                      <span className={`text-xs font-medium ${t.status === 'completada' ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                        {t.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400">{t.client}</span>
                      <span className="text-[10px] font-mono text-slate-500">{t.dueDate}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Centro de Datos, Informes y WhatsApp */}
          <div className="bg-[#131926] border border-slate-800/90 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                  Centro de Datos, Informes y WhatsApp
                </h3>
                <span className="text-[11px] text-emerald-400 font-semibold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/50">
                  Nuevo
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Exporta e importa tus datos en formato <strong>CSV</strong>, genera informes ejecutivos en <strong>Excel (.xlsx)</strong> y <strong>PDF</strong>, o captura leads y pedidos pegando mensajes de <strong>WhatsApp Web</strong>.
              </p>

              <div className="grid grid-cols-2 gap-3 text-xs mb-4">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-slate-400 text-[11px]">Exportar e Importar</span>
                  <p className="text-xs font-bold text-white mt-1">
                    CSV, XLSX & JSON
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-slate-400 text-[11px]">Captura WhatsApp</span>
                  <p className="text-xs font-bold text-emerald-400 mt-1">
                    Texto y Pedidos
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={onOpenDataHubModal}
              className="w-full py-2.5 px-4 text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <Download className="w-4 h-4" />
              <span>Abrir Centro de Datos e Informes</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
