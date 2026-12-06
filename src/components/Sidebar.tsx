import React, { useState } from 'react';
import {
  Activity,
  Bell,
  ChevronDown,
  ChevronRight,
  Coins,
  FileSpreadsheet,
  Headphones,
  Landmark,
  LayoutDashboard,
  Settings,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { hasPermission, SIDEBAR_SECTIONS } from '../types/admin';
import { useI18n } from '../i18n/I18nContext';

interface SidebarProps {
  permissions: string[];
  activePage: string;
  collapsed: boolean;
  onSelect: (id: string, label: string, section: string) => void;
}

const SECTION_ICONS: Record<string, React.ReactNode> = {
  dashboard: <LayoutDashboard className="w-4 h-4 shrink-0" />,
  users: <Users className="w-4 h-4 shrink-0" />,
  products: <Coins className="w-4 h-4 shrink-0" />,
  contracts: <FileSpreadsheet className="w-4 h-4 shrink-0" />,
  smart: <TrendingUp className="w-4 h-4 shrink-0" />,
  risk: <ShieldAlert className="w-4 h-4 shrink-0" />,
  loans: <Landmark className="w-4 h-4 shrink-0" />,
  funds: <Wallet className="w-4 h-4 shrink-0" />,
  announcements: <Bell className="w-4 h-4 shrink-0" />,
  settings: <Settings className="w-4 h-4 shrink-0" />,
  system: <ShieldCheck className="w-4 h-4 shrink-0" />,
  monitoring: <Activity className="w-4 h-4 shrink-0" />,
  support: <Headphones className="w-4 h-4 shrink-0" />,
};

export const Sidebar: React.FC<SidebarProps> = ({
  permissions,
  activePage,
  collapsed,
  onSelect,
}) => {
  const { t } = useI18n();
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    dashboard: true,
    users: true,
    products: true,
    contracts: true,
    smart: true,
    risk: true,
    loans: true,
    funds: true,
    announcements: true,
    settings: false,
    system: false,
    monitoring: false,
    support: true,
  });

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Strictly filter sections and items by the authenticated administrator's permissions
  const authorizedSections = SIDEBAR_SECTIONS.map((sec) => ({
    ...sec,
    items: sec.items.filter((item) => hasPermission(permissions, item.permission)),
  })).filter((sec) => sec.items.length > 0);

  return (
    <aside
      className={`${
        collapsed ? 'w-16' : 'w-64'
      } bg-[#2F4054] text-slate-200 flex flex-col shrink-0 transition-all duration-200 select-none overflow-y-auto`}
    >
      <div className="h-14 px-4 flex items-center gap-2.5 border-b border-slate-700/60 shrink-0">
        <div className="w-8 h-8 rounded bg-[#1890FF] flex items-center justify-center text-white font-bold text-sm shrink-0">
          AX
        </div>
        {!collapsed && (
          <div className="truncate">
            <div className="text-sm font-semibold text-white leading-tight">{t('app.brand')}</div>
            <div className="text-[11px] text-slate-400">{t('app.platform')}</div>
          </div>
        )}
      </div>

      <nav className="flex-1 py-2 space-y-0.5">
        {authorizedSections.map((sec) => {
          const isOpen = openSections[sec.id];
          const secLabel = t(`nav.sec_${sec.id}`);
          return (
            <div key={sec.id}>
              <button
                type="button"
                onClick={() =>
                  sec.items.length === 1
                    ? onSelect(sec.items[0].id, sec.items[0].label, sec.id)
                    : toggleSection(sec.id)
                }
                className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-semibold tracking-wider text-slate-300 hover:bg-[#1E2B3B] hover:text-white transition-colors text-left"
                title={secLabel}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  {SECTION_ICONS[sec.id]}
                  {!collapsed && <span className="truncate">{secLabel}</span>}
                </span>
                {!collapsed && sec.items.length > 1 && (
                  <span className="shrink-0 ml-1">
                    {isOpen ? (
                      <ChevronDown className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5" />
                    )}
                  </span>
                )}
              </button>
              {!collapsed && (isOpen || sec.items.some((i) => i.id === activePage)) && (
                <div className="bg-[#1E2B3B] py-1">
                  {sec.items.map((item) => {
                    const active = activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelect(item.id, item.label, sec.id)}
                        className={`w-full text-left pl-10 pr-4 py-2 text-xs leading-snug transition-colors ${
                          active
                            ? 'bg-[#1890FF] text-white font-medium'
                            : 'text-slate-300 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        {t(`nav.${item.id}`)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
};
