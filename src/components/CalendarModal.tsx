import React, { useState } from 'react';
import { 
  X, 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  CheckSquare, 
  DollarSign, 
  Plus, 
  FileSpreadsheet, 
  Clock,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Task, Invoice } from '../types';
import { CurrencyCode, formatMoney } from '../utils/format';

interface CalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: CurrencyCode;
  tasks: Task[];
  invoices: Invoice[];
  onOpenNewTaskWithDate?: (dateStr: string) => void;
  onOpenNewInvoiceWithDate?: (dateStr: string) => void;
  onOpenDataHubModal?: () => void;
}

export const CalendarModal: React.FC<CalendarModalProps> = ({
  isOpen,
  onClose,
  currency,
  tasks,
  invoices,
  onOpenNewTaskWithDate,
  onOpenNewInvoiceWithDate,
  onOpenDataHubModal,
}) => {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => new Date());

  if (!isOpen) return null;

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const daysOfWeek = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  // Days in month calculations
  const firstDayOfMonth = new Date(year, month, 1);
  // Shift Sunday (0) to 6, Monday (1) to 0
  const startingDayIndex = (firstDayOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleSelectDay = (dayNum: number) => {
    const next = new Date(year, month, dayNum);
    setSelectedDate(next);
  };

  const isToday = (dayNum: number) => {
    const now = new Date();
    return now.getDate() === dayNum && now.getMonth() === month && now.getFullYear() === year;
  };

  const isSelected = (dayNum: number) => {
    return selectedDate.getDate() === dayNum && selectedDate.getMonth() === month && selectedDate.getFullYear() === year;
  };

  const formatSelectedDateStr = () => {
    return selectedDate.toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const getIsoDateStr = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  // Check items for a given day in current month
  const getDayItems = (dayNum: number) => {
    const dateObj = new Date(year, month, dayNum);
    const dateStrFormatted = dateObj.toLocaleDateString('es-ES');
    const isoStr = getIsoDateStr(dateObj);
    const dayStr = String(dayNum);

    const dayTasks = tasks.filter(t => 
      t.dueDate === dateStrFormatted || 
      t.dueDate === isoStr || 
      t.dueDate.includes(dayStr)
    );

    const dayInvoices = invoices.filter(inv => 
      inv.date === dateStrFormatted || 
      inv.dueDate === dateStrFormatted ||
      inv.date === isoStr
    );

    return { dayTasks, dayInvoices };
  };

  const selectedDayItems = getDayItems(selectedDate.getDate());
  const selectedDateStr = getIsoDateStr(selectedDate);

  // Daily cash calculation
  const selectedDayCollected = selectedDayItems.dayInvoices
    .filter(inv => inv.status === 'pagada')
    .reduce((sum, inv) => sum + inv.amount, 0);

  const selectedDayPending = selectedDayItems.dayInvoices
    .filter(inv => inv.status !== 'pagada')
    .reduce((sum, inv) => sum + inv.amount, 0);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
      <div className="bg-[#121927] border border-slate-800 rounded-2xl w-full max-w-3xl shadow-2xl relative max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-950/90 border border-emerald-800/80 text-emerald-400 flex items-center justify-center">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Calendario Operativo
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 border border-emerald-800/80 px-2 py-0.5 rounded-full">
                  Gestión de Fechas
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Planifica tareas, programa cobros y realiza cierres de caja por fecha.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Grid: Calendar view on left, Day details & quick actions on right */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 text-xs">
          {/* Left: Monthly Calendar (7 cols) */}
          <div className="md:col-span-7 space-y-4">
            {/* Month & Year Navigation */}
            <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 p-2.5 rounded-xl">
              <div className="font-bold text-sm text-white capitalize flex items-center gap-2">
                <span>{monthNames[month]} {year}</span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    const today = new Date();
                    setCurrentDate(today);
                    setSelectedDate(today);
                  }}
                  className="px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer mr-1"
                >
                  Hoy
                </button>
                <button
                  onClick={handlePrevMonth}
                  className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                  title="Mes anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextMonth}
                  className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                  title="Mes siguiente"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Weekday headers */}
            <div className="grid grid-cols-7 gap-1 text-center font-bold text-slate-500 text-[11px]">
              {daysOfWeek.map(d => (
                <div key={d} className="py-1">{d}</div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1 text-center">
              {/* Empty placeholder days before first day */}
              {Array.from({ length: startingDayIndex }).map((_, idx) => (
                <div key={`empty-${idx}`} className="h-10 rounded-lg border border-transparent" />
              ))}

              {/* Month days */}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const { dayTasks, dayInvoices } = getDayItems(dayNum);
                const hasTasks = dayTasks.length > 0;
                const hasInvoices = dayInvoices.length > 0;
                const today = isToday(dayNum);
                const selected = isSelected(dayNum);

                return (
                  <button
                    key={`day-${dayNum}`}
                    onClick={() => handleSelectDay(dayNum)}
                    className={`h-11 rounded-xl p-1 flex flex-col items-center justify-between transition-all cursor-pointer relative font-mono text-xs ${
                      selected
                        ? 'bg-orange-500 text-white font-bold shadow-md shadow-orange-500/30 ring-2 ring-orange-400'
                        : today
                        ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500 font-bold'
                        : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300 border border-slate-800/80'
                    }`}
                  >
                    <span>{dayNum}</span>

                    {/* Indicators */}
                    <div className="flex items-center gap-1 justify-center">
                      {hasTasks && (
                        <span className={`w-1.5 h-1.5 rounded-full ${selected ? 'bg-white' : 'bg-orange-400'}`} />
                      )}
                      {hasInvoices && (
                        <span className={`w-1.5 h-1.5 rounded-full ${selected ? 'bg-white' : 'bg-emerald-400'}`} />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-2 border-t border-slate-800/60">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-orange-400" /> Tareas programadas
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" /> Facturas / Cobros
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full border border-emerald-500 bg-emerald-950" /> Hoy
              </span>
            </div>
          </div>

          {/* Right: Selected Day Agenda & Quick Actions (5 cols) */}
          <div className="md:col-span-5 flex flex-col justify-between space-y-4 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
            <div className="space-y-4">
              {/* Selected date header */}
              <div className="border-b border-slate-800 pb-2.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-orange-400 font-bold">
                  Fecha Seleccionada
                </span>
                <h4 className="text-sm font-bold text-white capitalize mt-0.5">
                  {formatSelectedDateStr()}
                </h4>
              </div>

              {/* Day Balances & Statistics */}
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Cobrado:</span>
                  <span className="font-mono font-bold text-emerald-400 text-xs">
                    {formatMoney(selectedDayCollected, currency)}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Por Cobrar:</span>
                  <span className="font-mono font-bold text-amber-400 text-xs">
                    {formatMoney(selectedDayPending, currency)}
                  </span>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-2 max-h-48 overflow-y-auto">
                <span className="text-[11px] font-bold text-slate-300 block">
                  Actividades registradas ({selectedDayItems.dayTasks.length + selectedDayItems.dayInvoices.length}):
                </span>

                {selectedDayItems.dayTasks.length === 0 && selectedDayItems.dayInvoices.length === 0 ? (
                  <p className="text-[11px] text-slate-500 italic py-2">
                    Sin tareas ni cobros agendados para este día.
                  </p>
                ) : (
                  <>
                    {selectedDayItems.dayTasks.map(t => (
                      <div key={t.id} className="p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-2 truncate">
                          <CheckSquare className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                          <span className="text-slate-200 truncate font-medium">{t.title}</span>
                        </div>
                        <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                          t.status === 'completada' ? 'bg-emerald-950 text-emerald-400' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {t.status}
                        </span>
                      </div>
                    ))}

                    {selectedDayItems.dayInvoices.map(inv => (
                      <div key={inv.id} className="p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-2 truncate">
                          <DollarSign className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="text-slate-200 truncate font-medium">{inv.client}</span>
                        </div>
                        <span className="font-mono font-bold text-emerald-400 text-xs">
                          {formatMoney(inv.amount, currency)}
                        </span>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>

            {/* Operational Action Buttons */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">
                Operaciones Rápidas:
              </span>

              <button
                onClick={() => {
                  onClose();
                  onOpenNewTaskWithDate?.(selectedDateStr);
                }}
                className="w-full py-2 px-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs"
              >
                <CheckSquare className="w-3.5 h-3.5" />
                <span>Agendar Tarea en esta Fecha</span>
              </button>

              <button
                onClick={() => {
                  onClose();
                  onOpenNewInvoiceWithDate?.(selectedDateStr);
                }}
                className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs"
              >
                <DollarSign className="w-3.5 h-3.5" />
                <span>Programar Cobro / Factura</span>
              </button>

              {onOpenDataHubModal && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenDataHubModal();
                  }}
                  className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Informe de Cierre de Caja</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
