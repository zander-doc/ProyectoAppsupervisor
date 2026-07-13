import React from 'react';
import {
  Target,
  Calendar,
  CloudRain,
  AlertTriangle,
  Package,
  BookOpen,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  HardHat,
} from 'lucide-react';

export type TabKey =
  | 'canvas'
  | 'timeline'
  | 'weather'
  | 'risks'
  | 'materials'
  | 'logs'
  | 'manual';

interface NavItem {
  key: TabKey;
  label: string;
  code: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { key: 'canvas', label: 'Canvas', code: '01', icon: Target },
  { key: 'timeline', label: 'Cronograma', code: '02', icon: Calendar },
  { key: 'weather', label: 'Clima y Cuadrillas', code: '03', icon: CloudRain },
  { key: 'risks', label: 'Riesgos y OyM', code: '04', icon: AlertTriangle },
  { key: 'materials', label: 'Materiales', code: '05', icon: Package },
  { key: 'logs', label: 'Bitácora', code: '06', icon: BookOpen },
  { key: 'manual', label: 'Manual de Uso', code: '07', icon: HelpCircle },
];

interface SidebarProps {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onToggleMobile: () => void;
  logsCount: number;
}

export default function Sidebar({
  activeTab,
  onTabChange,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onToggleMobile,
  logsCount,
}: SidebarProps) {
  const handleSelect = (key: TabKey) => {
    onTabChange(key);
    // Cerrar el menú móvil al seleccionar
    if (mobileOpen) onToggleMobile();
  };

  return (
    <>
      {/* Overlay móvil */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-30 lg:hidden"
          onClick={onToggleMobile}
          aria-hidden="true"
        />
      )}

       <aside
         className={`
           fixed lg:static inset-y-0 left-0 z-40
           bg-gradient-to-b from-black via-slate-950 to-black border-r border-white/10
           flex flex-col
           transition-all duration-300 ease-in-out
           ${collapsed ? 'w-20' : 'w-64'}
           ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
         `}
       >
         {/* Logo / Marca */}
         <div className="h-16 flex items-center gap-3 px-4 border-b border-white/10 shrink-0">
           <div className="w-12 h-12 rounded-xl overflow-hidden border-2 border-orange-500/30 shadow-lg shadow-orange-500/20 bg-white/5">
             <img src="/logo.png" alt="Project Canvas" className="w-full h-full object-cover" />
           </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="text-white font-display font-bold text-sm leading-tight truncate">
                Project Canvas
              </p>
              <p className="text-primary/80 font-mono text-[10px] uppercase tracking-widest truncate">
                v2.0 · Multi-Obra
              </p>
            </div>
          )}
          {/* Botón cerrar en móvil */}
          <button
            onClick={onToggleMobile}
            className="lg:hidden ml-auto text-slate-400 hover:text-white p-1"
            aria-label="Cerrar menú"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navegación */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => handleSelect(item.key)}
                title={collapsed ? item.label : undefined}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl
                  font-mono text-xs font-bold uppercase tracking-wider
                  transition-all duration-300 group relative
                  ${collapsed ? 'justify-center' : ''}
                  ${
                    isActive
                      ? 'bg-orange-500/20 border border-orange-500/40 text-orange-400 shadow-lg shadow-orange-500/20'
                      : 'text-white/60 hover:bg-white/5 hover:text-white border border-transparent hover:border-white/10'
                  }
                `}
              >
                <Icon
                  className={`w-5 h-5 shrink-0 ${isActive ? 'text-orange-400' : 'text-white/50 group-hover:text-white/80'}`}
                />
                {!collapsed && (
                  <span className="flex-1 text-left truncate">{item.label}</span>
                )}
                {!collapsed && item.key === 'logs' && logsCount > 0 && (
                  <span className="bg-orange-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {logsCount}
                  </span>
                )}
                {!collapsed && (
                  <span
                    className={`text-[10px] font-mono ${isActive ? 'text-orange-400/70' : 'text-white/40'}`}
                  >
                    {item.code}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer del sidebar: colapsar (solo desktop) */}
        <div className="p-3 border-t border-dark-800 shrink-0">
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:text-white hover:bg-dark-800 transition-all cursor-pointer font-mono text-xs font-bold uppercase tracking-wider"
            title={collapsed ? 'Expandir' : 'Colapsar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-5 h-5 shrink-0" />
            ) : (
              <>
                <PanelLeftClose className="w-5 h-5 shrink-0" />
                <span>Colapsar</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}