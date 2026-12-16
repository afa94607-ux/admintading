import React, { useEffect, useState } from 'react';
import { Eye, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
import { adminApi } from '../services/adminApi';
import { useI18n } from '../i18n/I18nContext';
import { hasPermission } from '../types/admin';

interface UsersPageProps {
  subPage: string;
  globalSearch: string;
  permissions: string[];
}

export const UsersPage: React.FC<UsersPageProps> = ({ subPage, globalSearch, permissions }) => {
  const canManageSecurity = hasPermission(permissions, 'users.security.manage');
  const canUpdateUser = hasPermission(permissions, ['users.update', 'compliance.verifications.review']);
  const { t, formatDate } = useI18n();
  const [users, setUsers] = useState<any[]>([]);
  const [levels, setLevels] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [noteText, setNoteText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [uRes, lRes] = await Promise.all([
        adminApi<{ users: any[] }>(`/api/admin/users?search=${encodeURIComponent(globalSearch)}`),
        adminApi<{ levels: any[] }>('/api/admin/users/levels'),
      ]);
      setUsers(uRes.users || []);
      setLevels(lRes.levels || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [globalSearch, subPage]);

  const openDetail = async (id: number) => {
    try {
      const detail = await adminApi(`/api/admin/users/${id}`);
      setSelected(detail);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const updateUser = async (id: number, payload: Record<string, unknown>) => {
    try {
      await adminApi(`/api/admin/users/${id}`, { method: 'PATCH', body: payload });
      await load();
      if (selected?.user?.id === id) {
        await openDetail(id);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const addNote = async (id: number) => {
    if (!noteText.trim()) return;
    await adminApi(`/api/admin/users/${id}/note`, { method: 'POST', body: { note: noteText } });
    setNoteText('');
    await openDetail(id);
  };

  if (subPage === 'users-levels') {
    return (
      <div className="bg-white rounded border border-slate-200 p-4 space-y-3">
        <h2 className="text-base font-semibold text-slate-800">{t('users.levelsTitle')}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F5F7FA] text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-2.5">{t('users.code')}</th>
                <th className="p-2.5">{t('users.levelName')}</th>
                <th className="p-2.5">{t('users.feeDiscount')}</th>
                <th className="p-2.5">{t('users.maxLeverage')}</th>
                <th className="p-2.5">{t('users.description')}</th>
              </tr>
            </thead>
            <tbody>
              {levels.map((l) => (
                <tr key={l.id} className="border-b border-slate-100">
                  <td className="p-2.5 font-medium">{l.levelCode}</td>
                  <td className="p-2.5">{l.name}</td>
                  <td className="p-2.5">{l.feeDiscountPercent}%</td>
                  <td className="p-2.5">{l.maxLeverage}x</td>
                  <td className="p-2.5 text-slate-500">{l.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded border border-slate-200 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-800">{t(`nav.${subPage}`)}</h2>
          <p className="text-xs text-slate-500">{t('users.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={load}
          className="px-3 py-1.5 bg-[#1890FF] text-white rounded text-xs flex items-center gap-1.5 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          {t('common.refresh')}
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-[#FF4D4F] text-xs rounded">
          {error}
        </div>
      )}

      <div className="bg-white rounded border border-slate-200 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#F5F7FA] text-slate-600 border-b border-slate-200">
            <tr>
              <th className="p-2.5">{t('users.userId')}</th>
              <th className="p-2.5">{t('users.accountNum')}</th>
              <th className="p-2.5">{t('users.email')}</th>
              <th className="p-2.5">{t('users.level')}</th>
              <th className="p-2.5">{t('users.kyc')}</th>
              <th className="p-2.5">{t('common.status')}</th>
              <th className="p-2.5">{t('users.twoFa')}</th>
              <th className="p-2.5">{t('users.registered')}</th>
              <th className="p-2.5">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-6 text-center text-slate-400">
                  {t('users.empty')}
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="p-2.5 font-mono">#{u.id}</td>
                  <td className="p-2.5 font-mono">{u.accountNumber}</td>
                  <td className="p-2.5">
                    <div>{u.email}</div>
                    <div className="text-[10px] text-slate-400">
                      {u.emailVerified ? 'Email verified' : 'Email unverified'}
                      {u.phone ? ` · ${u.phone}` : ''}
                    </div>
                  </td>
                  <td className="p-2.5">{u.levelCode}</td>
                  <td className="p-2.5 capitalize">{u.kycStatus}</td>
                  <td className="p-2.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                        u.status === 'active'
                          ? 'bg-emerald-50 text-[#13C66B]'
                          : 'bg-red-50 text-[#FF4D4F]'
                      }`}
                    >
                      {u.status === 'active' ? t('common.active') : u.status}
                    </span>
                  </td>
                  <td className="p-2.5">
                    {u.twoFactorEnabled ? t('common.enabled') : t('common.off')}
                  </td>
                  <td className="p-2.5 text-slate-500">{formatDate(u.createdAt)}</td>
                  <td className="p-2.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openDetail(u.id)}
                      className="px-2 py-1 border border-slate-300 rounded hover:bg-slate-100 flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3" /> {t('common.view')}
                    </button>
                    {canManageSecurity && (u.status === 'active' ? (
                      <button
                        type="button"
                        onClick={() =>
                          updateUser(u.id, {
                            status: 'restricted',
                            reason: 'Security review restriction',
                          })
                        }
                        className="px-2 py-1 border border-red-200 text-[#FF4D4F] rounded hover:bg-red-50 flex items-center gap-1"
                      >
                        <ShieldAlert className="w-3 h-3" /> {t('users.restrict')}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          updateUser(u.id, { status: 'active', reason: 'Access restored' })
                        }
                        className="px-2 py-1 border border-emerald-200 text-[#13C66B] rounded hover:bg-emerald-50 flex items-center gap-1"
                      >
                        <ShieldCheck className="w-3 h-3" /> {t('users.restore')}
                      </button>
                    ))}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="bg-white rounded border border-slate-200 p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h3 className="text-sm font-semibold text-slate-800">
              {t('users.profileTitle')} — {selected.user.email} ({selected.user.accountNumber})
            </h3>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              {t('common.close')}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-[#F5F7FA] rounded">
              <div className="font-semibold mb-1">{t('users.wallets')}</div>
              {selected.wallets?.length === 0 ? (
                <div className="text-slate-400">{t('users.noWallets')}</div>
              ) : (
                selected.wallets.map((w: any) => (
                  <div key={w.id} className="flex justify-between py-0.5">
                    <span>{w.currency}</span>
                    <span className="font-mono">{w.availableBalance}</span>
                  </div>
                ))
              )}
            </div>
            <div className="p-3 bg-[#F5F7FA] rounded">
              <div className="font-semibold mb-1">
                {t('users.recentOrders')} ({selected.orders?.length || 0})
              </div>
              {selected.orders?.slice(0, 4).map((o: any) => (
                <div key={o.id} className="flex justify-between py-0.5">
                  <span>{o.symbol}</span>
                  <span>{o.status}</span>
                </div>
              ))}
            </div>
            <div className="p-3 bg-[#F5F7FA] rounded space-y-2">
              <div className="font-semibold">{t('users.adminNotes')}</div>
              {canUpdateUser && (
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder={t('users.addRemark')}
                    className="flex-1 px-2 py-1 border border-slate-300 rounded bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => addNote(selected.user.id)}
                    className="px-2.5 py-1 bg-[#1890FF] text-white rounded"
                  >
                    {t('common.save')}
                  </button>
                </div>
              )}
              {selected.notes?.map((n: any) => (
                <div key={n.id} className="text-[11px] text-slate-600 border-t border-slate-200 pt-1">
                  {n.note}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-[#F5F7FA] rounded space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold">KYC Identity Verification</span>
                <span className="px-2 py-0.5 rounded bg-white border border-slate-200 capitalize font-medium">
                  {selected.kycSubmission?.status || selected.user.kycStatus}
                </span>
              </div>
              {selected.kycSubmission ? (
                <div className="space-y-1 text-[11px] text-slate-600">
                  <div>Legal Name: <strong>{selected.kycSubmission.fullName}</strong></div>
                  <div>Country: <strong>{selected.kycSubmission.country}</strong> · DOB: {selected.kycSubmission.dateOfBirth || '-'}</div>
                  <div>ID: {selected.kycSubmission.idType} ({selected.kycSubmission.idNumberMasked})</div>
                  {selected.kycSubmission.reviewNote && (
                    <div className="text-slate-500">Note: {selected.kycSubmission.reviewNote}</div>
                  )}
                </div>
              ) : (
                <div className="text-[11px] text-slate-400">No KYC submission recorded yet.</div>
              )}
              {canUpdateUser && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => updateUser(selected.user.id, { kycStatus: 'verified', reason: 'KYC approved by compliance reviewer' })}
                    className="px-2.5 py-1 rounded bg-[#13C66B] text-white font-medium"
                  >
                    Approve KYC
                  </button>
                  <button
                    type="button"
                    onClick={() => updateUser(selected.user.id, { kycStatus: 'additional_info_required', reason: 'Additional KYC information required' })}
                    className="px-2.5 py-1 rounded bg-amber-500 text-white font-medium"
                  >
                    Request Info
                  </button>
                  <button
                    type="button"
                    onClick={() => updateUser(selected.user.id, { kycStatus: 'rejected', reason: 'KYC verification rejected' })}
                    className="px-2.5 py-1 rounded bg-[#FF4D4F] text-white font-medium"
                  >
                    Reject KYC
                  </button>
                </div>
              )}
            </div>

            <div className="p-3 bg-[#F5F7FA] rounded space-y-1.5">
              <div className="font-semibold">Account Security Events ({selected.securityEvents?.length || 0})</div>
              {(!selected.securityEvents || selected.securityEvents.length === 0) ? (
                <div className="text-[11px] text-slate-400">No security events recorded.</div>
              ) : (
                <div className="max-h-36 overflow-y-auto space-y-1">
                  {selected.securityEvents.slice(0, 10).map((ev: any) => (
                    <div key={ev.id} className="flex items-center justify-between text-[11px] border-t border-slate-200/70 pt-1">
                      <span className="font-medium capitalize">{String(ev.eventType).replace(/_/g, ' ')}</span>
                      <span className="text-slate-500 font-mono">{ev.ipAddress} · {formatDate(ev.createdAt)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
