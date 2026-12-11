import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  Menu, 
  Github, 
  Bell, 
  CheckCircle2, 
  UserPlus, 
  FileText, 
  ListPlus, 
  CloudLightning, 
  Sparkles, 
  Settings,
  FileSpreadsheet,
  Smartphone,
  Maximize2,
  Minimize2,
  Calendar,
  Clock,
  BellRing
} from 'lucide-react';
import { TabType } from '../types';

interface HeaderProps {
  currentTab: TabType;
  businessName: string;
  userName?: string;
  focusMode: boolean;
  onToggleFocusMode: () => void;
  onOpenMobileMenu: () => void;
  onOpenCommandPalette: () => void;
  onOpenNewModal: (type: 'client' | 'task' | 'invoice') => void;
  onOpenDeployModal: () => void;
  onOpenSettings: () => void;
  onOpenDataHubModal: () => void;
  onOpenTransfermovilModal: () => void;
  onOpenCalendarModal?: () => void;
  onOpenAlarmModal?: () => void;
  alarmTime?: string;
  alarmEnabled?: boolean;
  timerActive?: boolean;
  timerSeconds?: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  businessName,
  userName = 'VTS',
  focusMode,
  onToggleFocusMode,
  onOpenMobileMenu,
  onOpenCommandPalette,
  onOpenNewModal,
  onOpenDeployModal,
  onOpenSettings,
  onOpenDataHubModal,
  onOpenTransfermovilModal,
  onOpenCalendarModal,
  onOpenAlarmModal,
  alarmTime = '18:00',
  alarmEnabled = false,
  timerActive = false,
  timerSeconds = 0,
}) => {
  const [newDropdownOpen, setNewDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Live Digital Clock state
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const timeString = currentTime.toLocaleTimeString('es-ES', { 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit' 
  });

  const dateString = currentTime.toLocaleDateString('es-ES', { 
    weekday: 'short', 
    day: 'numeric', 
    month: 'short' 
  });

  const getTitle = () => {
    switch (currentTab) {
      case 'panel':
        return {
          title: 'Panel',
          subtitle: 'Mando operativo',
        };
      case 'clientes':
        return {
          title: 'Clientes',
          subtitle: 'Gestión y pipeline',
        };
      case 'tareas':
        return {
          title: 'Tareas',
          subtitle: 'Organización y avance',
        };
      case 'finanzas':
        return {
          title: 'Finanzas',
          subtitle: 'Ingresos y caja',
        };
    }
  };

  const headerInfo = getTitle();

  return (
    <header className="sticky top-0 z-30 bg-[#0b0f17]/90 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 py-3">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Mobile trigger & Module title + Live Digital Clock + Live Date */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 focus:outline-hidden shrink-0"
            aria-label="Abrir menú"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3.5 min-w-0">
            {/* View / Module Title */}
            <div className="shrink-0">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white flex items-center gap-2">
                <span>{headerInfo.title}</span>
                <span className="text-xs font-mono font-medium text-slate-400 hidden md:inline">
                  · {businessName || 'VTS'}
                </span>
              </h1>
            </div>

            {/* Reloj Digital & Fecha interactivos con colores de la paleta */}
            <div className="flex items-center gap-2">
              {/* Reloj Digital (Click para Despertador / Temporizador / Cierre) */}
              <button
                onClick={onOpenAlarmModal}
                className="px-2.5 py-1 rounded-lg bg-[#121927] hover:bg-[#1a2335] border border-orange-500/40 hover:border-orange-500 text-orange-300 shadow-sm flex items-center gap-1.5 transition-all cursor-pointer group"
                title="Reloj Digital y Despertador · Click para fijar alarmas, temporizador o cierre de jornada"
              >
                {alarmEnabled ? (
                  <BellRing className="w-3.5 h-3.5 text-orange-400 animate-bounce" />
                ) : timerActive ? (
                  <Clock className="w-3.5 h-3.5 text-orange-400 animate-spin" />
                ) : (
                  <Clock className="w-3.5 h-3.5 text-orange-400 group-hover:scale-110 transition-transform" />
                )}
                <span className="font-mono text-xs font-bold tracking-wider tabular-nums">
                  {timeString}
                </span>

                {alarmEnabled && (
                  <span className="hidden lg:inline-flex text-[10px] font-mono bg-orange-950/80 text-orange-300 border border-orange-800/80 px-1 py-0.2 rounded">
                    🔔 {alarmTime}
                  </span>
                )}
                {timerActive && (
                  <span className="hidden lg:inline-flex text-[10px] font-mono bg-amber-950/80 text-amber-300 border border-amber-800/80 px-1 py-0.2 rounded">
                    ⏳ {Math.floor((timerSeconds || 0) / 60)}m
                  </span>
                )}
              </button>

              {/* Fecha 📆 (Click para Calendario Operativo) */}
              <button
                onClick={onOpenCalendarModal}
                className="px-2.5 py-1 rounded-lg bg-[#121927] hover:bg-[#1a2335] border border-emerald-500/40 hover:border-emerald-500 text-emerald-300 shadow-sm flex items-center gap-1.5 transition-all cursor-pointer group"
                title="Calendario Operativo · Click para agendar tareas, cobros o cierres"
              >
                <Calendar className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-medium capitalize hidden sm:inline">{dateString}</span>
                <span className="text-xs font-mono text-emerald-400">📆</span>
              </button>
            </div>
          </div>
        </div>

        {/* Center / Right: Global search & Action buttons */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Quick Search triggering Command Palette */}
          <button
            onClick={onOpenCommandPalette}
            className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-400 bg-[#131926] hover:bg-slate-800/80 border border-slate-800 rounded-lg transition-colors cursor-pointer group"
            title="Abrir búsqueda global (⌘ K)"
          >
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-200 transition-colors" />
            <span className="hidden xl:inline text-slate-400 group-hover:text-slate-300">
              Buscar clientes, tareas, facturas...
            </span>
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-900 border border-slate-700/80 rounded">
              ⌘ K
            </kbd>
          </button>

          {/* Transfermóvil Cuba Action Button */}
          <button
            onClick={onOpenTransfermovilModal}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-300 bg-emerald-950/70 hover:bg-emerald-900/80 border border-emerald-600/70 rounded-lg transition-all shadow-xs cursor-pointer"
            title="Confirmar transferencias Transfermóvil (Cuba) a saldo de caja"
          >
            <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden md:inline">Transfermóvil</span>
          </button>

          {/* Informes & Data Hub Button */}
          <button
            onClick={onOpenDataHubModal}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Informes en Excel/PDF, CSV y WhatsApp"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Informes & Datos</span>
          </button>

          {/* Modo Enfoque quick toggle */}
          <button
            onClick={onToggleFocusMode}
            className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              focusMode
                ? 'bg-orange-500 text-white shadow-md shadow-orange-500/30'
                : 'text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800'
            }`}
            title={focusMode ? 'Salir del Modo Enfoque' : 'Activar Modo Enfoque'}
          >
            {focusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden 2xl:inline">{focusMode ? 'Salir Enfoque' : 'Enfoque'}</span>
          </button>

          {/* Settings quick access */}
          <button
            onClick={onOpenSettings}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            title="Ajustes de empresa y moneda"
            aria-label="Ajustes de empresa y moneda"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* GitHub & Free Hosting Button */}
          <button
            onClick={onOpenDeployModal}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-300 bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-700/60 rounded-lg transition-all shadow-xs cursor-pointer"
            title="Repositorio en GitHub y Alojamiento Gratis"
          >
            <Github className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">GitHub & Deploy</span>
            <CloudLightning className="w-3 h-3 text-emerald-400" />
          </button>

          {/* New Item Dropdown (+ Nuevo) */}
          <div className="relative">
            <button
              onClick={() => setNewDropdownOpen(!newDropdownOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 rounded-lg shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span className="hidden sm:inline">Nuevo</span>
            </button>

            {newDropdownOpen && (
              <div 
                className="absolute right-0 mt-2 w-48 bg-[#131926] border border-slate-800 rounded-xl shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100"
                onClick={() => setNewDropdownOpen(false)}
              >
                <button
                  onClick={() => onOpenNewModal('client')}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors text-left cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 text-orange-400" />
                  <span>Nuevo cliente</span>
                </button>
                <button
                  onClick={() => onOpenNewModal('task')}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors text-left cursor-pointer"
                >
                  <ListPlus className="w-4 h-4 text-purple-400" />
                  <span>Nueva tarea</span>
                </button>
                <button
                  onClick={() => onOpenNewModal('invoice')}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors text-left cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-emerald-400" />
                  <span>Nueva factura</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
