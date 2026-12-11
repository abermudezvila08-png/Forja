import React, { useState, useEffect } from 'react';
import { X, Building, DollarSign, Target, User, Trash2, RotateCcw, Check, Sparkles } from 'lucide-react';
import { CurrencyCode, CURRENCY_OPTIONS } from '../utils/format';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  businessName: string;
  currency: CurrencyCode;
  monthlyGoal: number;
  userName: string;
  focusMode: boolean;
  onSaveSettings: (settings: {
    businessName: string;
    currency: CurrencyCode;
    monthlyGoal: number;
    userName: string;
    focusMode: boolean;
  }) => void;
  onResetToZero: () => void;
  onLoadDemoData: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  businessName,
  currency,
  monthlyGoal,
  userName,
  focusMode,
  onSaveSettings,
  onResetToZero,
  onLoadDemoData,
}) => {
  const [name, setName] = useState(businessName);
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyCode>(currency);
  const [goal, setGoal] = useState(monthlyGoal);
  const [user, setUser] = useState(userName);
  const [isFocusMode, setIsFocusMode] = useState(focusMode);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName(businessName);
      setSelectedCurrency(currency);
      setGoal(monthlyGoal);
      setUser(userName);
      setIsFocusMode(focusMode);
    }
  }, [isOpen, businessName, currency, monthlyGoal, userName, focusMode]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      businessName: name.trim() || 'VTS',
      currency: selectedCurrency,
      monthlyGoal: Number(goal) || 10000,
      userName: user.trim() || 'Administrador',
      focusMode: isFocusMode,
    });
    setSavedFeedback(true);
    setTimeout(() => {
      setSavedFeedback(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
      <div className="bg-[#131926] border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Building className="w-4 h-4 text-orange-400" />
              Configuración de la Empresa
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Personaliza el nombre de tu empresa, moneda y métricas en tiempo real.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto py-4 space-y-4 text-xs">
          {/* Nombre de la empresa */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Nombre de tu Empresa / Negocio
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. VTS"
              required
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-hidden focus:border-orange-500 font-semibold text-sm transition-colors"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Este nombre reemplazará "Mi Empresa en Ciernes" en toda la interfaz.
            </p>
          </div>

          {/* Moneda Principal (Including CUP) */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Moneda Principal de Operación
            </label>
            <select
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value as CurrencyCode)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-hidden focus:border-orange-500 font-medium text-xs cursor-pointer transition-colors"
            >
              <option value="CUP">🇨🇺 CUP — Peso Cubano (CUP)</option>
              <option value="USD">🇺🇸 USD — Dólar Estadounidense ($ USD)</option>
              <option value="EUR">🇪🇺 EUR — Euro (€ EUR)</option>
              <option value="MXN">🇲🇽 MXN — Peso Mexicano ($ MXN)</option>
            </select>
            <p className="text-[11px] text-emerald-400/90 mt-1">
              Moneda seleccionada: {CURRENCY_OPTIONS[selectedCurrency].name}. Todas las métricas, facturas y flujo de caja usarán esta moneda.
            </p>
          </div>

          {/* Meta del mes */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Meta de Ingresos del Mes ({selectedCurrency})
            </label>
            <input
              type="number"
              value={goal}
              onChange={(e) => setGoal(Number(e.target.value))}
              placeholder="50000"
              required
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white font-mono placeholder-slate-500 focus:outline-hidden focus:border-orange-500 transition-colors"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              El medidor circular de Finanzas calculará tu porcentaje de avance respecto a este monto.
            </p>
          </div>

          {/* Nombre de usuario / Titular */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Nombre del Titular o Administrador
            </label>
            <input
              type="text"
              value={user}
              onChange={(e) => setUser(e.target.value)}
              placeholder="Ej. Administrador"
              required
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-hidden focus:border-orange-500 transition-colors"
            />
          </div>

          {/* Opción de Modo Enfoque solicitada */}
          <div className="p-3 rounded-xl bg-orange-950/20 border border-orange-500/30">
            <label className="flex items-start justify-between gap-3 cursor-pointer">
              <div>
                <span className="font-bold text-white text-xs flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-orange-400" />
                  Modo Enfoque para Tareas Urgentes
                </span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Oculta la barra lateral y los elementos secundarios del Dashboard para maximizar el área de trabajo y concentrarte en tareas de alta prioridad.
                </p>
              </div>
              <input
                type="checkbox"
                checked={isFocusMode}
                onChange={(e) => setIsFocusMode(e.target.checked)}
                className="w-4 h-4 rounded text-orange-500 bg-slate-900 border-slate-700 focus:ring-0 mt-0.5 cursor-pointer"
              />
            </label>
          </div>

          {/* Gestión de Datos: Limpiar o Cargar Demo */}
          <div className="pt-3 border-t border-slate-800/80 space-y-2">
            <span className="block text-slate-300 font-semibold">
              Gestión de Datos y Estado del Sistema
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('¿Estás seguro de que deseas limpiar todas las métricas y partir de cero real?')) {
                    onResetToZero();
                    onClose();
                  }
                }}
                className="p-2.5 rounded-xl bg-rose-950/40 hover:bg-rose-950/70 border border-rose-800/60 text-rose-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpiar todo (Partir de cero)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onLoadDemoData();
                  onClose();
                }}
                className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-orange-400" />
                <span>Cargar datos de ejemplo</span>
              </button>
            </div>
          </div>

          {/* Footer buttons */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800/80">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
            >
              {savedFeedback ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>¡Guardado!</span>
                </>
              ) : (
                <span>Guardar cambios</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
