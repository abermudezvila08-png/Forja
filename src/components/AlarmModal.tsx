import React, { useState } from 'react';
import { 
  X, 
  Bell, 
  BellRing, 
  Clock, 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  CheckCircle2, 
  ShieldAlert, 
  DollarSign, 
  Sparkles,
  Timer as TimerIcon
} from 'lucide-react';
import { CurrencyCode, formatMoney } from '../utils/format';

interface AlarmModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: CurrencyCode;
  totalCash: number;
  totalPending: number;
  alarmTime: string;
  alarmEnabled: boolean;
  alarmLabel: string;
  onSetAlarm: (time: string, enabled: boolean, label: string) => void;
  timerActive: boolean;
  timerSeconds: number;
  onStartTimer: (seconds: number, label: string) => void;
  onPauseTimer: () => void;
  onResetTimer: () => void;
  onTriggerDailyClosing: () => void;
}

export const AlarmModal: React.FC<AlarmModalProps> = ({
  isOpen,
  onClose,
  currency,
  totalCash,
  totalPending,
  alarmTime,
  alarmEnabled,
  alarmLabel,
  onSetAlarm,
  timerActive,
  timerSeconds,
  onStartTimer,
  onPauseTimer,
  onResetTimer,
  onTriggerDailyClosing,
}) => {
  const [activeTab, setActiveTab] = useState<'alarma' | 'temporizador' | 'cierre'>('alarma');

  // Alarm form state
  const [inputTime, setInputTime] = useState(alarmTime || '18:00');
  const [inputLabel, setInputLabel] = useState(alarmLabel || 'Cierre de Caja y Fin de Jornada');
  const [isEnabled, setIsEnabled] = useState(alarmEnabled);

  // Timer custom preset
  const [customMinutes, setCustomMinutes] = useState(25);

  if (!isOpen) return null;

  const playSynthesizedChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    } catch (e) {
      console.log('Audio error:', e);
    }
  };

  const handleSaveAlarm = (e: React.FormEvent) => {
    e.preventDefault();
    onSetAlarm(inputTime, isEnabled, inputLabel);
    if (isEnabled) {
      playSynthesizedChime();
    }
    onClose();
  };

  const formatTimerDisplay = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
      <div className="bg-[#121927] border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl relative max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-950/90 border border-orange-800/80 text-orange-400 flex items-center justify-center">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Despertador, Alertas & Cierres
                <span className="text-[10px] font-mono text-orange-400 bg-orange-950/80 border border-orange-800/80 px-2 py-0.5 rounded-full">
                  Gestión Horaria
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Alarmas horarias, temporizador de tareas y recordatorio de cierre de caja.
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

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-2.5 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('alarma')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'alarma'
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Alarma de Horario</span>
          </button>

          <button
            onClick={() => setActiveTab('temporizador')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'temporizador'
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <TimerIcon className="w-3.5 h-3.5" />
            <span>Temporizador</span>
          </button>

          <button
            onClick={() => setActiveTab('cierre')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'cierre'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>Cierre de Caja</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 text-xs space-y-4">
          {/* TAB 1: ALARMA DESPERTADOR */}
          {activeTab === 'alarma' && (
            <form onSubmit={handleSaveAlarm} className="space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white text-xs block">Estado de la Alarma</span>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Sonará y generará una alerta persistente a la hora programada.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isEnabled}
                    onChange={(e) => setIsEnabled(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-800 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                </label>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">
                  Hora de la Alarma (HH:MM)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={inputTime}
                    onChange={(e) => setInputTime(e.target.value)}
                    required
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white font-mono text-lg font-bold focus:outline-hidden focus:border-orange-500"
                  />
                  <button
                    type="button"
                    onClick={playSynthesizedChime}
                    className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 transition-colors cursor-pointer flex items-center gap-1.5"
                    title="Probar sonido de campana"
                  >
                    <Volume2 className="w-4 h-4 text-orange-400" />
                    <span className="text-[11px]">Probar</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">
                  Motivo o Notificación de la Alarma
                </label>
                <input
                  type="text"
                  value={inputLabel}
                  onChange={(e) => setInputLabel(e.target.value)}
                  placeholder="Ej. Cierre de caja y balance de ventas"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-hidden focus:border-orange-500"
                />

                {/* Predefined suggestions */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[
                    'Cierre de Caja Diario',
                    'Fin de Jornada Laboral',
                    'Corte de Ventas',
                    'Revisión de Facturas Pendientes'
                  ].map((sugg) => (
                    <button
                      key={sugg}
                      type="button"
                      onClick={() => setInputLabel(sugg)}
                      className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] cursor-pointer transition-colors"
                    >
                      {sugg}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl transition-colors cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>Guardar Alarma ({inputTime})</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: TEMPORIZADOR DE TRABAJO */}
          {activeTab === 'temporizador' && (
            <div className="space-y-5 text-center py-2">
              {/* Giant Digital Countdown */}
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block mb-1">
                  Tiempo Restante
                </span>
                <div className="text-4xl sm:text-5xl font-mono font-extrabold text-white tracking-wider tabular-nums text-orange-400">
                  {formatTimerDisplay(timerSeconds)}
                </div>
                <span className="text-[11px] text-slate-500 mt-2 block">
                  {timerActive ? '⏳ Temporizador en marcha...' : 'En pausa o detenido'}
                </span>
              </div>

              {/* Quick Preset Buttons */}
              <div className="space-y-1.5">
                <span className="text-slate-400 text-[11px] font-medium block">
                  Fijar duración de sesión de trabajo:
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: '15 min', val: 15 },
                    { label: '25 min', val: 25 },
                    { label: '50 min', val: 50 },
                    { label: '60 min', val: 60 }
                  ].map((p) => (
                    <button
                      key={p.val}
                      onClick={() => onStartTimer(p.val * 60, `Sesión de ${p.val} min completada`)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs font-bold transition-colors cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex items-center justify-center gap-3 pt-2">
                {timerActive ? (
                  <button
                    onClick={onPauseTimer}
                    className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold flex items-center gap-2 cursor-pointer shadow-md"
                  >
                    <Pause className="w-4 h-4" />
                    <span>Pausar</span>
                  </button>
                ) : (
                  <button
                    onClick={() => onStartTimer(timerSeconds > 0 ? timerSeconds : customMinutes * 60, 'Sesión completada')}
                    className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold flex items-center gap-2 cursor-pointer shadow-md"
                  >
                    <Play className="w-4 h-4" />
                    <span>Iniciar</span>
                  </button>
                )}

                <button
                  onClick={onResetTimer}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reiniciar</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: CIERRE DE CAJA / JORNADA */}
          {activeTab === 'cierre' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-800/60 space-y-2">
                <span className="font-bold text-emerald-400 text-xs block">
                  Resumen para Cierre de Caja
                </span>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Genera la alerta de cierre de operaciones con los saldos cobrados en caja y las cuentas por cobrar pendientes.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-[11px] text-slate-400">Total en Caja (Cobrado)</span>
                  <p className="font-mono font-bold text-emerald-400 text-base mt-0.5">
                    {formatMoney(totalCash, currency)}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-[11px] text-slate-400">Por Cobrar Pendiente</span>
                  <p className="font-mono font-bold text-amber-400 text-base mt-0.5">
                    {formatMoney(totalPending, currency)}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  playSynthesizedChime();
                  onTriggerDailyClosing();
                  onClose();
                }}
                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-bold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirmar y Notificar Cierre de Caja</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
