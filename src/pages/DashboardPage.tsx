import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { adminApi } from '../services/adminApi';
import { useI18n } from '../i18n/I18nContext';

export const DashboardPage: React.FC = () => {
  const { t, formatDateTime } = useI18n();
  const [data, setData] = useState<any>(null);
  const [timezone, setTimezone] = useState('UTC');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi(`/api/admin/dashboard?timezone=${encodeURIComponent(timezone)}`);
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [timezone]);

  const cards = data
    ? [
        { label: t('dashboard.totalRegisteredUsers'), value: data.totalRegisteredUsers },
        { label: t('dashboard.activeUsers'), value: data.activeUsers },
        { label: t('dashboard.totalVerifiedDeposits'), value: `${data.totalVerifiedDeposits} USDT` },
        { label: t('dashboard.totalCompletedWithdrawals'), value: `${data.totalCompletedWithdrawals} USDT` },
        { label: t('dashboard.todayVerifiedDeposits'), value: `${data.todayVerifiedDeposits} USDT` },
        { label: t('dashboard.todayCompletedWithdrawals'), value: `${data.todayCompletedWithdrawals} USDT` },
        { label: t('dashboard.totalTradingVolume'), value: `${data.totalTradingVolume} USDT` },
        { label: t('dashboard.totalOpenPositions'), value: data.totalOpenPositions },
        { label: t('dashboard.totalCompletedPositions'), value: data.totalCompletedPositions },
        { label: t('dashboard.totalCollectedTradingFees'), value: `${data.totalCollectedTradingFees} USDT` },
        { label: t('dashboard.realizedPnl'), value: `${data.realizedPnl} USDT` },
        { label: t('dashboard.unrealizedPnl'), value: `${data.unrealizedPnl} USDT` },
        { label: t('dashboard.outstandingLoanPrincipal'), value: `${data.outstandingLoanPrincipal} USDT` },
        { label: t('dashboard.pendingFinancialReviews'), value: data.pendingFinancialReviews },
        { label: t('dashboard.pendingIdentityVerification'), value: data.pendingIdentityVerification },
        { label: t('dashboard.platformExposure'), value: `${data.platformExposure} USDT` },
      ]
    : [];

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-800">{t('dashboard.title')}</h2>
          <p className="text-xs text-slate-500">{t('dashboard.subtitle')}</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-300 rounded text-xs bg-white"
          >
            <option value="UTC">{t('dashboard.timezonePrefix')} UTC</option>
            <option value="Asia/Phnom_Penh">{t('dashboard.timezonePrefix')} Asia/Phnom_Penh</option>
            <option value="America/New_York">{t('dashboard.timezonePrefix')} America/New_York</option>
          </select>
          <button
            type="button"
            onClick={load}
            className="px-3 py-1.5 bg-[#1890FF] text-white rounded text-xs font-medium flex items-center gap-1.5 hover:bg-blue-600"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            {t('common.refresh')}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-[#FF4D4F] text-xs rounded">
          {error}
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white p-4 rounded border border-slate-200">
              <div className="text-xs text-slate-500">{t('dashboard.backendApiStatus')}</div>
              <div className="mt-1 text-sm font-semibold text-[#13C66B]">
                {data.backendApiStatus === 'online' ? t('dashboard.online') : data.backendApiStatus}
              </div>
            </div>
            <div className="bg-white p-4 rounded border border-slate-200">
              <div className="text-xs text-slate-500">{t('dashboard.databaseStatus')}</div>
              <div
                className={`mt-1 text-sm font-semibold ${
                  data.databaseStatus === 'connected' ? 'text-[#13C66B]' : 'text-[#FF4D4F]'
                }`}
              >
                {data.databaseStatus === 'connected'
                  ? t('dashboard.connected')
                  : t('dashboard.disconnected')}
              </div>
            </div>
            <div className="bg-white p-4 rounded border border-slate-200">
              <div className="text-xs text-slate-500">{t('dashboard.openSupportTickets')}</div>
              <div className="mt-1 text-lg font-semibold text-slate-800">
                {data.openSupportTickets}
              </div>
            </div>
            <div className="bg-white p-4 rounded border border-slate-200">
              <div className="text-xs text-slate-500">{t('dashboard.lastSynced')}</div>
              <div className="mt-1 text-xs font-medium text-slate-700">
                {formatDateTime(data.timestamp)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {cards.map((c) => (
              <div key={c.label} className="bg-white p-4 rounded border border-slate-200">
                <div className="text-xs text-slate-500">{c.label}</div>
                <div className="mt-1.5 text-lg font-semibold text-slate-800">{c.value}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
