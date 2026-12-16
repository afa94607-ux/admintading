import React, { useEffect, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { adminApi } from '../services/adminApi';
import { useI18n } from '../i18n/I18nContext';
import { hasPermission } from '../types/admin';

export const OperationsPages: React.FC<{ subPage: string; permissions: string[] }> = ({
  subPage,
  permissions,
}) => {
  const canManageRisk = hasPermission(permissions, 'risk.settings.manage');
  const canReviewFunds = hasPermission(permissions, 'finance.transactions.review');
  const { t, formatDateTime } = useI18n();
  const [riskControls, setRiskControls] = useState<any[]>([]);
  const [deposits, setDeposits] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [ledger, setLedger] = useState<any[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [paymentProviders, setPaymentProviders] = useState<any>(null);
  const [loansData, setLoansData] = useState<any>({
    loanProducts: [],
    loanApplications: [],
    loans: [],
    repayments: [],
  });
  const [strategiesData, setStrategiesData] = useState<any>({ strategies: [], strategyOrders: [] });
  const [targetSymbol, setTargetSymbol] = useState('ALL');
  const [controlType, setControlType] = useState('order_halt');
  const [ruleValue, setRuleValue] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const load = async () => {
    setError('');
    try {
      if (subPage.startsWith('risk-')) {
        const res = await adminApi<{ riskControls: any[] }>('/api/admin/risk-controls');
        setRiskControls(res.riskControls || []);
      } else if (subPage.startsWith('funds-')) {
        const calls: Promise<any>[] = [];
        if (hasPermission(permissions, ['finance.deposits.read', 'finance.reports.read'])) {
          calls.push(adminApi<{ deposits: any[] }>('/api/admin/deposits').then((d) => setDeposits(d.deposits || [])));
        }
        if (hasPermission(permissions, ['finance.withdrawals.read', 'finance.reports.read'])) {
          calls.push(adminApi<{ withdrawals: any[] }>('/api/admin/withdrawals').then((w) => setWithdrawals(w.withdrawals || [])));
        }
        if (hasPermission(permissions, ['finance.ledger.read', 'finance.reconciliation.read', 'finance.reports.read'])) {
          calls.push(adminApi<{ ledgerEntries: any[] }>('/api/admin/ledger').then((l) => setLedger(l.ledgerEntries || [])));
        }
        calls.push(
          adminApi<{ methods: any[]; providers: any }>('/api/admin/payment-methods')
            .then((pm) => {
              setPaymentMethods(pm.methods || []);
              setPaymentProviders(pm.providers || null);
            })
            .catch(() => {})
        );
        await Promise.all(calls);
      } else if (subPage.startsWith('loans-')) {
        const res = await adminApi('/api/admin/loans');
        setLoansData(res);
      } else if (subPage.startsWith('smart-')) {
        const res = await adminApi('/api/admin/strategies');
        setStrategiesData(res);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, [subPage]);

  const createRiskControl = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      await adminApi('/api/admin/risk-controls', {
        method: 'POST',
        body: {
          scope: targetSymbol === 'ALL' ? 'global' : 'market',
          targetSymbol,
          controlType,
          ruleValue,
          reason,
        },
      });
      setReason('');
      setRuleValue('');
      setMsg(t('operations.riskCreated'));
      await load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const toggleRisk = async (rc: any) => {
    await adminApi(`/api/admin/risk-controls/${rc.id}`, {
      method: 'PATCH',
      body: { status: rc.status === 'active' ? 'inactive' : 'active', reason: 'Admin toggle' },
    });
    await load();
  };

  if (subPage.startsWith('risk-')) {
    return (
      <div className="space-y-4">
        {canManageRisk && (
          <div className="bg-white p-4 rounded border border-slate-200">
          <h2 className="text-base font-semibold text-slate-800 mb-3">
            {t('operations.createRiskTitle')}
          </h2>
          {msg && (
            <div className="mb-3 p-2.5 bg-emerald-50 text-[#13C66B] text-xs rounded">{msg}</div>
          )}
          {error && (
            <div className="mb-3 p-2.5 bg-red-50 text-[#FF4D4F] text-xs rounded">{error}</div>
          )}
          <form
            onSubmit={createRiskControl}
            className="grid grid-cols-1 md:grid-cols-5 gap-2.5 text-xs"
          >
            <input
              value={targetSymbol}
              onChange={(e) => setTargetSymbol(e.target.value)}
              placeholder={t('operations.marketPlaceholder')}
              className="px-2.5 py-2 border border-slate-300 rounded"
            />
            <select
              value={controlType}
              onChange={(e) => setControlType(e.target.value)}
              className="px-2.5 py-2 border border-slate-300 rounded bg-white"
            >
              <option value="order_halt">{t('operations.halt')}</option>
              <option value="max_order_size">{t('operations.maxOrder')}</option>
              <option value="max_position_size">{t('operations.maxPos')}</option>
              <option value="exposure_limit">{t('operations.exposureLimit')}</option>
              <option value="circuit_breaker">{t('operations.circuitBreaker')}</option>
              <option value="stale_data_guard">{t('operations.staleGuard')}</option>
              <option value="maintenance">{t('operations.maintenance')}</option>
            </select>
            <input
              value={ruleValue}
              onChange={(e) => setRuleValue(e.target.value)}
              placeholder={t('operations.thresholdPlaceholder')}
              className="px-2.5 py-2 border border-slate-300 rounded"
            />
            <input
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t('operations.reasonPlaceholder')}
              className="px-2.5 py-2 border border-slate-300 rounded"
            />
            <button
              type="submit"
              className="px-3 py-2 bg-[#1890FF] text-white rounded font-medium flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> {t('operations.applyControl')}
            </button>
          </form>
        </div>
        )}

        <div className="bg-white rounded border border-slate-200 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F5F7FA] text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-2.5">{t('users.code')}</th>
                <th className="p-2.5">{t('operations.target')}</th>
                <th className="p-2.5">{t('contracts.type')}</th>
                <th className="p-2.5">{t('operations.threshold')}</th>
                <th className="p-2.5">{t('common.reason')}</th>
                <th className="p-2.5">{t('common.status')}</th>
                {canManageRisk && <th className="p-2.5">{t('operations.action')}</th>}
              </tr>
            </thead>
            <tbody>
              {riskControls.length === 0 ? (
                <tr>
                  <td colSpan={canManageRisk ? 7 : 6} className="p-6 text-center text-slate-400">
                    {t('operations.emptyRisk')}
                  </td>
                </tr>
              ) : (
                riskControls.map((rc) => (
                  <tr key={rc.id} className="border-b border-slate-100">
                    <td className="p-2.5 font-mono">{rc.controlCode}</td>
                    <td className="p-2.5">{rc.targetSymbol}</td>
                    <td className="p-2.5">{rc.controlType}</td>
                    <td className="p-2.5 font-mono">{rc.ruleValue || '—'}</td>
                    <td className="p-2.5">{rc.reason}</td>
                    <td className="p-2.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] ${
                          rc.status === 'active'
                            ? 'bg-red-50 text-[#FF4D4F]'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {rc.status === 'active' ? t('common.active') : t('common.inactive')}
                      </span>
                    </td>
                    {canManageRisk && (
                      <td className="p-2.5">
                        <button
                          type="button"
                          onClick={() => toggleRisk(rc)}
                          className="px-2 py-1 border border-slate-300 rounded hover:bg-slate-50"
                        >
                          {rc.status === 'active'
                            ? t('operations.deactivate')
                            : t('operations.activate')}
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (subPage.startsWith('funds-')) {
    const rows =
      subPage === 'funds-deposits'
        ? deposits
        : subPage === 'funds-withdrawals'
        ? withdrawals
        : ledger;

    const togglePaymentMethod = async (m: any) => {
      try {
        await adminApi(`/api/admin/payment-methods/${m.id}`, {
          method: 'PATCH',
          body: { enabled: !m.enabled },
        });
        setMsg(`Updated ${m.displayName} (${!m.enabled ? 'Enabled' : 'Disabled'}).`);
        await load();
      } catch (err: any) {
        setError(err.message);
      }
    };

    const reviewDeposit = async (id: number, status: 'approved' | 'rejected') => {
      try {
        await adminApi(`/api/admin/deposits/${id}`, { method: 'PATCH', body: { status } });
        setMsg(`Deposit #${id} marked ${status}.`);
        await load();
      } catch (err: any) {
        setError(err.message);
      }
    };

    const reviewWithdrawal = async (id: number, status: 'processing' | 'completed' | 'rejected') => {
      try {
        await adminApi(`/api/admin/withdrawals/${id}`, { method: 'PATCH', body: { status } });
        setMsg(`Withdrawal #${id} marked ${status}.`);
        await load();
      } catch (err: any) {
        setError(err.message);
      }
    };

    return (
      <div className="space-y-4">
        <div className="bg-white rounded border border-slate-200 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Payment Method Management (Cambodia KHQR / Local Bank &amp; USDT TRC20)</h3>
              <p className="text-[11px] text-slate-500">
                Local Bank Provider: <strong>{paymentProviders?.localBankProviderConnected ? 'Connected' : 'Not Connected'}</strong> · USDT TRC20 Custody: <strong>{paymentProviders?.usdtTrc20ProviderConnected ? 'Connected' : 'Not Connected'}</strong>
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F5F7FA] text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="p-2">Method</th>
                  <th className="p-2">Region</th>
                  <th className="p-2">Deposit Limits</th>
                  <th className="p-2">Withdraw Limits</th>
                  <th className="p-2">Fee</th>
                  <th className="p-2">Status</th>
                  {canReviewFunds && <th className="p-2">Action</th>}
                </tr>
              </thead>
              <tbody>
                {paymentMethods.map((m) => (
                  <tr key={m.id} className="border-b border-slate-100">
                    <td className="p-2 font-medium">{m.displayName}</td>
                    <td className="p-2">{m.countryCode}</td>
                    <td className="p-2 font-mono">{Number(m.minDeposit)} – {Number(m.maxDeposit)}</td>
                    <td className="p-2 font-mono">{Number(m.minWithdrawal)} – {Number(m.maxWithdrawal)}</td>
                    <td className="p-2 font-mono">{Number(m.withdrawalFeePercent)}% + {Number(m.withdrawalFlatFee)}</td>
                    <td className="p-2">
                      <span className={`px-2 py-0.5 rounded text-[11px] ${m.enabled ? 'bg-emerald-50 text-[#13C66B]' : 'bg-slate-100 text-slate-500'}`}>
                        {m.enabled ? 'Enabled' : 'Disabled'}
                      </span>
                    </td>
                    {canReviewFunds && (
                      <td className="p-2">
                        <button
                          type="button"
                          onClick={() => togglePaymentMethod(m)}
                          className="px-2.5 py-1 rounded border border-slate-300 hover:bg-slate-50"
                        >
                          {m.enabled ? 'Disable' : 'Enable'}
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-800">
              {t('operations.financialTitle')} — {t(`nav.${subPage}`)}
            </h2>
            <p className="text-xs text-slate-500">{t('operations.financialNotice')}</p>
          </div>
          <button
            type="button"
            onClick={load}
            className="px-3 py-1.5 bg-[#1890FF] text-white rounded text-xs flex items-center gap-1 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" /> {t('common.refresh')}
          </button>
        </div>
        {msg && <div className="p-2.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs">{msg}</div>}
        {error && <div className="p-2.5 rounded bg-red-50 border border-red-200 text-[#FF4D4F] text-xs">{error}</div>}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F5F7FA] text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-2.5">{t('operations.idCode')}</th>
                <th className="p-2.5">{t('contracts.user')}</th>
                <th className="p-2.5">{t('operations.currency')}</th>
                <th className="p-2.5">{t('operations.amount')}</th>
                <th className="p-2.5">{t('operations.typeMethod')}</th>
                <th className="p-2.5">{t('operations.statusRef')}</th>
                <th className="p-2.5">{t('common.timestamp')}</th>
                {canReviewFunds && (subPage === 'funds-deposits' || subPage === 'funds-withdrawals') && (
                  <th className="p-2.5">{t('operations.action')}</th>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-400">
                    {t('operations.emptyFinancial')}
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100">
                    <td className="p-2.5 font-mono">{r.recordCode || `#${r.id}`}</td>
                    <td className="p-2.5">#{r.userId}</td>
                    <td className="p-2.5">{r.currency}</td>
                    <td className="p-2.5 font-mono">{r.amount}</td>
                    <td className="p-2.5">{r.entryType || r.method} {r.bankCode ? `(${r.bankCode})` : ''}</td>
                    <td className="p-2.5">{r.status || r.referenceId}</td>
                    <td className="p-2.5 text-slate-500">{formatDateTime(r.createdAt)}</td>
                    {canReviewFunds && subPage === 'funds-deposits' && (
                      <td className="p-2.5 space-x-1">
                        {(r.status === 'pending' || r.status === 'processing') && (
                          <>
                            <button type="button" onClick={() => reviewDeposit(r.id, 'approved')} className="px-2 py-0.5 rounded bg-[#13C66B] text-white">Approve</button>
                            <button type="button" onClick={() => reviewDeposit(r.id, 'rejected')} className="px-2 py-0.5 rounded bg-[#FF4D4F] text-white">Reject</button>
                          </>
                        )}
                      </td>
                    )}
                    {canReviewFunds && subPage === 'funds-withdrawals' && (
                      <td className="p-2.5 space-x-1">
                        {(r.status === 'pending' || r.status === 'processing') && (
                          <>
                            {r.status === 'pending' && (
                              <button type="button" onClick={() => reviewWithdrawal(r.id, 'processing')} className="px-2 py-0.5 rounded bg-amber-500 text-white">Process</button>
                            )}
                            <button type="button" onClick={() => reviewWithdrawal(r.id, 'completed')} className="px-2 py-0.5 rounded bg-[#13C66B] text-white">Complete</button>
                            <button type="button" onClick={() => reviewWithdrawal(r.id, 'rejected')} className="px-2 py-0.5 rounded bg-[#FF4D4F] text-white">Reject</button>
                          </>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        </div>
      </div>
    );
  }

  if (subPage.startsWith('loans-')) {
    return (
      <div className="bg-white rounded border border-slate-200 p-4 space-y-3">
        <h2 className="text-base font-semibold text-slate-800">{t('operations.loanTitle')}</h2>
        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 p-2.5 rounded">
          {t('operations.loanNotice')}
        </p>
        <table className="w-full text-xs text-left">
          <thead className="bg-[#F5F7FA] text-slate-600 border-b border-slate-200">
            <tr>
              <th className="p-2.5">{t('operations.productCode')}</th>
              <th className="p-2.5">{t('operations.productName')}</th>
              <th className="p-2.5">{t('operations.currency')}</th>
              <th className="p-2.5">{t('operations.dailyRate')}</th>
              <th className="p-2.5">{t('common.status')}</th>
            </tr>
          </thead>
          <tbody>
            {loansData.loanProducts?.map((lp: any) => (
              <tr key={lp.id} className="border-b border-slate-100">
                <td className="p-2.5 font-mono">{lp.productCode}</td>
                <td className="p-2.5">{lp.name}</td>
                <td className="p-2.5">{lp.currency}</td>
                <td className="p-2.5">{lp.dailyRatePercent}%</td>
                <td className="p-2.5 text-[#FF4D4F]">
                  {lp.isEnabled ? t('common.enabled') : t('common.disabled')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="bg-white rounded border border-slate-200 p-4 space-y-3">
      <h2 className="text-base font-semibold text-slate-800">{t('operations.smartTitle')}</h2>
      {strategiesData.strategies?.length === 0 ? (
        <p className="text-xs text-slate-400 py-6 text-center">{t('operations.emptyStrategies')}</p>
      ) : (
        <table className="w-full text-xs text-left">
          <thead className="bg-[#F5F7FA] text-slate-600 border-b border-slate-200">
            <tr>
              <th className="p-2.5">{t('users.code')}</th>
              <th className="p-2.5">{t('operations.productName')}</th>
              <th className="p-2.5">{t('products.symbol')}</th>
              <th className="p-2.5">{t('contracts.type')}</th>
              <th className="p-2.5">{t('common.status')}</th>
            </tr>
          </thead>
          <tbody>
            {strategiesData.strategies.map((s: any) => (
              <tr key={s.id} className="border-b border-slate-100">
                <td className="p-2.5 font-mono">{s.strategyCode}</td>
                <td className="p-2.5">{s.name}</td>
                <td className="p-2.5">{s.symbol}</td>
                <td className="p-2.5">{s.strategyType}</td>
                <td className="p-2.5">
                  {s.isEnabled ? t('common.enabled') : t('common.disabled')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};
