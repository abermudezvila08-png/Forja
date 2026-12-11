import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  MoreVertical, 
  Phone, 
  Mail, 
  Globe, 
  MapPin, 
  Calendar, 
  X, 
  Clock, 
  ArrowRight, 
  DollarSign, 
  FileText, 
  CheckCircle,
  Briefcase,
  ChevronRight,
  Sparkles,
  Users,
  Download,
  Upload
} from 'lucide-react';
import { Client, ClientStage } from '../types';
import { CurrencyCode, formatMoney } from '../utils/format';
import { exportClientsToCSV } from '../utils/dataTransfer';

interface ClientsViewProps {
  clients: Client[];
  currency: CurrencyCode;
  selectedClientId: string | null;
  onSelectClient: (id: string | null) => void;
  onMoveStage: (clientId: string, newStage: ClientStage) => void;
  onOpenNewClientModal: (stage?: ClientStage) => void;
  onScheduleFollowup: (client: Client) => void;
  onOpenDataHubModal?: () => void;
}

export const ClientsView: React.FC<ClientsViewProps> = ({
  clients,
  currency,
  selectedClientId,
  onSelectClient,
  onMoveStage,
  onOpenNewClientModal,
  onScheduleFollowup,
  onOpenDataHubModal,
}) => {
  const [filterType, setFilterType] = useState<'todos' | 'prospectos' | 'activos'>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDrawerTab, setActiveDrawerTab] = useState<'resumen' | 'tareas' | 'archivos' | 'notas'>('resumen');
  const [clientNotes, setClientNotes] = useState<Record<string, string[]>>({});
  const [newNoteText, setNewNoteText] = useState('');

  const stages: { id: ClientStage; label: string; tag: string }[] = [
    { id: 'prospecto', label: 'Prospecto', tag: 'en potencial' },
    { id: 'propuesta', label: 'Propuesta', tag: 'en propuesta' },
    { id: 'negociacion', label: 'Negociación', tag: 'en negociación' },
    { id: 'cerrado', label: 'Cerrado', tag: 'cerrados' },
  ];

  // Filter clients
  const filteredClients = clients.filter(client => {
    const matchesSearch = client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          client.category.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (filterType === 'prospectos') {
      return client.stage === 'prospecto' || client.stage === 'propuesta';
    }
    if (filterType === 'activos') {
      return client.stage === 'negociacion' || client.stage === 'cerrado';
    }
    return true;
  });

  const selectedClient = clients.find(c => c.id === selectedClientId) || null;

  const handleAddNote = (clientId: string) => {
    if (!newNoteText.trim()) return;
    setClientNotes(prev => ({
      ...prev,
      [clientId]: [newNoteText.trim(), ...(prev[clientId] || [])]
    }));
    setNewNoteText('');
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Sub-header / Filter bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Filter chips (Todos, Prospectos, Activos) */}
        <div className="flex items-center gap-1.5 p-1 bg-[#131926] border border-slate-800 rounded-xl">
          <button
            onClick={() => setFilterType('todos')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              filterType === 'todos'
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Todos ({clients.length})
          </button>
          <button
            onClick={() => setFilterType('prospectos')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              filterType === 'prospectos'
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Prospectos
          </button>
          <button
            onClick={() => setFilterType('activos')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              filterType === 'activos'
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Activos
          </button>
        </div>

        {/* Search & Action CTAs */}
        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <div className="relative flex-1 md:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar cliente..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#131926] border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-orange-500/60"
            />
          </div>

          {/* Export CSV button */}
          {clients.length > 0 && (
            <button
              onClick={() => exportClientsToCSV(clients, currency)}
              className="px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Exportar clientes a CSV"
            >
              <Download className="w-3.5 h-3.5 text-orange-400" />
              <span className="hidden sm:inline">CSV</span>
            </button>
          )}

          {/* Import / WhatsApp button */}
          {onOpenDataHubModal && (
            <button
              onClick={onOpenDataHubModal}
              className="px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Importar desde CSV o WhatsApp"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Importar</span>
            </button>
          )}

          <button
            onClick={() => onOpenNewClientModal()}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 rounded-lg shadow-sm shadow-orange-500/20 transition-all cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nuevo cliente</span>
          </button>
        </div>
      </div>

      {/* Main Kanban Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {stages.map((stage) => {
          const stageClients = filteredClients.filter((c) => c.stage === stage.id);
          const totalValue = stageClients.reduce((sum, c) => sum + c.value, 0);

          return (
            <div
              key={stage.id}
              className="bg-[#0f141f] border border-slate-800/80 rounded-2xl p-3 flex flex-col min-h-[500px]"
            >
              {/* Column Header */}
              <div className="p-2 pb-3 mb-2 border-b border-slate-800/60">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${
                      stage.id === 'prospecto' ? 'bg-sky-400' :
                      stage.id === 'propuesta' ? 'bg-purple-400' :
                      stage.id === 'negociacion' ? 'bg-amber-400' : 'bg-emerald-400'
                    }`} />
                    <h3 className="text-sm font-bold text-white capitalize">
                      {stage.label}
                    </h3>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-400 bg-slate-900 px-2 py-0.5 rounded-full border border-slate-800">
                    {stageClients.length}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1 font-mono">
                  {formatMoney(totalValue, currency)} {stage.tag}
                </p>
              </div>

              {/* Client Cards List */}
              <div className="space-y-2.5 flex-1 overflow-y-auto">
                {stageClients.length === 0 ? (
                  <div className="py-8 text-center text-slate-600 text-xs">
                    Sin clientes en esta fase
                  </div>
                ) : (
                  stageClients.map((client) => {
                    const isSelected = selectedClientId === client.id;
                    const firstLetter = client.name ? client.name.charAt(0).toUpperCase() : 'C';

                    return (
                      <div
                        key={client.id}
                        onClick={() => onSelectClient(client.id)}
                        className={`
                          p-3.5 rounded-xl border transition-all cursor-pointer text-left group relative
                          ${isSelected
                            ? 'bg-slate-800/90 border-orange-500 shadow-md shadow-orange-500/10'
                            : 'bg-[#131926] border-slate-800/90 hover:border-slate-700 hover:bg-[#161d2d]'}
                        `}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className={`
                              w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0
                              ${stage.id === 'prospecto' ? 'bg-sky-950 text-sky-400 border border-sky-800/60' :
                                stage.id === 'propuesta' ? 'bg-purple-950 text-purple-400 border border-purple-800/60' :
                                stage.id === 'negociacion' ? 'bg-amber-950 text-amber-400 border border-amber-800/60' :
                                'bg-emerald-950 text-emerald-400 border border-emerald-800/60'}
                            `}>
                              {firstLetter}
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-slate-100 group-hover:text-white truncate">
                                {client.name}
                              </h4>
                              <p className="text-[11px] text-slate-400 truncate">
                                {client.category}
                              </p>
                            </div>
                          </div>

                          {/* Stage quick advance */}
                          <div 
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {stage.id !== 'cerrado' && (
                              <button
                                onClick={() => {
                                  const nextIndex = stages.findIndex(s => s.id === stage.id) + 1;
                                  if (nextIndex < stages.length) {
                                    onMoveStage(client.id, stages[nextIndex].id);
                                  }
                                }}
                                title="Avanzar de etapa"
                                className="p-1 text-slate-400 hover:text-orange-400 hover:bg-slate-800 rounded cursor-pointer"
                              >
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Card Bottom: Value & Stage Badge */}
                        <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-slate-200 tabular-nums">
                            {formatMoney(client.value, currency)}
                          </span>
                          <span className={`text-[10px] font-medium px-2 py-0.5 rounded capitalize ${
                            stage.id === 'prospecto' ? 'bg-sky-950/60 text-sky-400 border border-sky-800/50' :
                            stage.id === 'propuesta' ? 'bg-purple-950/60 text-purple-400 border border-purple-800/50' :
                            stage.id === 'negociacion' ? 'bg-amber-950/60 text-amber-400 border border-amber-800/50' :
                            'bg-emerald-950/60 text-emerald-400 border border-emerald-800/50'
                          }`}>
                            {client.stage}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}

                {/* Quick Add Client in Column */}
                <button
                  onClick={() => onOpenNewClientModal(stage.id)}
                  className="w-full py-2.5 text-xs text-slate-400 hover:text-slate-200 border border-dashed border-slate-800 hover:border-slate-700 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Agregar cliente</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Slide-over Client Detail Panel */}
      {selectedClient && (
        <div className="fixed inset-y-0 right-0 w-full sm:w-96 md:w-[420px] bg-[#0f141f] border-l border-slate-800 z-50 shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
          {/* Drawer Header */}
          <div className="p-5 border-b border-slate-800 flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-950/80 border border-purple-800/80 text-purple-300 font-bold text-lg flex items-center justify-center">
                {selectedClient.name.charAt(0)}
              </div>
              <div>
                <h3 className="text-base font-bold text-white">
                  {selectedClient.name}
                </h3>
                <p className="text-xs text-slate-400">
                  {selectedClient.category}
                </p>
              </div>
            </div>

            <button
              onClick={() => onSelectClient(null)}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Cerrar panel"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Navigation Tabs */}
          <div className="flex items-center border-b border-slate-800 px-5 text-xs font-semibold">
            {(['resumen', 'tareas', 'archivos', 'notas'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveDrawerTab(tab)}
                className={`py-3 px-3 capitalize border-b-2 transition-colors cursor-pointer ${
                  activeDrawerTab === tab
                    ? 'border-orange-500 text-orange-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {activeDrawerTab === 'resumen' && (
              <>
                {/* Contact details */}
                <div className="space-y-2.5 p-3.5 rounded-xl bg-[#131926] border border-slate-800">
                  <div className="flex items-center gap-2 text-xs text-slate-200">
                    <span className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-400">
                      {selectedClient.contactName ? selectedClient.contactName.charAt(0) : 'C'}
                    </span>
                    <div>
                      <p className="font-semibold">{selectedClient.contactName || 'Contacto principal'}</p>
                      <p className="text-[11px] text-slate-400">{selectedClient.contactRole || 'Titular'}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 space-y-2 text-xs text-slate-300">
                    {selectedClient.email && (
                      <div className="flex items-center gap-2.5">
                        <Mail className="w-3.5 h-3.5 text-slate-500" />
                        <a href={`mailto:${selectedClient.email}`} className="text-orange-400/90 hover:underline">
                          {selectedClient.email}
                        </a>
                      </div>
                    )}
                    {selectedClient.phone && (
                      <div className="flex items-center gap-2.5">
                        <Phone className="w-3.5 h-3.5 text-slate-500" />
                        <span>{selectedClient.phone}</span>
                      </div>
                    )}
                    {selectedClient.website && (
                      <div className="flex items-center gap-2.5">
                        <Globe className="w-3.5 h-3.5 text-slate-500" />
                        <span>{selectedClient.website}</span>
                      </div>
                    )}
                    {selectedClient.location && (
                      <div className="flex items-center gap-2.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-500" />
                        <span>{selectedClient.location}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Estimated Value & Stage with dynamic currency */}
                <div className="p-3.5 rounded-xl bg-[#131926] border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-400">Valor estimado</span>
                    <p className="text-lg font-bold font-mono text-white tabular-nums">
                      {formatMoney(selectedClient.value, currency)}
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-purple-950/80 text-purple-300 border border-purple-800/60 capitalize">
                    {selectedClient.stage}
                  </span>
                </div>

                {/* Stage switcher */}
                <div className="p-3.5 rounded-xl bg-[#131926] border border-slate-800">
                  <span className="text-xs font-semibold text-slate-300 block mb-2">
                    Cambiar fase en embudo
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {stages.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => onMoveStage(selectedClient.id, s.id)}
                        className={`px-2.5 py-1.5 text-xs rounded-lg font-medium transition-colors cursor-pointer ${
                          selectedClient.stage === s.id
                            ? 'bg-orange-500 text-white font-bold'
                            : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* CTA: Agendar seguimiento */}
                <button
                  onClick={() => onScheduleFollowup(selectedClient)}
                  className="w-full py-2.5 px-4 text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 rounded-xl shadow-md shadow-orange-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Agendar seguimiento</span>
                </button>
              </>
            )}

            {activeDrawerTab === 'notas' && (
              <div className="space-y-3 text-xs">
                <div className="space-y-2">
                  <textarea
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Escribir una nota rápida sobre el cliente..."
                    rows={3}
                    className="w-full bg-[#131926] border border-slate-800 rounded-lg p-2.5 text-white placeholder-slate-500 focus:outline-hidden focus:border-orange-500/60"
                  />
                  <button
                    onClick={() => handleAddNote(selectedClient.id)}
                    className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Guardar nota
                  </button>
                </div>

                <div className="space-y-2 pt-2">
                  {(clientNotes[selectedClient.id] || []).map((note, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
                      {note}
                    </div>
                  ))}
                  {selectedClient.notes && (
                    <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/60 text-slate-400">
                      Nota inicial: {selectedClient.notes}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeDrawerTab === 'tareas' && (
              <div className="text-xs text-slate-400 p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                Tareas vinculadas a {selectedClient.name} disponibles en el gestor de tareas.
              </div>
            )}

            {activeDrawerTab === 'archivos' && (
              <div className="text-xs text-slate-400 p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                No hay archivos adjuntos aún para este cliente.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
