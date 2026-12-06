import React, { useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { adminApi, setAdminToken } from '../services/adminApi';
import type { AdminUser } from '../types/admin';
import { useI18n } from '../i18n/I18nContext';
import { LanguageSelector } from './LanguageSelector';

interface LoginPageProps {
  initialized: boolean | null;
  dbError?: string | null;
  onAuthenticated: (admin: AdminUser) => void;
  onSetupComplete: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  initialized,
  dbError,
  onAuthenticated,
  onSetupComplete,
}) => {
  const { t } = useI18n();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [requiresTwoFactor, setRequiresTwoFactor] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError(t('auth.passwordMismatch'));
      return;
    }
    setLoading(true);
    try {
      await adminApi('/api/admin/auth/setup', {
        method: 'POST',
        auth: false,
        body: { username, email, password },
      });
      setSuccessMsg(t('auth.setupSuccess'));
      setPassword('');
      setConfirmPassword('');
      onSetupComplete();
    } catch (err: any) {
      setError(err.message || 'Failed to initialize Super Administrator.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await adminApi<{ token: string; administrator: AdminUser }>(
        '/api/admin/auth/login',
        {
          method: 'POST',
          auth: false,
          body: { username, password, totpCode: totpCode || undefined },
        }
      );
      setAdminToken(data.token);
      onAuthenticated(data.administrator);
    } catch (err: any) {
      if (err.message?.toLowerCase().includes('two-factor')) {
        setRequiresTwoFactor(true);
      }
      setError(err.message || 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#2F4054] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-[#1E2B3B] px-6 py-4 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-[#1890FF] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base font-semibold truncate">{t('auth.title')}</h1>
              <p className="text-xs text-slate-300 truncate">
                {initialized === false ? t('auth.setupSubtitle') : t('auth.loginSubtitle')}
              </p>
            </div>
          </div>
          <LanguageSelector variant="dark" />
        </div>

        <div className="p-6">
          {dbError && (
            <div className="mb-4 p-3 rounded bg-amber-50 border border-amber-200 text-amber-800 text-xs">
              <strong>{t('auth.dbNotice')}</strong> {dbError}
            </div>
          )}
          {error && (
            <div className="mb-4 p-3 rounded bg-red-50 border border-red-200 text-[#FF4D4F] text-sm">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="mb-4 p-3 rounded bg-emerald-50 border border-emerald-200 text-[#13C66B] text-sm">
              {successMsg}
            </div>
          )}

          {initialized === false ? (
            <form onSubmit={handleSetup} className="space-y-4">
              <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded border border-slate-200">
                {t('auth.setupInfo')}
              </p>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t('auth.superAdminUsername')}
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={t('auth.usernamePlaceholderSetup')}
                  className="w-full px-3 py-2 border border-slate-300 rounded text-sm focus:outline-none focus:border-[#1890FF]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t('auth.email')}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full px-3 py-2 border border-slate-300 rounded text-sm focus:outline-none focus:border-[#1890FF]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t('auth.passwordMin')}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 pr-10 border border-slate-300 rounded text-sm focus:outline-none focus:border-[#1890FF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                    aria-label={t('auth.togglePassword')}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t('auth.confirmPassword')}
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded text-sm focus:outline-none focus:border-[#1890FF]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#1890FF] hover:bg-blue-600 text-white font-medium rounded text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <UserCheck className="w-4 h-4" />
                {loading ? t('auth.initializing') : t('auth.initButton')}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t('auth.username')}
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={t('auth.usernamePlaceholder')}
                  className="w-full px-3 py-2 border border-slate-300 rounded text-sm focus:outline-none focus:border-[#1890FF]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t('auth.password')}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('auth.passwordPlaceholder')}
                    className="w-full px-3 py-2 pr-10 border border-slate-300 rounded text-sm focus:outline-none focus:border-[#1890FF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                    aria-label={t('auth.togglePassword')}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              {requiresTwoFactor && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    {t('auth.twoFactor')}
                  </label>
                  <input
                    type="text"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    placeholder={t('auth.twoFactorPlaceholder')}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-sm focus:outline-none focus:border-[#1890FF]"
                  />
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#1890FF] hover:bg-blue-600 text-white font-medium rounded text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Lock className="w-4 h-4" />
                {loading ? t('auth.signingIn') : t('auth.signIn')}
              </button>
              <p className="text-[11px] text-slate-500 text-center">{t('auth.noPublicReg')}</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
