import React, { useState, useEffect } from 'react';
import { 
  Search, 
  LayoutDashboard, 
  Users, 
  CheckSquare, 
  DollarSign, 
  Plus, 
  Github, 
  ArrowRight,
  X,
  FileSpreadsheet,
  Smartphone,
  Maximize2,
  Calendar,
  Clock
} from 'lucide-react';
import { TabType, Client, Task, Invoice } from '../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: TabType) => void;
  clients: Client[];
  tasks: Task[];
  invoices: Invoice[];
  onSelectClient: (id: string) => void;
  onOpenNewModal: (type: 'client' | 'task' | 'invoice') => void;
  onOpenDeployModal: () => void;
  onOpenDataHubModal?: () => void;
  onOpenTransfermovilModal?: () => void;
  onToggleFocusMode?: () => void;
  onOpenCalendarModal?: () => void;
  onOpenAlarmModal?: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  clients,
  tasks,
  invoices,
  onSelectClient,
  onOpenNewModal,
  onOpenDeployModal,
  onOpenDataHubModal,
  onOpenTransfermovilModal,
  onToggleFocusMode,
  onOpenCalendarModal,
  onOpenAlarmModal,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Open handled by parent or state
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(query.toLowerCase()) ||
    c.category.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 3);

  const filteredTasks = tasks.filter(t => 
    t.title.toLowerCase().includes(query.toLowerCase()) ||
    t.client.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 3);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-xs flex items-start justify-center p-4 pt-20 z-50 animate-in fade-in duration-100">
      <div 
        className="bg-[#131926] border border-slate-800 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="p-4 border-b border-slate-800 flex items-center gap-3">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por módulo, cliente, tarea o acción..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-hidden"
          />
          <kbd className="px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-900 border border-slate-800 rounded">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-3 text-xs">
          {/* Navigation Items */}
          <div>
            <span className="px-2 py-1 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              Navegación
            </span>
            <div className="space-y-0.5 mt-1">
              <button
                onClick={() => { onNavigate('panel'); onClose(); }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors text-left"
              >
                <div className="flex items-center gap-2.5">
                  <LayoutDashboard className="w-4 h-4 text-orange-400" />
                  <span>Ir a Panel Principal</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
              </button>
              <button
                onClick={() => { onNavigate('clientes'); onClose(); }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-sky-400" />
                  <span>Ir a Clientes & Pipeline</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
              </button>
              <button
                onClick={() => { onNavigate('tareas'); onClose(); }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors text-left"
              >
                <div className="flex items-center gap-2.5">
                  <CheckSquare className="w-4 h-4 text-purple-400" />
                  <span>Ir a Tareas</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
              </button>
              <button
                onClick={() => { onNavigate('finanzas'); onClose(); }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors text-left"
              >
                <div className="flex items-center gap-2.5">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  <span>Ir a Finanzas & Facturas</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <span className="px-2 py-1 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              Acciones Rápidas
            </span>
            <div className="space-y-0.5 mt-1">
              <button
                onClick={() => { onOpenNewModal('client'); onClose(); }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Plus className="w-4 h-4 text-orange-400" />
                  <span>Crear nuevo cliente</span>
                </div>
              </button>
              <button
                onClick={() => { onOpenNewModal('task'); onClose(); }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Plus className="w-4 h-4 text-purple-400" />
                  <span>Crear nueva tarea</span>
                </div>
              </button>
              <button
                onClick={() => { onOpenDeployModal(); onClose(); }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Github className="w-4 h-4 text-emerald-400" />
                  <span>Ver Guía de GitHub & Despliegue Gratis</span>
                </div>
              </button>
              {onOpenDataHubModal && (
                <button
                  onClick={() => { onOpenDataHubModal(); onClose(); }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                    <span>Informes en Excel/PDF, CSV y WhatsApp</span>
                  </div>
                </button>
              )}
              {onOpenTransfermovilModal && (
                <button
                  onClick={() => { onOpenTransfermovilModal(); onClose(); }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-emerald-300 hover:text-emerald-200 hover:bg-emerald-950/60 transition-colors text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <Smartphone className="w-4 h-4 text-emerald-400" />
                    <span>Vincular / Confirmar Transfermóvil (Cuba)</span>
                  </div>
                </button>
              )}
              {onToggleFocusMode && (
                <button
                  onClick={() => { onToggleFocusMode(); onClose(); }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-orange-300 hover:text-orange-200 hover:bg-orange-950/60 transition-colors text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <Maximize2 className="w-4 h-4 text-orange-400" />
                    <span>Activar / Desactivar Modo Enfoque</span>
                  </div>
                </button>
              )}
              {onOpenCalendarModal && (
                <button
                  onClick={() => { onOpenCalendarModal(); onClose(); }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-emerald-300 hover:text-emerald-200 hover:bg-emerald-950/60 transition-colors text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-emerald-400" />
                    <span>Abrir Calendario Operativo 📆</span>
                  </div>
                </button>
              )}
              {onOpenAlarmModal && (
                <button
                  onClick={() => { onOpenAlarmModal(); onClose(); }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-orange-300 hover:text-orange-200 hover:bg-orange-950/60 transition-colors text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-orange-400" />
                    <span>Abrir Despertador y Cierre de Jornada ⏰</span>
                  </div>
                </button>
              )}
            </div>
          </div>

          {/* Matching Clients */}
          {filteredClients.length > 0 && (
            <div>
              <span className="px-2 py-1 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                Clientes
              </span>
              <div className="space-y-0.5 mt-1">
                {filteredClients.map((client) => (
                  <button
                    key={client.id}
                    onClick={() => {
                      onNavigate('clientes');
                      onSelectClient(client.id);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors text-left"
                  >
                    <div>
                      <p className="font-semibold text-white">{client.name}</p>
                      <p className="text-[11px] text-slate-400">{client.category} · ${client.value.toLocaleString()}</p>
                    </div>
                    <span className="text-[10px] text-orange-400 capitalize bg-orange-950/60 px-2 py-0.5 rounded border border-orange-800/50">
                      {client.stage}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
