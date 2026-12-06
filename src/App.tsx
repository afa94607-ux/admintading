import React, { useEffect, useState } from 'react';
import { ShieldOff } from 'lucide-react';
import { adminApi, getAdminToken, setAdminToken } from './services/adminApi';
import { type AdminUser, canAccessPage, type NavItem } from './types/admin';
import { useI18n } from './i18n/I18nContext';
import { LoginPage } from './components/LoginPage';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardPage } from './pages/DashboardPage';
import { UsersPage } from './pages/UsersPage';
import { ProductsContractsPages } from './pages/ProductsContractsPages';
import { OperationsPages } from './pages/OperationsPages';
import { PlatformAdminPages } from './pages/PlatformAdminPages';

const DEFAULT_TAB: NavItem = { id: 'dashboard', label: 'Overview', section: 'dashboard' };

export function App() {
  const { t } = useI18n();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [initialized, setInitialized] = useState<boolean | null>(null);
  const [dbError, setDbError] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [tabs, setTabs] = useState<NavItem[]>([DEFAULT_TAB]);
  const [activeId, setActiveId] = useState('dashboard');

  const resetSessionWorkspace = () => {
    setTabs([DEFAULT_TAB]);
    setActiveId('dashboard');
    setSearchQuery('');
    try {
      window.history.replaceState(null, '', '/');
    } catch {
      // Ignore history error
    }
  };

  const checkStatus = async () => {
    setChecking(true);
    setDbError(null);
    try {
      const status = await adminApi<{ initialized: boolean }>('/api/admin/auth/setup-status', {
        auth: false,
      });
      setInitialized(status.initialized);
      const token = getAdminToken();
      if (token && status.initialized) {
        const me = await adminApi<{ administrator: AdminUser }>('/api/admin/auth/me');
        setAdmin(me.administrator);
      }
    } catch (err: any) {
      setDbError(err.message || 'Shared backend / database is not connected yet.');
      setInitialized(true);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkStatus();
  }, []);

  // Support direct hash/path route check & guard
  useEffect(() => {
    if (!admin) return;
    const pathPage = window.location.pathname.replace(/^\/+/, '');
    if (pathPage && pathPage !== 'dashboard') {
      setActiveId(pathPage);
    }
  }, [admin]);

  const handleAuthenticated = (u: AdminUser) => {
    resetSessionWorkspace();
    setAdmin(u);
  };

  const handleSelectNav = (id: string, label: string, section: string) => {
    if (!admin || !canAccessPage(admin.permissions, id)) return;
    setActiveId(id);
    setTabs((prev) => (prev.some((tab) => tab.id === id) ? prev : [...prev, { id, label, section }]));
  };

  const handleCloseTab = (id: string) => {
    setTabs((prev) => {
      const next = prev.filter((tab) => tab.id !== id);
      if (activeId === id && next.length > 0) {
        setActiveId(next[next.length - 1].id);
      }
      return next;
    });
  };

  const handleLogout = async () => {
    try {
      await adminApi('/api/admin/auth/logout', { method: 'POST' });
    } catch {
      // Ignore logout network error
    }
    setAdminToken(null);
    setAdmin(null);
    resetSessionWorkspace();
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#2F4054] flex items-center justify-center text-white text-sm">
        {t('app.connecting')}
      </div>
    );
  }

  if (!admin) {
    return (
      <LoginPage
        initialized={initialized}
        dbError={dbError}
        onAuthenticated={handleAuthenticated}
        onSetupComplete={() => checkStatus()}
      />
    );
  }

  // Filter open tabs strictly to permitted pages
  const permittedTabs = tabs.filter((tab) => canAccessPage(admin.permissions, tab.id));
  const safeTabs = permittedTabs.length > 0 ? permittedTabs : [DEFAULT_TAB];
  const activeTab = safeTabs.find((tab) => tab.id === activeId) || DEFAULT_TAB;
  const isAuthorizedForActive = canAccessPage(admin.permissions, activeId);

  const renderContent = () => {
    if (!isAuthorizedForActive) {
      return (
        <div className="bg-white rounded border border-red-200 p-8 max-w-lg mx-auto mt-10 text-center space-y-3">
          <ShieldOff className="w-10 h-10 text-[#FF4D4F] mx-auto" />
          <h2 className="text-base font-semibold text-slate-800">{t('rbac.accessDeniedTitle')}</h2>
          <p className="text-xs text-slate-500">{t('rbac.accessDeniedBody')}</p>
          <button
            type="button"
            onClick={() => setActiveId('dashboard')}
            className="px-4 py-2 bg-[#1890FF] text-white rounded text-xs font-medium"
          >
            {t('rbac.returnDashboard')}
          </button>
        </div>
      );
    }

    if (activeId === 'dashboard') return <DashboardPage admin={admin} />;
    if (activeId.startsWith('users-')) {
      return <UsersPage subPage={activeId} globalSearch={searchQuery} permissions={admin.permissions} />;
    }
    if (activeId.startsWith('products-') || activeId.startsWith('contracts-')) {
      return <ProductsContractsPages subPage={activeId} permissions={admin.permissions} />;
    }
    if (
      activeId.startsWith('smart-') ||
      activeId.startsWith('risk-') ||
      activeId.startsWith('loans-') ||
      activeId.startsWith('funds-')
    ) {
      return <OperationsPages subPage={activeId} permissions={admin.permissions} />;
    }
    return <PlatformAdminPages subPage={activeId} permissions={admin.permissions} />;
  };

  return (
    <div key={admin.id} className="min-h-screen flex bg-[#F5F7FA]">
      <Sidebar
        permissions={admin.permissions}
        activePage={activeId}
        collapsed={collapsed}
        onSelect={handleSelectNav}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          admin={admin}
          activeTab={activeTab}
          tabs={safeTabs}
          onToggleSidebar={() => setCollapsed(!collapsed)}
          onSelectTab={setActiveId}
          onCloseTab={handleCloseTab}
          onLogout={handleLogout}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <main className="flex-1 p-4 overflow-y-auto">{renderContent()}</main>
      </div>
    </div>
  );
}

export default App;
