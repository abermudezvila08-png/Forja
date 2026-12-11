import React from 'react';
import { Smartphone, AlertCircle, CheckCircle2, X, ArrowRight, BellRing } from 'lucide-react';
import { PersistentAlert, TabType } from '../types';
import { formatMoney } from '../utils/format';

interface PersistentAlertsBannerProps {
  alerts: PersistentAlert[];
  onDismissAlert: (id: string) => void;
  onNavigate: (tab: TabType) => void;
}

export const PersistentAlertsBanner: React.FC<PersistentAlertsBannerProps> = ({
  alerts,
  onDismissAlert,
  onNavigate,
}) => {
  if (alerts.length === 0) return null;

  return (
    <div className="space-y-2 mb-4 animate-in fade-in slide-in-from-top-2 duration-200">
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className={`
            p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg relative
            ${alert.type === 'transfermovil'
              ? 'bg-gradient-to-r from-emerald-950/80 via-slate-900 to-emerald-950/60 border-emerald-500/50'
              : 'bg-gradient-to-r from-amber-950/80 via-slate-900 to-amber-950/60 border-amber-500/50'}
          `}
        >
          <div className="flex items-start sm:items-center gap-3">
            <div className={`
              w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 sm:mt-0
              ${alert.type === 'transfermovil' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}
            `}>
              {alert.type === 'transfermovil' ? (
                <Smartphone className="w-4 h-4" />
              ) : (
                <BellRing className="w-4 h-4" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold ${alert.type === 'transfermovil' ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {alert.title}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {alert.createdAt}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {alert.message}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
            {alert.actionTab && (
              <button
                onClick={() => onNavigate(alert.actionTab!)}
                className="px-3 py-1 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>Ver en {alert.actionTab === 'finanzas' ? 'Finanzas' : 'Tareas'}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}

            <button
              onClick={() => onDismissAlert(alert.id)}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              title="Descartar alerta"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
