import React, { useEffect, useState } from 'react';
import { adminApi, getAdminToken, setAdminToken } from './services/adminApi';
import type { AdminUser, NavItem } from './types/admin';
import { useI18n } from './i18n/I18nContext';
import { LoginPage } from './components/LoginPage';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardPage } from './pages/DashboardPage';
import { UsersPage } from './pages/UsersPage';
import { ProductsContractsPages } from './pages/ProductsContractsPages';
import { OperationsPages } from './pages/OperationsPages';
import { PlatformAdminPages } from './pages/PlatformAdminPages';

export function App() {
  const { t } = useI18n();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [initialized, setInitialized] = useState<boolean | null>(null);
  const [dbError, setDbError] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [tabs, setTabs] = useState<NavItem[]>([
    { id: 'dashboard', label: 'Platform Overview', section: 'dashboard' },
  ]);
  const [activeId, setActiveId] = useState('dashboard');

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

  const handleSelectNav = (id: string, label: string, section: string) => {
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
        onAuthenticated={(u) => setAdmin(u)}
        onSetupComplete={() => checkStatus()}
      />
    );
  }

  const activeTab = tabs.find((tab) => tab.id === activeId) || tabs[0];

  const renderContent = () => {
    if (activeId === 'dashboard') return <DashboardPage />;
    if (activeId.startsWith('users-')) return <UsersPage subPage={activeId} globalSearch={searchQuery} />;
    if (activeId.startsWith('products-') || activeId.startsWith('contracts-')) {
      return <ProductsContractsPages subPage={activeId} />;
    }
    if (
      activeId.startsWith('smart-') ||
      activeId.startsWith('risk-') ||
      activeId.startsWith('loans-') ||
      activeId.startsWith('funds-')
    ) {
      return <OperationsPages subPage={activeId} />;
    }
    return <PlatformAdminPages subPage={activeId} />;
  };

  return (
    <div className="min-h-screen flex bg-[#F5F7FA]">
      <Sidebar activePage={activeId} collapsed={collapsed} onSelect={handleSelectNav} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          admin={admin}
          activeTab={activeTab}
          tabs={tabs}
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
