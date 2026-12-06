import React, { useState } from 'react';
import { Bell, LogOut, Menu, Search, User, X } from 'lucide-react';
import type { AdminUser, NavItem } from '../types/admin';
import { hasPermission } from '../types/admin';
import { useI18n } from '../i18n/I18nContext';
import { LanguageSelector } from './LanguageSelector';

interface HeaderProps {
  admin: AdminUser;
  activeTab: NavItem;
  tabs: NavItem[];
  onToggleSidebar: () => void;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  onLogout: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  admin,
  activeTab,
  tabs,
  onToggleSidebar,
  onSelectTab,
  onCloseTab,
  onLogout,
  searchQuery,
  onSearchChange,
}) => {
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="bg-white border-b border-slate-200 shrink-0">
      <div className="h-14 px-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-600 shrink-0"
            title={t('header.toggleSidebar')}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="text-xs text-slate-500 flex items-center gap-1.5 truncate">
            <span>{t(`nav.sec_${activeTab.section}`)}</span>
            <span>/</span>
            <span className="text-slate-800 font-medium">{t(`nav.${activeTab.id}`)}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="relative hidden md:block">
            <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t('header.searchPlaceholder')}
              className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded w-52 focus:outline-none focus:border-[#1890FF]"
            />
          </div>
          <LanguageSelector variant="light" />
          {hasPermission(admin.permissions, 'announcements.read') && (
            <button
              type="button"
              onClick={() => onSelectTab('ann-notifications')}
              className="p-1.5 rounded hover:bg-slate-100 text-slate-600"
              title={t('header.notifications')}
            >
              <Bell className="w-4 h-4" />
            </button>
          )}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded hover:bg-slate-100 text-xs font-medium text-slate-700"
            >
              <User className="w-4 h-4 text-[#1890FF]" />
              <span>{admin.username}</span>
              <span className="px-1.5 py-0.5 rounded bg-blue-50 text-[#1890FF] text-[10px]">
                {admin.roleName}
              </span>
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-1 w-48 bg-white border border-slate-200 rounded shadow-lg py-1 z-30">
                <div className="px-3 py-2 border-b border-slate-100 text-[11px] text-slate-500">
                  {admin.email}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full px-3 py-2 text-left text-xs text-[#FF4D4F] hover:bg-red-50 flex items-center gap-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {t('auth.signOut')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Open-page navigation tabs */}
      <div className="px-4 py-1.5 bg-[#F5F7FA] border-t border-slate-200 flex items-center gap-1.5 overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab.id;
          return (
            <div
              key={tab.id}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs cursor-pointer border whitespace-nowrap ${
                isActive
                  ? 'bg-[#1890FF] text-white border-[#1890FF]'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
              onClick={() => onSelectTab(tab.id)}
            >
              <span>{t(`nav.${tab.id}`)}</span>
              {tabs.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseTab(tab.id);
                  }}
                  className="hover:opacity-75"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </header>
  );
};
