import React, { useEffect, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { adminApi } from '../services/adminApi';
import { useI18n } from '../i18n/I18nContext';
import { hasPermission } from '../types/admin';

export const PlatformAdminPages: React.FC<{ subPage: string; permissions: string[] }> = ({
  subPage,
  permissions,
}) => {
  const canWriteAnn = hasPermission(permissions, 'announcements.write');
  const { t, formatDateTime } = useI18n();
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [settings, setSettings] = useState<any[]>([]);
  const [admins, setAdmins] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [monitoring, setMonitoring] = useState<any>(null);
  const [support, setSupport] = useState<any>({ tickets: [], faqs: [] });
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [newAdmin, setNewAdmin] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    roleCode: 'read_only_auditor',
    status: 'active' as 'active' | 'disabled',
  });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setError('');
    try {
      if (subPage.startsWith('ann-')) {
        const res = await adminApi<{ announcements: any[] }>('/api/admin/announcements');
        setAnnouncements(res.announcements || []);
      } else if (subPage.startsWith('set-')) {
        const res = await adminApi<{ settings: any[] }>('/api/admin/settings');
        setSettings(res.settings || []);
      } else if (subPage.startsWith('sys-')) {
        const calls: Promise<any>[] = [];
        if (hasPermission(permissions, 'audit.read')) {
          calls.push(adminApi<{ auditLogs: any[] }>('/api/admin/audit-logs').then((r) => setAuditLogs(r.auditLogs || [])));
        }
        if (hasPermission(permissions, '*')) {
          calls.push(adminApi<{ roles: any[] }>('/api/admin/roles').then((r) => setRoles(r.roles || [])));
          if (subPage === 'sys-admins') {
            calls.push(adminApi<{ administrators: any[] }>('/api/admin/administrators').then((r) => setAdmins(r.administrators || [])));
          }
        }
        await Promise.all(calls);
      } else if (subPage.startsWith('mon-')) {
        const res = await adminApi('/api/admin/monitoring');
        setMonitoring(res);
      } else if (subPage.startsWith('sup-')) {
        const res = await adminApi('/api/admin/support');
        setSupport(res);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, [subPage]);

  const publishAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    try {
      await adminApi('/api/admin/announcements', {
        method: 'POST',
        body: {
          title,
          content,
          category: subPage === 'ann-banners' ? 'banner' : 'notice',
          status: 'published',
        },
      });
      setTitle('');
      setContent('');
      setMsg(t('platform.annPublished'));
      await load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const createAdministrator = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setError('');
    if (newAdmin.password !== newAdmin.confirmPassword) {
      setError(t('auth.passwordMismatch'));
      return;
    }
    try {
      await adminApi('/api/admin/administrators', { method: 'POST', body: newAdmin });
      setNewAdmin({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        roleCode: 'read_only_auditor',
        status: 'active',
      });
      setMsg(t('platform.adminCreated'));
      await load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const updateAdministrator = async (
    id: number,
    payload: { roleCode?: string; status?: 'active' | 'disabled'; newPassword?: string }
  ) => {
    setMsg('');
    setError('');
    try {
      await adminApi(`/api/admin/administrators/${id}`, { method: 'PATCH', body: payload });
      setMsg(t('platform.adminUpdated'));
      await load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (subPage.startsWith('ann-')) {
    return (
      <div className="space-y-4">
        {canWriteAnn && (
          <div className="bg-white p-4 rounded border border-slate-200">
            <h2 className="text-base font-semibold text-slate-800 mb-3">
              {t('platform.publishTitle')}
            </h2>
            {msg && (
              <div className="mb-3 p-2.5 bg-emerald-50 text-[#13C66B] text-xs rounded">{msg}</div>
            )}
            <form onSubmit={publishAnnouncement} className="space-y-2.5 text-xs">
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t('platform.annTitlePlaceholder')}
                className="w-full px-3 py-2 border border-slate-300 rounded"
              />
              <textarea
                required
                rows={3}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={t('platform.annContentPlaceholder')}
                className="w-full px-3 py-2 border border-slate-300 rounded"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#1890FF] text-white rounded font-medium inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> {t('platform.publish')}
              </button>
            </form>
          </div>
        )}
        <div className="bg-white rounded border border-slate-200 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F5F7FA] text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-2.5">{t('platform.title')}</th>
                <th className="p-2.5">{t('products.category')}</th>
                <th className="p-2.5">{t('common.status')}</th>
                <th className="p-2.5">{t('common.created')}</th>
              </tr>
            </thead>
            <tbody>
              {announcements.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-slate-400">
                    {t('platform.emptyAnn')}
                  </td>
                </tr>
              ) : (
                announcements.map((a) => (
                  <tr key={a.id} className="border-b border-slate-100">
                    <td className="p-2.5 font-medium">{a.title}</td>
                    <td className="p-2.5 uppercase">{a.category}</td>
                    <td className="p-2.5 text-[#13C66B]">{a.status}</td>
                    <td className="p-2.5 text-slate-500">{formatDateTime(a.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (subPage.startsWith('set-')) {
    return (
      <div className="bg-white rounded border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-800">{t('platform.settingsTitle')}</h2>
            <p className="text-xs text-slate-500">{t('platform.settingsSubtitle')}</p>
          </div>
          <button
            type="button"
            onClick={load}
            className="px-3 py-1.5 bg-[#1890FF] text-white rounded text-xs shrink-0"
          >
            {t('common.refresh')}
          </button>
        </div>
        <table className="w-full text-xs text-left">
          <thead className="bg-[#F5F7FA] text-slate-600 border-b border-slate-200">
            <tr>
              <th className="p-2.5">{t('products.category')}</th>
              <th className="p-2.5">{t('platform.settingKey')}</th>
              <th className="p-2.5">{t('platform.value')}</th>
              <th className="p-2.5">{t('common.updated')}</th>
            </tr>
          </thead>
          <tbody>
            {settings.map((s) => (
              <tr key={s.id} className="border-b border-slate-100">
                <td className="p-2.5 uppercase font-medium">{s.category}</td>
                <td className="p-2.5 font-mono">{s.settingKey}</td>
                <td className="p-2.5 font-mono">{String(s.value)}</td>
                <td className="p-2.5 text-slate-500">{formatDateTime(s.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (subPage === 'sys-admins') {
    return (
      <div className="space-y-4">
        <div className="bg-white p-4 rounded border border-slate-200">
          <h2 className="text-base font-semibold text-slate-800 mb-3">
            {t('platform.createAdminTitle')}
          </h2>
          {msg && (
            <div className="mb-3 p-2 bg-emerald-50 text-[#13C66B] text-xs rounded">{msg}</div>
          )}
          {error && (
            <div className="mb-3 p-2 bg-red-50 text-[#FF4D4F] text-xs rounded">{error}</div>
          )}
          <form
            onSubmit={createAdministrator}
            className="grid grid-cols-1 md:grid-cols-6 gap-2 text-xs"
          >
            <input
              required
              value={newAdmin.username}
              onChange={(e) => setNewAdmin({ ...newAdmin, username: e.target.value })}
              placeholder={t('auth.username')}
              className="px-2.5 py-2 border border-slate-300 rounded"
            />
            <input
              type="email"
              value={newAdmin.email}
              onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
              placeholder={t('platform.emailOptional')}
              className="px-2.5 py-2 border border-slate-300 rounded"
            />
            <input
              required
              type="password"
              minLength={10}
              value={newAdmin.password}
              onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
              placeholder={t('auth.passwordMin')}
              className="px-2.5 py-2 border border-slate-300 rounded"
            />
            <input
              required
              type="password"
              minLength={10}
              value={newAdmin.confirmPassword}
              onChange={(e) => setNewAdmin({ ...newAdmin, confirmPassword: e.target.value })}
              placeholder={t('auth.confirmPassword')}
              className="px-2.5 py-2 border border-slate-300 rounded"
            />
            <div className="flex gap-1.5">
              <select
                value={newAdmin.roleCode}
                onChange={(e) => setNewAdmin({ ...newAdmin, roleCode: e.target.value })}
                className="flex-1 px-2 py-2 border border-slate-300 rounded bg-white"
              >
                {roles.map((r) => (
                  <option key={r.roleCode} value={r.roleCode}>
                    {r.name}
                  </option>
                ))}
              </select>
              <select
                value={newAdmin.status}
                onChange={(e) =>
                  setNewAdmin({ ...newAdmin, status: e.target.value as 'active' | 'disabled' })
                }
                className="px-2 py-2 border border-slate-300 rounded bg-white"
              >
                <option value="active">{t('common.active')}</option>
                <option value="disabled">{t('common.disabled')}</option>
              </select>
            </div>
            <button type="submit" className="px-3 py-2 bg-[#1890FF] text-white rounded font-medium">
              {t('platform.createAdminBtn')}
            </button>
          </form>
        </div>
        <div className="bg-white rounded border border-slate-200 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F5F7FA] text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-2.5">{t('auth.username')}</th>
                <th className="p-2.5">{t('auth.email')}</th>
                <th className="p-2.5">{t('platform.role')}</th>
                <th className="p-2.5">{t('common.status')}</th>
                <th className="p-2.5">{t('users.twoFa')}</th>
                <th className="p-2.5">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((a) => (
                <tr key={a.id} className="border-b border-slate-100">
                  <td className="p-2.5 font-medium">
                    <span>{a.username}</span>
                    {a.isOwner && (
                      <span className="ml-2 px-1.5 py-0.5 rounded bg-blue-50 text-[#1890FF] text-[10px] font-semibold">
                        {t('platform.protectedOwner')}
                      </span>
                    )}
                  </td>
                  <td className="p-2.5">{a.email || '—'}</td>
                  <td className="p-2.5">
                    {a.isOwner ? (
                      <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs font-medium">
                        {roles.find((r) => r.roleCode === a.roleCode)?.name || a.roleCode}
                      </span>
                    ) : (
                      <select
                        value={a.roleCode}
                        onChange={(e) => updateAdministrator(a.id, { roleCode: e.target.value })}
                        className="px-2 py-1 border border-slate-300 rounded bg-white text-xs"
                      >
                        {roles.map((r) => (
                          <option key={r.roleCode} value={r.roleCode}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td className="p-2.5">
                    <span
                      className={
                        a.status === 'active' ? 'text-[#13C66B] font-medium' : 'text-[#FF4D4F] font-medium'
                      }
                    >
                      {a.status === 'active' ? t('common.active') : t('common.disabled')}
                    </span>
                  </td>
                  <td className="p-2.5">
                    {a.twoFactorEnabled ? t('common.enabled') : t('common.off')}
                  </td>
                  <td className="p-2.5 flex items-center gap-1.5">
                    {!a.isOwner && (
                      <button
                        type="button"
                        onClick={() =>
                          updateAdministrator(a.id, {
                            status: a.status === 'active' ? 'disabled' : 'active',
                          })
                        }
                        className="px-2 py-1 border border-slate-300 rounded hover:bg-slate-50"
                      >
                        {a.status === 'active'
                          ? t('platform.disableAdmin')
                          : t('platform.enableAdmin')}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const pw = window.prompt(t('platform.newPasswordPrompt'));
                        if (pw && pw.length >= 10) {
                          updateAdministrator(a.id, { newPassword: pw });
                        }
                      }}
                      className="px-2 py-1 border border-slate-300 rounded hover:bg-slate-50"
                    >
                      {t('platform.resetPasswordBtn')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (subPage === 'sys-roles' || subPage === 'sys-permissions') {
    return (
      <div className="bg-white rounded border border-slate-200 p-4 space-y-3">
        <h2 className="text-base font-semibold text-slate-800">{t('platform.rolesTitle')}</h2>
        <table className="w-full text-xs text-left">
          <thead className="bg-[#F5F7FA] text-slate-600 border-b border-slate-200">
            <tr>
              <th className="p-2.5">{t('platform.roleCode')}</th>
              <th className="p-2.5">{t('operations.productName')}</th>
              <th className="p-2.5">{t('platform.permissions')}</th>
            </tr>
          </thead>
          <tbody>
            {roles.map((r) => (
              <tr key={r.id} className="border-b border-slate-100">
                <td className="p-2.5 font-mono">{r.roleCode}</td>
                <td className="p-2.5 font-medium">{r.name}</td>
                <td className="p-2.5 font-mono text-[11px]">{(r.permissions || []).join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (subPage === 'sys-logs') {
    return (
      <div className="bg-white rounded border border-slate-200 p-4 space-y-3">
        <h2 className="text-base font-semibold text-slate-800">{t('platform.auditTitle')}</h2>
        <table className="w-full text-xs text-left">
          <thead className="bg-[#F5F7FA] text-slate-600 border-b border-slate-200">
            <tr>
              <th className="p-2.5">{t('platform.adminId')}</th>
              <th className="p-2.5">{t('operations.action')}</th>
              <th className="p-2.5">{t('platform.resource')}</th>
              <th className="p-2.5">{t('common.reason')}</th>
              <th className="p-2.5">{t('common.timestamp')}</th>
            </tr>
          </thead>
          <tbody>
            {auditLogs.map((l) => (
              <tr key={l.id} className="border-b border-slate-100">
                <td className="p-2.5 font-mono">{l.adminId ?? 'system'}</td>
                <td className="p-2.5 font-medium">{l.action}</td>
                <td className="p-2.5">
                  {l.resourceType} ({l.resourceId})
                </td>
                <td className="p-2.5">{l.reason}</td>
                <td className="p-2.5 text-slate-500">{formatDateTime(l.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (subPage.startsWith('mon-')) {
    return (
      <div className="bg-white rounded border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-800">{t('platform.monitoringTitle')}</h2>
          <button
            type="button"
            onClick={load}
            className="px-3 py-1.5 bg-[#1890FF] text-white rounded text-xs flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" /> {t('common.refresh')}
          </button>
        </div>
        {monitoring && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-[#F5F7FA] rounded">
              <div className="text-slate-500">{t('dashboard.backendApiStatus')}</div>
              <div className="font-semibold text-[#13C66B] uppercase mt-1">
                {monitoring.apiStatus}
              </div>
            </div>
            <div className="p-3 bg-[#F5F7FA] rounded">
              <div className="text-slate-500">{t('dashboard.databaseStatus')}</div>
              <div className="font-semibold text-[#13C66B] uppercase mt-1">
                {monitoring.databaseStatus === 'connected'
                  ? t('dashboard.connected')
                  : t('dashboard.disconnected')}
              </div>
            </div>
            <div className="p-3 bg-[#F5F7FA] rounded">
              <div className="text-slate-500">{t('platform.uptime')}</div>
              <div className="font-semibold text-slate-800 mt-1">{monitoring.uptimeSeconds}s</div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded border border-slate-200 p-4 space-y-3">
      <h2 className="text-base font-semibold text-slate-800">{t('platform.supportTitle')}</h2>
      <p className="text-xs text-slate-500">
        {t('platform.supportSummary', {
          tickets: support.tickets?.length || 0,
          faqs: support.faqs?.length || 0,
        })}
      </p>
    </div>
  );
};
