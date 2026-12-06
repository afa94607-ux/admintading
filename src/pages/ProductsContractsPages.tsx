import React, { useEffect, useState } from 'react';
import { RefreshCw, Save } from 'lucide-react';
import { adminApi } from '../services/adminApi';
import { useI18n } from '../i18n/I18nContext';
import { hasPermission } from '../types/admin';

interface Props {
  subPage: string;
  permissions: string[];
}

export const ProductsContractsPages: React.FC<Props> = ({ subPage, permissions }) => {
  const canEditProducts = hasPermission(permissions, 'products.update');
  const { t } = useI18n();
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [contracts, setContracts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [positions, setPositions] = useState<any[]>([]);
  const [settlements, setSettlements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const calls: Promise<any>[] = [];
      if (hasPermission(permissions, 'products.read')) {
        calls.push(adminApi<{ products: any[]; categories: any[] }>('/api/admin/products').then((r) => {
          setProducts(r.products || []);
          setCategories(r.categories || []);
        }));
      }
      if (hasPermission(permissions, 'contracts.read')) {
        calls.push(adminApi<{ contracts: any[] }>('/api/admin/contracts').then((r) => setContracts(r.contracts || [])));
      }
      if (hasPermission(permissions, 'orders.read')) {
        calls.push(adminApi<{ orders: any[] }>('/api/admin/orders').then((r) => setOrders(r.orders || [])));
      }
      if (hasPermission(permissions, 'positions.read')) {
        calls.push(adminApi<{ positions: any[] }>('/api/admin/positions').then((r) => setPositions(r.positions || [])));
      }
      if (hasPermission(permissions, 'settlements.read')) {
        calls.push(adminApi<{ settlements: any[] }>('/api/admin/settlements').then((r) => setSettlements(r.settlements || [])));
      }
      await Promise.all(calls);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [subPage]);

  const toggleProduct = async (p: any, field: 'tradingEnabled' | 'homepageVisible') => {
    setMessage('');
    try {
      await adminApi(`/api/admin/products/${p.id}`, {
        method: 'PATCH',
        body: { [field]: !p[field], reason: `Updated ${field} for ${p.symbol}` },
      });
      setMessage(t('products.savedField', { symbol: p.symbol, field }));
      await load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const saveProductFee = async (p: any, feeRate: string, minOrderAmount: string) => {
    setMessage('');
    try {
      await adminApi(`/api/admin/products/${p.id}`, {
        method: 'PATCH',
        body: { feeRate, minOrderAmount, reason: `Updated fee/limits for ${p.symbol}` },
      });
      setMessage(t('products.savedLimits', { symbol: p.symbol }));
      await load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (subPage === 'products-categories') {
    return (
      <div className="bg-white rounded border border-slate-200 p-4 space-y-3">
        <h2 className="text-base font-semibold text-slate-800">{t('products.categoriesTitle')}</h2>
        <table className="w-full text-xs text-left">
          <thead className="bg-[#F5F7FA] text-slate-600 border-b border-slate-200">
            <tr>
              <th className="p-2.5">{t('users.code')}</th>
              <th className="p-2.5">{t('products.categoryName')}</th>
              <th className="p-2.5">{t('products.displayOrder')}</th>
              <th className="p-2.5">{t('common.status')}</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id} className="border-b border-slate-100">
                <td className="p-2.5 font-mono">{c.categoryCode}</td>
                <td className="p-2.5 font-medium">{c.name}</td>
                <td className="p-2.5">{c.displayOrder}</td>
                <td className="p-2.5 text-[#13C66B]">
                  {c.isActive ? t('common.active') : t('common.inactive')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (subPage.startsWith('products-')) {
    return (
      <div className="space-y-4">
        <div className="bg-white p-4 rounded border border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-800">{t('products.title')}</h2>
            <p className="text-xs text-slate-500">{t('products.subtitle')}</p>
          </div>
          <button
            type="button"
            onClick={load}
            className="px-3 py-1.5 bg-[#1890FF] text-white rounded text-xs flex items-center gap-1.5 shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />{' '}
            {t('common.refresh')}
          </button>
        </div>
        {message && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-[#13C66B] text-xs rounded">
            {message}
          </div>
        )}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-[#FF4D4F] text-xs rounded">
            {error}
          </div>
        )}
        <div className="bg-white rounded border border-slate-200 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F5F7FA] text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-2.5">{t('products.symbol')}</th>
                <th className="p-2.5">{t('products.category')}</th>
                <th className="p-2.5">{t('products.provider')}</th>
                <th className="p-2.5">{t('products.minOrder')}</th>
                <th className="p-2.5">{t('products.feeRate')}</th>
                <th className="p-2.5">{t('products.homepage')}</th>
                <th className="p-2.5">{t('products.trading')}</th>
                {canEditProducts && <th className="p-2.5">{t('common.save')}</th>}
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <ProductRow
                  key={p.id}
                  p={p}
                  canEdit={canEditProducts}
                  onToggle={toggleProduct}
                  onSave={saveProductFee}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (subPage === 'contracts-open' || subPage === 'contracts-completed') {
    const filtered =
      subPage === 'contracts-open'
        ? positions.filter((x) => x.status === 'open')
        : positions.filter((x) => x.status !== 'open');
    return (
      <div className="bg-white rounded border border-slate-200 p-4 space-y-3">
        <h2 className="text-base font-semibold text-slate-800">
          {subPage === 'contracts-open' ? t('contracts.openTitle') : t('contracts.completedTitle')}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F5F7FA] text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-2.5">{t('users.code')}</th>
                <th className="p-2.5">{t('contracts.user')}</th>
                <th className="p-2.5">{t('products.symbol')}</th>
                <th className="p-2.5">{t('contracts.direction')}</th>
                <th className="p-2.5">{t('contracts.margin')}</th>
                <th className="p-2.5">{t('contracts.entryPrice')}</th>
                <th className="p-2.5">{t('contracts.pnl')}</th>
                <th className="p-2.5">{t('common.status')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-400">
                    {t('contracts.emptyPositions')}
                  </td>
                </tr>
              ) : (
                filtered.map((pos) => (
                  <tr key={pos.id} className="border-b border-slate-100">
                    <td className="p-2.5 font-mono">{pos.positionCode}</td>
                    <td className="p-2.5">#{pos.userId}</td>
                    <td className="p-2.5 font-medium">{pos.symbol}</td>
                    <td className="p-2.5 uppercase">{pos.direction}</td>
                    <td className="p-2.5 font-mono">{pos.marginUsed}</td>
                    <td className="p-2.5 font-mono">{pos.entryPrice}</td>
                    <td className="p-2.5 font-mono">{pos.realizedPnl}</td>
                    <td className="p-2.5">{pos.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (subPage === 'contracts-settlements') {
    return (
      <div className="bg-white rounded border border-slate-200 p-4 space-y-3">
        <h2 className="text-base font-semibold text-slate-800">{t('contracts.settlementsTitle')}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F5F7FA] text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-2.5">ID</th>
                <th className="p-2.5">{t('products.symbol')}</th>
                <th className="p-2.5">{t('contracts.openingPrice')}</th>
                <th className="p-2.5">{t('contracts.closingPrice')}</th>
                <th className="p-2.5">{t('contracts.source')}</th>
                <th className="p-2.5">{t('contracts.outcome')}</th>
                <th className="p-2.5">{t('contracts.pnl')}</th>
              </tr>
            </thead>
            <tbody>
              {settlements.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-400">
                    {t('contracts.emptySettlements')}
                  </td>
                </tr>
              ) : (
                settlements.map((s) => (
                  <tr key={s.id} className="border-b border-slate-100">
                    <td className="p-2.5 font-mono">#{s.id}</td>
                    <td className="p-2.5">{s.symbol}</td>
                    <td className="p-2.5 font-mono">{s.opening_price}</td>
                    <td className="p-2.5 font-mono">{s.closing_price}</td>
                    <td className="p-2.5">{s.price_source}</td>
                    <td className="p-2.5 uppercase">{s.outcome}</td>
                    <td className="p-2.5 font-mono">{s.pnl_amount}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded border border-slate-200 p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-800">
            {t('contracts.configTitle', { count: orders.length })}
          </h2>
          <p className="text-xs text-slate-500">{t('contracts.configSubtitle')}</p>
        </div>
        <button
          type="button"
          onClick={load}
          className="px-3 py-1.5 bg-[#1890FF] text-white rounded text-xs shrink-0"
        >
          {t('common.refresh')}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#F5F7FA] text-slate-600 border-b border-slate-200">
            <tr>
              <th className="p-2.5">{t('products.symbol')}</th>
              <th className="p-2.5">{t('contracts.type')}</th>
              <th className="p-2.5">{t('contracts.version')}</th>
              <th className="p-2.5">{t('users.maxLeverage')}</th>
              <th className="p-2.5">{t('products.feeRate')}</th>
              <th className="p-2.5">{t('contracts.settlementSource')}</th>
              <th className="p-2.5">{t('common.active')}</th>
            </tr>
          </thead>
          <tbody>
            {contracts.map((c) => (
              <tr key={c.id} className="border-b border-slate-100">
                <td className="p-2.5 font-medium">{c.symbol}</td>
                <td className="p-2.5">{c.contractType}</td>
                <td className="p-2.5 font-mono">v{c.version}</td>
                <td className="p-2.5">{c.maxLeverage}x</td>
                <td className="p-2.5 font-mono">{c.feeRate}</td>
                <td className="p-2.5">{c.settlementSource}</td>
                <td className="p-2.5">{c.isActive ? t('common.yes') : t('common.historical')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ProductRow: React.FC<{
  p: any;
  canEdit: boolean;
  onToggle: (p: any, field: 'tradingEnabled' | 'homepageVisible') => void;
  onSave: (p: any, feeRate: string, minOrderAmount: string) => void;
}> = ({ p, canEdit, onToggle, onSave }) => {
  const { t } = useI18n();
  const [feeRate, setFeeRate] = useState(String(p.feeRate));
  const [minOrder, setMinOrder] = useState(String(p.minOrderAmount));

  return (
    <tr className="border-b border-slate-100">
      <td className="p-2.5 font-medium">{p.symbol}</td>
      <td className="p-2.5 uppercase">{p.category}</td>
      <td className="p-2.5 text-slate-500">{p.provider}</td>
      <td className="p-2.5">
        <input
          type="text"
          value={minOrder}
          onChange={(e) => setMinOrder(e.target.value)}
          className="w-24 px-2 py-1 border border-slate-300 rounded font-mono"
        />
      </td>
      <td className="p-2.5">
        <input
          type="text"
          value={feeRate}
          onChange={(e) => setFeeRate(e.target.value)}
          className="w-24 px-2 py-1 border border-slate-300 rounded font-mono"
        />
      </td>
      <td className="p-2.5">
        <button
          type="button"
          disabled={!canEdit}
          onClick={() => onToggle(p, 'homepageVisible')}
          className={`px-2 py-0.5 rounded text-[11px] disabled:opacity-60 ${
            p.homepageVisible ? 'bg-emerald-50 text-[#13C66B]' : 'bg-slate-100 text-slate-500'
          }`}
        >
          {p.homepageVisible ? t('common.visible') : t('common.hidden')}
        </button>
      </td>
      <td className="p-2.5">
        <button
          type="button"
          disabled={!canEdit}
          onClick={() => onToggle(p, 'tradingEnabled')}
          className={`px-2 py-0.5 rounded text-[11px] disabled:opacity-60 ${
            p.tradingEnabled ? 'bg-emerald-50 text-[#13C66B]' : 'bg-red-50 text-[#FF4D4F]'
          }`}
        >
          {p.tradingEnabled ? t('common.enabled') : t('common.halted')}
        </button>
      </td>
      {canEdit && (
        <td className="p-2.5">
          <button
            type="button"
            onClick={() => onSave(p, feeRate, minOrder)}
            className="px-2.5 py-1 bg-[#1890FF] text-white rounded inline-flex items-center gap-1"
          >
            <Save className="w-3 h-3" /> {t('common.save')}
          </button>
        </td>
      )}
    </tr>
  );
};
