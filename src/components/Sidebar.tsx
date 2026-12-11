import React from 'react';
import { 
  Flame, 
  LayoutDashboard, 
  Users, 
  CheckSquare, 
  DollarSign, 
  Settings, 
  HelpCircle, 
  ChevronDown,
  X
} from 'lucide-react';
import { TabType } from '../types';

interface SidebarProps {
  currentTab: TabType;
  onSelectTab: (tab: TabType) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenSettings: () => void;
  businessName: string;
  userName?: string;
  focusMode?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
  onOpenSettings,
  businessName,
  userName = 'VTS',
  focusMode = false,
}) => {
  const navItems = [
    { id: 'panel' as TabType, label: 'Panel', icon: LayoutDashboard },
    { id: 'clientes' as TabType, label: 'Clientes', icon: Users },
    { id: 'tareas' as TabType, label: 'Tareas', icon: CheckSquare },
    { id: 'finanzas' as TabType, label: 'Finanzas', icon: DollarSign },
  ];

  const firstLetter = userName ? userName.charAt(0).toUpperCase() : 'M';

  if (focusMode && !mobileOpen) {
    return null;
  }

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-black/70 backdrop-blur-xs z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside className={`
        fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#0f141f] border-r border-slate-800/80 flex flex-col justify-between transition-transform duration-200 ease-in-out
        ${focusMode ? (mobileOpen ? 'translate-x-0' : '-translate-x-full') : (mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0')}
      `}>
        {/* Top Brand & Workspace */}
        <div>
          <div className="p-4 flex items-center justify-between border-b border-slate-800/60">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-white shadow-md shadow-orange-500/20">
                <Flame className="w-5 h-5 fill-white/20" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                  Forja
                </span>
              </div>
            </div>

            <button 
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              aria-label="Cerrar menú"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Business Selector Pill with dynamic name */}
          <div className="px-3 pt-3">
            <button 
              onClick={onOpenSettings}
              className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-300 bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 rounded-lg transition-colors group cursor-pointer"
              title="Click para cambiar nombre o moneda de la empresa"
            >
              <div className="flex items-center gap-2 truncate">
                <span className="w-2 h-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20"></span>
                <span className="font-semibold text-slate-100 truncate">
                  {businessName || 'VTS'}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300 transition-colors shrink-0" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobile();
                  }}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left cursor-pointer
                    ${isActive 
                      ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30 font-semibold' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'}
                  `}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-orange-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-orange-400"></span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Options & Profile */}
        <div className="p-3 border-t border-slate-800/60 space-y-1">
          <button 
            onClick={onOpenSettings}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4 text-slate-500" />
            <span>Configuración</span>
          </button>
          
          <button 
            onClick={onOpenSettings}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-slate-500" />
            <span>Ayuda & Moneda</span>
          </button>

          {/* User profile card */}
          <div className="pt-2">
            <div 
              onClick={onOpenSettings}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800/80 cursor-pointer hover:border-slate-700 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center font-bold text-xs text-white">
                {firstLetter}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-200 truncate">{userName}</p>
                <p className="text-[11px] text-slate-400 truncate">{businessName || 'VTS'}</p>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
