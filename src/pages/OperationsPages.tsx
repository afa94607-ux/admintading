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
  const [localBanks, setLocalBanks] = useState<any[]>([]);
  const [fundTab, setFundTab] = useState<'records' | 'methods' | 'banks' | 'khqr' | 'usdt'>('records');
  const [bankForm, setBankForm] = useState({
    id: 0,
    countryCode: 'KH',
    bankName: 'ABA Bank',
    bankLogoUrl: '',
    accountHolderName: '',
    accountNumber: '',
    branch: '',
    instructions: '',
    qrImageData: '',
    minDeposit: '10',
    maxDeposit: '50000',
    status: 'inactive' as 'active' | 'inactive',
  });
  const [khqrForm, setKhqrForm] = useState({
    merchantName: '',
    bankName: '',
    countryCode: 'KH',
    merchantAccountId: '',
    currency: 'USD' as 'USD' | 'KHR',
    qrImageData: '',
    instructions: '',
    minDeposit: '10',
    maxDeposit: '50000',
    status: 'inactive' as 'active' | 'inactive',
  });
  const [savedKhqrSnapshot, setSavedKhqrSnapshot] = useState<typeof khqrForm | null>(null);
  const [khqrFileName, setKhqrFileName] = useState('khqr.png');
  const [savingKhqr, setSavingKhqr] = useState(false);
  const [usdtForm, setUsdtForm] = useState({
    receivingAddress: '',
    qrImageData: '',
    minDeposit: '10',
    maxDeposit: '100000',
    networkFee: '1.00 USDT',
    instructions: '',
    status: 'inactive' as 'active' | 'inactive',
  });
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
          adminApi<{ paymentMethods: any[]; localBanks: any[]; khqr: any; usdtTrc20: any; providers: any }>('/api/admin/payment-management')
            .then((pm) => {
              setPaymentMethods(pm.paymentMethods || []);
              setLocalBanks(pm.localBanks || []);
              setPaymentProviders(pm.providers || null);
              if (pm.khqr) {
                const loadedKhqr = {
                  merchantName: pm.khqr.merchantName || '',
                  bankName: pm.khqr.bankName || '',
                  countryCode: pm.khqr.countryCode || 'KH',
                  merchantAccountId: pm.khqr.merchantAccountId || '',
                  currency: (pm.khqr.currency === 'KHR' ? 'KHR' : 'USD') as 'USD' | 'KHR',
                  qrImageData: pm.khqr.qrImageData || '',
                  instructions: pm.khqr.instructions || '',
                  minDeposit: String(Number(pm.khqr.minDeposit || 10)),
                  maxDeposit: String(Number(pm.khqr.maxDeposit || 50000)),
                  status: (pm.khqr.status === 'active' ? 'active' : 'inactive') as 'active' | 'inactive',
                };
                setKhqrForm(loadedKhqr);
                setSavedKhqrSnapshot(loadedKhqr);
              }
              if (pm.usdtTrc20) {
                setUsdtForm({
                  receivingAddress: pm.usdtTrc20.receivingAddress || '',
                  qrImageData: pm.usdtTrc20.qrImageData || '',
                  minDeposit: String(Number(pm.usdtTrc20.minDeposit || 10)),
                  maxDeposit: String(Number(pm.usdtTrc20.maxDeposit || 100000)),
                  networkFee: pm.usdtTrc20.networkFee || '1.00 USDT',
                  instructions: pm.usdtTrc20.instructions || '',
                  status: pm.usdtTrc20.status === 'active' ? 'active' : 'inactive',
                });
              }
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

    const reviewDeposit = async (id: number, status: 'under_review' | 'approved' | 'rejected' | 'completed') => {
      try {
        await adminApi(`/api/admin/deposits/${id}`, { method: 'PATCH', body: { status } });
        setMsg(`Deposit #${id} marked ${status}.`);
        await load();
      } catch (err: any) {
        setError(err.message);
      }
    };

    const readQrFile = (file: File | null, onLoad: (dataUrl: string, fileName: string) => void) => {
      if (!file) return;
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
        setError('Please upload a PNG, JPG, JPEG, or WebP QR image.');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('QR image must be under 5 MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => onLoad(String(reader.result || ''), file.name);
      reader.readAsDataURL(file);
    };

    const saveLocalBank = async (e: React.FormEvent) => {
      e.preventDefault();
      setMsg('');
      setError('');
      try {
        const payload = {
          countryCode: bankForm.countryCode,
          bankName: bankForm.bankName,
          bankLogoUrl: bankForm.bankLogoUrl,
          accountHolderName: bankForm.accountHolderName,
          accountNumber: bankForm.accountNumber,
          branch: bankForm.branch,
          instructions: bankForm.instructions,
          qrImageData: bankForm.qrImageData,
          minDeposit: Number(bankForm.minDeposit),
          maxDeposit: Number(bankForm.maxDeposit),
          status: bankForm.status,
        };
        if (bankForm.id > 0) {
          await adminApi(`/api/admin/local-banks/${bankForm.id}`, { method: 'PATCH', body: payload });
          setMsg('Local bank configuration updated.');
        } else {
          await adminApi('/api/admin/local-banks', { method: 'POST', body: payload });
          setMsg('Local bank configuration added.');
        }
        setBankForm({
          id: 0,
          countryCode: 'KH',
          bankName: 'ABA Bank',
          bankLogoUrl: '',
          accountHolderName: '',
          accountNumber: '',
          branch: '',
          instructions: '',
          qrImageData: '',
          minDeposit: '10',
          maxDeposit: '50000',
          status: 'inactive',
        });
        await load();
      } catch (err: any) {
        setError(err.message);
      }
    };

    const toggleBankStatus = async (b: any) => {
      try {
        await adminApi(`/api/admin/local-banks/${b.id}`, {
          method: 'PATCH',
          body: { status: b.status === 'active' ? 'inactive' : 'active' },
        });
        await load();
      } catch (err: any) {
        setError(err.message);
      }
    };

    const deleteLocalBank = async (id: number) => {
      try {
        await adminApi(`/api/admin/local-banks/${id}`, { method: 'DELETE' });
        setMsg('Local bank configuration deleted.');
        await load();
      } catch (err: any) {
        setError(err.message);
      }
    };

    const saveKhqr = async (e: React.FormEvent) => {
      e.preventDefault();
      setMsg('');
      setError('');
      setSavingKhqr(true);
      try {
        let finalQrUrl = khqrForm.qrImageData;
        if (finalQrUrl.startsWith('data:image/')) {
          const uploaded = await adminApi<{ imageUrl: string }>('/api/admin/qr-images', {
            method: 'POST',
            body: { dataUrl: finalQrUrl, fileName: khqrFileName },
          });
          finalQrUrl = uploaded.imageUrl;
        }
        await adminApi('/api/admin/khqr', {
          method: 'PATCH',
          body: {
            ...khqrForm,
            qrImageData: finalQrUrl,
            minDeposit: Number(khqrForm.minDeposit),
            maxDeposit: Number(khqrForm.maxDeposit),
          },
        });
        setMsg('KHQR image and configuration saved permanently.');
        await load();
      } catch (err: any) {
        setError(err.message);
      } finally {
        setSavingKhqr(false);
      }
    };

    const saveUsdt = async (e: React.FormEvent) => {
      e.preventDefault();
      setMsg('');
      setError('');
      try {
        await adminApi('/api/admin/usdt-trc20', {
          method: 'PATCH',
          body: {
            ...usdtForm,
            minDeposit: Number(usdtForm.minDeposit),
            maxDeposit: Number(usdtForm.maxDeposit),
          },
        });
        setMsg('USDT TRC20 configuration saved.');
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
        <div className="bg-white rounded border border-slate-200 p-2 flex flex-wrap gap-1.5 text-xs">
          {[
            { id: 'records', label: t(`nav.${subPage}`) },
            { id: 'methods', label: 'Payment Methods' },
            { id: 'banks', label: 'Local Bank Management' },
            { id: 'khqr', label: 'KHQR Management' },
            { id: 'usdt', label: 'USDT TRC20 Management' },
          ].map((tb) => (
            <button
              key={tb.id}
              type="button"
              onClick={() => setFundTab(tb.id as any)}
              className={`px-3 py-1.5 rounded font-medium ${
                fundTab === tb.id ? 'bg-[#1890FF] text-white' : 'bg-[#F5F7FA] text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tb.label}
            </button>
          ))}
        </div>

        {msg && <div className="p-2.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs">{msg}</div>}
        {error && <div className="p-2.5 rounded bg-red-50 border border-red-200 text-[#FF4D4F] text-xs">{error}</div>}

        {fundTab === 'methods' && (
        <div className="bg-white rounded border border-slate-200 p-4 space-y-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Payment Method Management</h3>
            <p className="text-[11px] text-slate-500">
              Local Bank Provider: <strong>{paymentProviders?.localBankProviderConnected ? 'Connected' : 'Not Connected'}</strong> · USDT TRC20 Custody: <strong>{paymentProviders?.usdtTrc20ProviderConnected ? 'Connected' : 'Not Connected'}</strong>
            </p>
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
                        <button type="button" onClick={() => togglePaymentMethod(m)} className="px-2.5 py-1 rounded border border-slate-300 hover:bg-slate-50">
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
        )}

        {fundTab === 'banks' && (
          <div className="space-y-4">
            {canReviewFunds && (
              <form onSubmit={saveLocalBank} className="bg-white rounded border border-slate-200 p-4 space-y-3 text-xs">
                <h3 className="text-sm font-semibold text-slate-800">{bankForm.id ? 'Edit Local Bank' : 'Add Local Bank Configuration (Cambodia Prioritized)'}</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <select value={bankForm.countryCode} onChange={(e) => setBankForm({ ...bankForm, countryCode: e.target.value })} className="px-2.5 py-1.5 border border-slate-300 rounded">
                    <option value="KH">Cambodia (KH)</option>
                    <option value="TH">Thailand (TH)</option>
                    <option value="VN">Vietnam (VN)</option>
                    <option value="SG">Singapore (SG)</option>
                    <option value="MY">Malaysia (MY)</option>
                    <option value="US">United States (US)</option>
                  </select>
                  <input type="text" list="kh-banks" required value={bankForm.bankName} onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })} placeholder="Bank Name (e.g. ABA Bank)" className="px-2.5 py-1.5 border border-slate-300 rounded" />
                  <datalist id="kh-banks">
                    <option value="ABA Bank" />
                    <option value="ACLEDA Bank" />
                    <option value="Canadia Bank" />
                    <option value="Wing Bank" />
                    <option value="Sathapana Bank" />
                    <option value="Prince Bank" />
                  </datalist>
                  <input type="text" required value={bankForm.accountHolderName} onChange={(e) => setBankForm({ ...bankForm, accountHolderName: e.target.value })} placeholder="Account Holder Name" className="px-2.5 py-1.5 border border-slate-300 rounded" />
                  <input type="text" required value={bankForm.accountNumber} onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })} placeholder="Account Number" className="px-2.5 py-1.5 border border-slate-300 rounded" />
                  <input type="text" value={bankForm.branch} onChange={(e) => setBankForm({ ...bankForm, branch: e.target.value })} placeholder="Branch (Optional)" className="px-2.5 py-1.5 border border-slate-300 rounded" />
                  <input type="text" value={bankForm.bankLogoUrl} onChange={(e) => setBankForm({ ...bankForm, bankLogoUrl: e.target.value })} placeholder="Bank Logo URL (Optional)" className="px-2.5 py-1.5 border border-slate-300 rounded" />
                  <input type="number" required value={bankForm.minDeposit} onChange={(e) => setBankForm({ ...bankForm, minDeposit: e.target.value })} placeholder="Min Deposit" className="px-2.5 py-1.5 border border-slate-300 rounded" />
                  <input type="number" required value={bankForm.maxDeposit} onChange={(e) => setBankForm({ ...bankForm, maxDeposit: e.target.value })} placeholder="Max Deposit" className="px-2.5 py-1.5 border border-slate-300 rounded" />
                  <select value={bankForm.status} onChange={(e) => setBankForm({ ...bankForm, status: e.target.value as any })} className="px-2.5 py-1.5 border border-slate-300 rounded">
                    <option value="inactive">Inactive</option>
                    <option value="active">Active</option>
                  </select>
                </div>
                <textarea rows={2} value={bankForm.instructions} onChange={(e) => setBankForm({ ...bankForm, instructions: e.target.value })} placeholder="Payment instructions for players" className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
                <div className="flex flex-wrap items-center gap-3">
                  <label className="text-slate-600">Optional Payment QR Image: <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => readQrFile(e.target.files?.[0] || null, (url) => setBankForm({ ...bankForm, qrImageData: url }))} className="ml-1" /></label>
                  <button type="submit" className="px-4 py-1.5 bg-[#1890FF] text-white rounded font-medium">{bankForm.id ? 'Update Bank' : 'Add Bank'}</button>
                </div>
              </form>
            )}
            <div className="bg-white rounded border border-slate-200 p-4 overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F5F7FA] text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="p-2">Country</th>
                    <th className="p-2">Bank</th>
                    <th className="p-2">Account Holder</th>
                    <th className="p-2">Account Number</th>
                    <th className="p-2">Limits</th>
                    <th className="p-2">Status</th>
                    {canReviewFunds && <th className="p-2">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {localBanks.length === 0 ? (
                    <tr><td colSpan={7} className="p-4 text-center text-slate-400">No local bank configurations yet.</td></tr>
                  ) : localBanks.map((b) => (
                    <tr key={b.id} className="border-b border-slate-100">
                      <td className="p-2 font-mono">{b.countryCode}</td>
                      <td className="p-2 font-medium">{b.bankName}</td>
                      <td className="p-2">{b.accountHolderName}</td>
                      <td className="p-2 font-mono">{b.accountNumber}</td>
                      <td className="p-2 font-mono">{Number(b.minDeposit)} – {Number(b.maxDeposit)}</td>
                      <td className="p-2"><span className={`px-2 py-0.5 rounded text-[11px] ${b.status === 'active' ? 'bg-emerald-50 text-[#13C66B]' : 'bg-slate-100 text-slate-500'}`}>{b.status}</span></td>
                      {canReviewFunds && (
                        <td className="p-2 space-x-1">
                          <button type="button" onClick={() => toggleBankStatus(b)} className="px-2 py-0.5 border border-slate-300 rounded">{b.status === 'active' ? 'Deactivate' : 'Activate'}</button>
                          <button type="button" onClick={() => setBankForm({ id: b.id, countryCode: b.countryCode, bankName: b.bankName, bankLogoUrl: b.bankLogoUrl || '', accountHolderName: b.accountHolderName, accountNumber: b.accountNumber, branch: b.branch || '', instructions: b.instructions || '', qrImageData: b.qrImageData || '', minDeposit: String(Number(b.minDeposit)), maxDeposit: String(Number(b.maxDeposit)), status: b.status })} className="px-2 py-0.5 border border-slate-300 rounded">Edit</button>
                          <button type="button" onClick={() => deleteLocalBank(b.id)} className="px-2 py-0.5 border border-red-200 text-[#FF4D4F] rounded">Delete</button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {fundTab === 'khqr' && (
          <form onSubmit={saveKhqr} className="bg-white rounded border border-slate-200 p-4 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-800">KHQR Management (Permanent Storage)</h3>
                <p className="text-[11px] text-slate-500">Upload a genuine KHQR image (PNG, JPG, JPEG, WebP up to 5 MB). Original quality and aspect ratio are preserved.</p>
              </div>
              <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${khqrForm.status === 'active' ? 'bg-emerald-50 text-[#13C66B]' : 'bg-slate-100 text-slate-500'}`}>
                {khqrForm.status === 'active' ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-600 mb-1">Merchant / Account Name</label>
                <input type="text" required value={khqrForm.merchantName} onChange={(e) => setKhqrForm({ ...khqrForm, merchantName: e.target.value })} placeholder="Merchant Name" className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Bank Name</label>
                <input type="text" value={khqrForm.bankName} onChange={(e) => setKhqrForm({ ...khqrForm, bankName: e.target.value })} placeholder="e.g. ABA Bank / Bakong" className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Merchant / Bakong Account ID</label>
                <input type="text" value={khqrForm.merchantAccountId} onChange={(e) => setKhqrForm({ ...khqrForm, merchantAccountId: e.target.value })} placeholder="Optional Account ID" className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Country</label>
                <select value={khqrForm.countryCode} onChange={(e) => setKhqrForm({ ...khqrForm, countryCode: e.target.value })} className="w-full px-2.5 py-1.5 border border-slate-300 rounded">
                  <option value="KH">Cambodia (KH)</option>
                  <option value="GLOBAL">Global</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Currency</label>
                <select value={khqrForm.currency} onChange={(e) => setKhqrForm({ ...khqrForm, currency: e.target.value as any })} className="w-full px-2.5 py-1.5 border border-slate-300 rounded">
                  <option value="USD">USD</option>
                  <option value="KHR">KHR</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Status</label>
                <select value={khqrForm.status} onChange={(e) => setKhqrForm({ ...khqrForm, status: e.target.value as any })} className="w-full px-2.5 py-1.5 border border-slate-300 rounded">
                  <option value="inactive">Inactive</option>
                  <option value="active">Active</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Minimum Deposit</label>
                <input type="number" required value={khqrForm.minDeposit} onChange={(e) => setKhqrForm({ ...khqrForm, minDeposit: e.target.value })} className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Maximum Deposit</label>
                <input type="number" required value={khqrForm.maxDeposit} onChange={(e) => setKhqrForm({ ...khqrForm, maxDeposit: e.target.value })} className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
              </div>
            </div>
            <div>
              <label className="block text-slate-600 mb-1">Payment Instructions</label>
              <textarea rows={2} value={khqrForm.instructions} onChange={(e) => setKhqrForm({ ...khqrForm, instructions: e.target.value })} placeholder="KHQR payment instructions for players" className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
            </div>
            <div className="p-3 bg-[#F5F7FA] rounded border border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="text-slate-700 font-medium">
                  {khqrForm.qrImageData ? 'Replace KHQR Image:' : 'Upload Genuine KHQR Image:'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) =>
                      readQrFile(e.target.files?.[0] || null, (url, name) => {
                        setKhqrFileName(name);
                        setKhqrForm({ ...khqrForm, qrImageData: url });
                      })
                    }
                    className="ml-2"
                  />
                </label>
              </div>
              {khqrForm.qrImageData && (
                <div className="bg-white p-4 rounded border border-slate-200 inline-block">
                  <img
                    src={khqrForm.qrImageData}
                    alt="KHQR preview"
                    className="max-w-[260px] max-h-[340px] w-auto h-auto object-contain"
                  />
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              {canReviewFunds && (
                <>
                  <button type="submit" disabled={savingKhqr} className="px-4 py-1.5 bg-[#1890FF] text-white rounded font-medium disabled:opacity-50">
                    {savingKhqr ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (savedKhqrSnapshot) setKhqrForm(savedKhqrSnapshot);
                      setMsg('');
                      setError('');
                    }}
                    className="px-4 py-1.5 border border-slate-300 text-slate-700 rounded hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          </form>
        )}

        {fundTab === 'usdt' && (
          <form onSubmit={saveUsdt} className="bg-white rounded border border-slate-200 p-4 space-y-3 text-xs">
            <h3 className="text-sm font-semibold text-slate-800">USDT — TRON (TRC20) Management</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input type="text" value={usdtForm.receivingAddress} onChange={(e) => setUsdtForm({ ...usdtForm, receivingAddress: e.target.value })} placeholder="Verified TRC20 Address (T...)" className="px-2.5 py-1.5 border border-slate-300 rounded font-mono md:col-span-2" />
              <select value={usdtForm.status} onChange={(e) => setUsdtForm({ ...usdtForm, status: e.target.value as any })} className="px-2.5 py-1.5 border border-slate-300 rounded">
                <option value="inactive">Inactive</option>
                <option value="active">Active</option>
              </select>
              <input type="number" required value={usdtForm.minDeposit} onChange={(e) => setUsdtForm({ ...usdtForm, minDeposit: e.target.value })} placeholder="Min Deposit" className="px-2.5 py-1.5 border border-slate-300 rounded" />
              <input type="number" required value={usdtForm.maxDeposit} onChange={(e) => setUsdtForm({ ...usdtForm, maxDeposit: e.target.value })} placeholder="Max Deposit" className="px-2.5 py-1.5 border border-slate-300 rounded" />
              <input type="text" value={usdtForm.networkFee} onChange={(e) => setUsdtForm({ ...usdtForm, networkFee: e.target.value })} placeholder="Network Fee Info (e.g. 1.00 USDT)" className="px-2.5 py-1.5 border border-slate-300 rounded" />
            </div>
            <textarea rows={2} value={usdtForm.instructions} onChange={(e) => setUsdtForm({ ...usdtForm, instructions: e.target.value })} placeholder="TRC20 payment instructions & network warning" className="w-full px-2.5 py-1.5 border border-slate-300 rounded" />
            <div className="flex flex-wrap items-center gap-4">
              <label className="text-slate-600">Optional QR Image: <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => readQrFile(e.target.files?.[0] || null, (url) => setUsdtForm({ ...usdtForm, qrImageData: url }))} className="ml-1" /></label>
              {canReviewFunds && <button type="submit" className="px-4 py-1.5 bg-[#1890FF] text-white rounded font-medium">Save USDT TRC20 Configuration</button>}
            </div>
          </form>
        )}

        {fundTab === 'records' && (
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
                    <td className="p-2.5">
                      <div>#{r.userId}</div>
                      {r.playerEmail && <div className="text-[10px] text-slate-500">{r.playerName || r.playerEmail}</div>}
                    </td>
                    <td className="p-2.5">{r.currency}</td>
                    <td className="p-2.5 font-mono">{r.amount}</td>
                    <td className="p-2.5">
                      <div>{r.entryType || r.method} {r.bankCode ? `(${r.bankCode})` : ''}</div>
                      {r.destinationAddress && <div className="text-[10px] font-mono text-slate-500 truncate max-w-[160px]">{r.destinationAddress}</div>}
                      {r.referenceNote && <div className="text-[10px] font-mono text-slate-500 truncate max-w-[160px]">Ref: {r.referenceNote}</div>}
                    </td>
                    <td className="p-2.5 capitalize">{(r.status || r.referenceId || '').replace(/_/g, ' ')}</td>
                    <td className="p-2.5 text-slate-500">{formatDateTime(r.createdAt)}</td>
                    {canReviewFunds && subPage === 'funds-deposits' && (
                      <td className="p-2.5 space-x-1">
                        {(r.status === 'pending' || r.status === 'under_review' || r.status === 'processing') && (
                          <>
                            {r.status === 'pending' && (
                              <button type="button" onClick={() => reviewDeposit(r.id, 'under_review')} className="px-2 py-0.5 rounded bg-amber-500 text-white">Review</button>
                            )}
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
        )}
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
