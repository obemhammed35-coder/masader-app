import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  LogOut,
  MailCheck,
  RefreshCw,
} from 'lucide-react';
import type { AuthScreenMode, Language } from '../types';
import type { TranslationDict } from '../lib/i18n';

const HERO_IMAGE = '/src/assets/images/masader_library_desk_1798036832742.jpg';

interface AuthViewProps {
  mode: AuthScreenMode;
  onModeChange: (mode: AuthScreenMode) => void;
  lang: Language;
  onToggleLang: () => void;
  copy: TranslationDict;
  pendingEmail: string;
  signedUpJustNow: boolean;
  hasUnverifiedSession: boolean;
  busy: boolean;
  errorMessage: string;
  infoMessage: string;
  onClearMessages: () => void;
  onLogin: (email: string, password: string) => Promise<void>;
  onSignup: (name: string, email: string, password: string) => Promise<void>;
  onResetPassword: (email: string) => Promise<void>;
  onResendVerification: () => Promise<void>;
  onCheckVerified: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function AuthView({
  mode,
  onModeChange,
  lang,
  onToggleLang,
  copy,
  pendingEmail,
  signedUpJustNow,
  hasUnverifiedSession,
  busy,
  errorMessage,
  infoMessage,
  onClearMessages,
  onLogin,
  onSignup,
  onResetPassword,
  onResendVerification,
  onCheckVerified,
  onSignOut,
}: AuthViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState(pendingEmail || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    if (pendingEmail && !email) {
      setEmail(pendingEmail);
    }
  }, [pendingEmail, email]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const switchMode = (next: AuthScreenMode) => {
    setLocalError('');
    onClearMessages();
    setPassword('');
    setConfirmPassword('');
    onModeChange(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    onClearMessages();

    if (mode === 'login') {
      if (!email.trim() || !password) {
        setLocalError(copy.titleRequiredError);
        return;
      }
      await onLogin(email.trim(), password);
      return;
    }

    if (mode === 'signup') {
      if (!name.trim()) {
        setLocalError(copy.nameRequired);
        return;
      }
      if (password.length < 6) {
        setLocalError(copy.passwordTooShort);
        return;
      }
      if (password !== confirmPassword) {
        setLocalError(copy.passwordMismatch);
        return;
      }
      await onSignup(name.trim(), email.trim(), password);
      return;
    }

    if (mode === 'reset') {
      if (!email.trim()) {
        setLocalError(copy.titleRequiredError);
        return;
      }
      await onResetPassword(email.trim());
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || busy) return;
    setLocalError('');
    await onResendVerification();
    setCooldown(45);
  };

  const activeError = localError || errorMessage;

  return (
    <div className="min-h-screen bg-[#F6F7F8] flex flex-col">
      {/* Top minimal bar */}
      <header className="w-full max-w-[1320px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <div className="w-8 h-8 rounded-lg bg-[#0F5132] text-white flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-[#111827]">
            {copy.brand}
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleLang}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#475467] hover:text-[#111827] bg-white border border-[#E3E6EA] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{copy.toggleLang}</span>
        </button>
      </header>

      {/* Main 2-column balanced auth layout */}
      <main className="flex-1 w-full max-w-[1320px] mx-auto px-6 py-6 lg:py-10 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Editorial visual side */}
          <div className="hidden lg:flex lg:col-span-6 relative rounded-2xl overflow-hidden bg-[#1D2B24] min-h-[580px]">
            {!imageFailed ? (
              <img
                src={HERO_IMAGE}
                alt={copy.authHeroTitle}
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#0F5132] via-[#133A29] to-[#111827]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1711]/90 via-[#0B1711]/45 to-[#0B1711]/15" />

            <div className="relative z-10 mt-auto p-10 text-white">
              <h1 className="font-display text-3xl xl:text-[34px] font-bold leading-snug text-balance">
                {copy.authHeroTitle}
              </h1>
              <p className="mt-3 text-[15px] text-white/85 leading-relaxed max-w-xl">
                {copy.authHeroDesc}
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-white/90 border-t border-white/20 pt-5">
                <li>{copy.authHeroPoint1}</li>
                <li>{copy.authHeroPoint2}</li>
                <li>{copy.authHeroPoint3}</li>
              </ul>
            </div>
          </div>

          {/* Auth form card */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="w-full max-w-[460px] bg-white border border-[#E3E6EA] rounded-2xl p-7 sm:p-9">
              {mode === 'verify' ? (
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#ECF6F0] text-[#0F5132] flex items-center justify-center mb-5">
                    <MailCheck className="w-5 h-5" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#111827]">
                    {copy.verifyTitle}
                  </h2>
                  <p className="mt-2 text-sm text-[#475467] leading-relaxed">
                    {signedUpJustNow
                      ? copy.verifySubtitleAfterSignup
                      : copy.verifySubtitleBlocked}
                  </p>

                  {pendingEmail && (
                    <div className="mt-4 py-2.5 px-3.5 rounded-lg bg-[#F6F7F8] border border-[#E3E6EA] text-sm font-mono text-[#111827] text-center break-all" dir="ltr">
                      {pendingEmail}
                    </div>
                  )}

                  <p className="mt-4 text-sm text-[#667085] leading-relaxed">
                    {copy.verifyInstructions}
                  </p>

                  {activeError && (
                    <div
                      role="alert"
                      className="mt-4 flex items-start gap-2.5 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#B91C1C]"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{activeError}</span>
                    </div>
                  )}

                  {infoMessage && (
                    <div
                      role="status"
                      className="mt-4 flex items-start gap-2.5 p-3 rounded-lg bg-[#ECF6F0] border border-[#C5DFD0] text-sm text-[#0F5132]"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{infoMessage}</span>
                    </div>
                  )}

                  <div className="mt-6 space-y-3">
                    {hasUnverifiedSession ? (
                      <>
                        <button
                          type="button"
                          onClick={onCheckVerified}
                          disabled={busy}
                          className="w-full h-11 px-4 rounded-lg bg-[#0F5132] hover:bg-[#0B3F27] text-white text-sm font-semibold transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
                        >
                          <RefreshCw
                            className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`}
                          />
                          <span>{copy.checkVerifiedBtn}</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleResend}
                          disabled={busy || cooldown > 0}
                          className="w-full h-11 px-4 rounded-lg bg-white hover:bg-[#F6F7F8] border border-[#CBD1D8] text-[#111827] text-sm font-medium transition-colors disabled:opacity-60 tabular-nums"
                        >
                          {cooldown > 0
                            ? `${copy.resendCooldown} ${cooldown}s`
                            : copy.resendVerificationBtn}
                        </button>

                        <button
                          type="button"
                          onClick={onSignOut}
                          disabled={busy}
                          className="w-full h-10 px-4 rounded-lg text-[#475467] hover:text-[#111827] hover:bg-[#F0F2F4] text-sm font-medium transition-colors inline-flex items-center justify-center gap-2"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>{copy.signOutBtn}</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => switchMode('login')}
                        className="w-full h-11 px-4 rounded-lg bg-[#0F5132] hover:bg-[#0B3F27] text-white text-sm font-semibold transition-colors"
                      >
                        {copy.backToLogin}
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  {/* Mobile heading */}
                  <div className="mb-6">
                    <h2 className="font-display text-2xl font-bold text-[#111827]">
                      {mode === 'login'
                        ? copy.loginTitle
                        : mode === 'signup'
                          ? copy.signupTitle
                          : copy.resetTitle}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#667085] leading-relaxed">
                      {mode === 'login'
                        ? copy.loginSubtitle
                        : mode === 'signup'
                          ? copy.signupSubtitle
                          : copy.resetSubtitle}
                    </p>
                  </div>

                  {/* Mode segmented switcher (Login / Sign Up) */}
                  {mode !== 'reset' && (
                    <div className="grid grid-cols-2 gap-1 p-1 bg-[#F0F2F4] rounded-lg mb-6">
                      <button
                        type="button"
                        onClick={() => switchMode('login')}
                        className={`py-2 px-3 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                          mode === 'login'
                            ? 'bg-white text-[#111827] shadow-[0_1px_2px_rgba(17,24,39,0.06)]'
                            : 'text-[#667085] hover:text-[#111827]'
                        }`}
                      >
                        {copy.loginTitle}
                      </button>
                      <button
                        type="button"
                        onClick={() => switchMode('signup')}
                        className={`py-2 px-3 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                          mode === 'signup'
                            ? 'bg-white text-[#111827] shadow-[0_1px_2px_rgba(17,24,39,0.06)]'
                            : 'text-[#667085] hover:text-[#111827]'
                        }`}
                      >
                        {lang === 'ar' ? 'حساب جديد' : 'Sign up'}
                      </button>
                    </div>
                  )}

                  {activeError && (
                    <div
                      role="alert"
                      className="mb-4 flex items-start gap-2.5 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#B91C1C]"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{activeError}</span>
                    </div>
                  )}

                  {infoMessage && (
                    <div
                      role="status"
                      className="mb-4 flex items-start gap-2.5 p-3 rounded-lg bg-[#ECF6F0] border border-[#C5DFD0] text-sm text-[#0F5132]"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{infoMessage}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {mode === 'signup' && (
                      <div>
                        <label
                          htmlFor="auth-name"
                          className="block text-sm font-medium text-[#344054] mb-1.5"
                        >
                          {copy.fullName}
                        </label>
                        <input
                          id="auth-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={copy.fullNamePlaceholder}
                          autoComplete="name"
                          required
                          className="w-full h-11 px-3.5 rounded-lg bg-white border border-[#CBD1D8] text-sm text-[#111827] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
                        />
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="auth-email"
                        className="block text-sm font-medium text-[#344054] mb-1.5"
                      >
                        {copy.email}
                      </label>
                      <input
                        id="auth-email"
                        type="email"
                        dir="ltr"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={copy.emailPlaceholder}
                        autoComplete="email"
                        required
                        className="w-full h-11 px-3.5 rounded-lg bg-white border border-[#CBD1D8] text-sm text-[#111827] placeholder:text-[#98A2B3] text-start focus:outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
                      />
                    </div>

                    {mode !== 'reset' && (
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor="auth-password"
                            className="block text-sm font-medium text-[#344054]"
                          >
                            {copy.password}
                          </label>
                          {mode === 'login' && (
                            <button
                              type="button"
                              onClick={() => switchMode('reset')}
                              className="text-xs font-medium text-[#0F5132] hover:underline"
                            >
                              {copy.forgotPassword}
                            </button>
                          )}
                        </div>
                        <div className="relative">
                          <input
                            id="auth-password"
                            type={showPassword ? 'text' : 'password'}
                            dir="ltr"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={copy.passwordPlaceholder}
                            autoComplete={
                              mode === 'login'
                                ? 'current-password'
                                : 'new-password'
                            }
                            required
                            className="w-full h-11 ps-3.5 pe-10 rounded-lg bg-white border border-[#CBD1D8] text-sm text-[#111827] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            aria-label={
                              showPassword ? 'Hide password' : 'Show password'
                            }
                            className="absolute inset-y-0 end-0 px-3 flex items-center text-[#667085] hover:text-[#111827]"
                          >
                            {showPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {mode === 'signup' && (
                      <div>
                        <label
                          htmlFor="auth-confirm-password"
                          className="block text-sm font-medium text-[#344054] mb-1.5"
                        >
                          {copy.confirmPassword}
                        </label>
                        <input
                          id="auth-confirm-password"
                          type={showPassword ? 'text' : 'password'}
                          dir="ltr"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder={copy.confirmPasswordPlaceholder}
                          autoComplete="new-password"
                          required
                          className="w-full h-11 px-3.5 rounded-lg bg-white border border-[#CBD1D8] text-sm text-[#111827] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#0F5132] focus:ring-2 focus:ring-[#0F5132]/15"
                        />
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full h-11 mt-1 px-4 rounded-lg bg-[#0F5132] hover:bg-[#0B3F27] text-white text-sm font-semibold transition-colors disabled:opacity-60"
                    >
                      {busy
                        ? copy.savingBtn
                        : mode === 'login'
                          ? copy.signInBtn
                          : mode === 'signup'
                            ? copy.signUpBtn
                            : copy.sendResetBtn}
                    </button>
                  </form>

                  <div className="mt-6 pt-5 border-t border-[#E3E6EA] text-center text-sm text-[#667085]">
                    {mode === 'reset' ? (
                      <button
                        type="button"
                        onClick={() => switchMode('login')}
                        className="font-medium text-[#0F5132] hover:underline"
                      >
                        {copy.backToLogin}
                      </button>
                    ) : mode === 'login' ? (
                      <span>
                        {copy.noAccount}{' '}
                        <button
                          type="button"
                          onClick={() => switchMode('signup')}
                          className="font-medium text-[#0F5132] hover:underline"
                        >
                          {copy.createAccountLink}
                        </button>
                      </span>
                    ) : (
                      <span>
                        {copy.haveAccount}{' '}
                        <button
                          type="button"
                          onClick={() => switchMode('login')}
                          className="font-medium text-[#0F5132] hover:underline"
                        >
                          {copy.signInLink}
                        </button>
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
