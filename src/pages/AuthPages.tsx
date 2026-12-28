import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  MailCheck,
  Shield,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AuthMode } from '../types/store';
import { Button, Input, ZexLogo } from '../components/ui/Primitives';

export function AuthPage({ mode }: { mode: AuthMode }) {
  const {
    currentUser,
    isAdmin,
    authReady,
    navigate,
    login,
    loginWithGoogle,
    signup,
    pendingVerifyEmail,
    resetEmail,
    verifyPendingEmail,
    requestPasswordReset,
    notify,
  } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [forgotSent, setForgotSent] = useState(false);

  const resetMessages = () => {
    setFormError('');
    setFieldErrors({});
  };

  useEffect(() => {
    setFormError('');
    setFieldErrors({});
    setForgotSent(false);
  }, [mode]);

  const shouldRedirectAway =
    authReady &&
    !!currentUser &&
    !submitting &&
    !pendingVerifyEmail &&
    (mode === 'login' || mode === 'signup' || mode === 'forgot-password' || mode === 'reset-password');

  useEffect(() => {
    if (!shouldRedirectAway) return;
    if (isAdmin || currentUser?.role === 'admin') {
      navigate({ page: 'admin', tab: 'overview' }, { replace: true });
    } else {
      navigate({ page: 'dashboard', tab: 'overview' }, { replace: true });
    }
  }, [shouldRedirectAway, isAdmin, currentUser?.role, navigate]);

  const passwordScore = (() => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  })();

  const handleGoogle = async () => {
    resetMessages();
    setSubmitting(true);
    const res = await loginWithGoogle();
    if (!res.ok) {
      setSubmitting(false);
      setFormError(res.error || 'Google sign-in failed.');
      return;
    }
    if (res.user?.role === 'admin') {
      navigate({ page: 'admin', tab: 'overview' }, { replace: true });
    } else {
      navigate({ page: 'dashboard', tab: 'overview' }, { replace: true });
    }
    setSubmitting(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    const errs: Record<string, string> = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }
    setSubmitting(true);
    const res = await login(email, password);
    if (!res.ok) {
      setSubmitting(false);
      setFormError(res.error || 'Could not sign in.');
      return;
    }
    if (res.user?.role === 'admin') {
      navigate({ page: 'admin', tab: 'overview' }, { replace: true });
    } else {
      navigate({ page: 'dashboard', tab: 'overview' }, { replace: true });
    }
    setSubmitting(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    const errs: Record<string, string> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (password.length < 8) {
      errs.password = 'Password must be at least 8 characters.';
    }
    if (!agreeTerms) {
      errs.agreeTerms = 'Please accept the Terms of Service to continue.';
    }
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }
    const emailPrefix = email.trim().split('@')[0] || 'developer';
    const safeFullName = emailPrefix.length >= 2 ? emailPrefix.slice(0, 80) : `${emailPrefix} Dev`;
    const cleanHandle = emailPrefix.replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 20) || 'developer';
    setSubmitting(true);
    const res = await signup({
      fullName: safeFullName,
      username: cleanHandle.length >= 3 ? cleanHandle : `${cleanHandle}_dev`,
      email: email.trim(),
      password,
    });
    if (!res.ok) {
      setSubmitting(false);
      setFormError(res.error || 'Unable to create account.');
      return;
    }
    navigate({ page: 'auth', mode: 'verify-email' }, { replace: true });
    setSubmitting(false);
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFieldErrors({ email: 'Please enter a valid email address.' });
      return;
    }
    setSubmitting(true);
    const res = await requestPasswordReset(email);
    setSubmitting(false);
    if (!res.ok) {
      setFormError(res.error || 'Unable to send reset email.');
      return;
    }
    setForgotSent(true);
  };

  if (!authReady || shouldRedirectAway) {
    return (
      <div className="min-h-screen bg-[#F5F6FC] dark:bg-[#0D1022] flex flex-col items-center justify-center gap-3 p-6">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#3949AB] dark:border-[#6C7CFF] border-t-transparent" />
        <p className="text-xs font-medium text-[#747B96] dark:text-[#9CA3C4]">
          {shouldRedirectAway ? 'Redirecting to your account...' : 'Checking authentication status...'}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F6FC] dark:bg-[#0D1022] flex flex-col lg:grid lg:grid-cols-12">
      <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#171B3B] p-10 text-white">
        <div>
          <button type="button" onClick={() => navigate({ page: 'home' })} className="cursor-pointer">
            <ZexLogo dark size="lg" />
          </button>
          <h2 className="mt-12 font-[var(--font-display)] text-3xl font-extrabold leading-tight tracking-tight text-white">
            Publish Android apps for free on Zex Store.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#B7BBD8] max-w-sm">
            Visitors can browse and download APK files without creating an account. Sign in to upload releases, track downloads, and manage updates.
          </p>
        </div>

        <div className="space-y-3 border-t border-white/10 pt-6 text-xs text-[#B7BBD8]">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 text-[#6C7CFF] shrink-0" />
            <span>Free publishing and zero mandatory subscriptions.</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Shield className="mt-0.5 h-4 w-4 text-[#6C7CFF] shrink-0" />
            <span>Secured with Firebase Authentication and Firestore rules.</span>
          </div>
        </div>
      </aside>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-8 lg:col-span-7">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-between lg:justify-end">
            <button type="button" onClick={() => navigate({ page: 'home' })} className="lg:hidden cursor-pointer">
              <ZexLogo />
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#747B96] hover:text-[#171B3B] dark:text-[#9CA3C4] dark:hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Zex Store
            </button>
          </div>

          <div className="rounded-2xl border border-[#E5E8F2] bg-white p-6 sm:p-8 shadow-sm dark:border-[#24294A] dark:bg-[#141830]">
            {formError && (
              <div className="mb-4 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C] dark:border-[#7F1D1D] dark:bg-[#450A0A]/50 dark:text-[#FCA5A5]">
                {formError}
              </div>
            )}

            {mode === 'login' && (
              <form onSubmit={handleLogin} noValidate className="space-y-4">
                <div>
                  <h1 className="font-[var(--font-display)] text-2xl font-bold text-[#171B3B] dark:text-[#EEF0FA]">
                    Developer Login
                  </h1>
                  <p className="mt-1 text-xs text-[#747B96] dark:text-[#9CA3C4]">
                    Sign in to publish and manage your Android APKs.
                  </p>
                </div>

                <Input
                  label="Email"
                  type="email"
                  autoComplete="email"
                  placeholder="developer@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={fieldErrors.email}
                />

                <div className="relative">
                  <Input
                    label="Password"
                    type={showPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={fieldErrors.password}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-[34px] text-[#747B96] hover:text-[#171B3B] cursor-pointer"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                <div className="flex justify-end text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      resetMessages();
                      navigate({ page: 'auth', mode: 'forgot-password' });
                    }}
                    className="font-medium text-[#3949AB] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                  {submitting ? 'Signing in...' : 'Login'}
                </Button>

                <p className="text-center text-xs text-[#747B96]">
                  Need a developer account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      resetMessages();
                      navigate({ page: 'auth', mode: 'signup' });
                    }}
                    className="font-semibold text-[#3949AB] hover:underline cursor-pointer"
                  >
                    Sign up free
                  </button>
                </p>
              </form>
            )}

            {mode === 'signup' && (
              <form onSubmit={handleSignup} noValidate className="space-y-3.5">
                <div>
                  <h1 className="font-[var(--font-display)] text-2xl font-bold text-[#171B3B] dark:text-[#EEF0FA]">
                    Developer Signup
                  </h1>
                  <p className="mt-1 text-xs text-[#747B96] dark:text-[#9CA3C4]">
                    Create your free Zex Store publishing account.
                  </p>
                </div>

                <Input
                  label="Email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={fieldErrors.email}
                />

                <div className="relative">
                  <Input
                    label="Password"
                    type={showPass ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={fieldErrors.password}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-[34px] text-[#747B96] cursor-pointer"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  {password.length > 0 && (
                    <div className="mt-1.5 flex items-center gap-1">
                      {[1, 2, 3, 4].map((s) => (
                        <div
                          key={s}
                          className={`h-1 flex-1 rounded-full ${
                            s <= passwordScore ? (passwordScore >= 3 ? 'bg-[#16A34A]' : 'bg-[#D97706]') : 'bg-[#E5E8F2]'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="flex items-start gap-2 text-xs text-[#747B96] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                      className="mt-0.5 accent-[#3949AB]"
                    />
                    <span>I agree to the Zex Store Terms of Service and Privacy Policy.</span>
                  </label>
                  {fieldErrors.agreeTerms && (
                    <p className="mt-1 text-xs text-[#DC2626]">{fieldErrors.agreeTerms}</p>
                  )}
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                  {submitting ? 'Creating account...' : 'Create Account'}
                </Button>

                <p className="text-center text-xs text-[#747B96]">
                  Already registered?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      resetMessages();
                      navigate({ page: 'auth', mode: 'login' });
                    }}
                    className="font-semibold text-[#3949AB] hover:underline cursor-pointer"
                  >
                    Login
                  </button>
                </p>
              </form>
            )}

            {(mode === 'login' || mode === 'signup') && (
              <div className="mt-5">
                <div className="mb-4 flex items-center gap-3 text-[11px] text-[#747B96] dark:text-[#9CA3C4]">
                  <div className="h-px flex-1 bg-[#E5E8F2] dark:bg-[#24294A]" />
                  <span>or</span>
                  <div className="h-px flex-1 bg-[#E5E8F2] dark:bg-[#24294A]" />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full h-11"
                  onClick={handleGoogle}
                  disabled={submitting}
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
                    <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
                  </svg>
                  Continue with Google
                </Button>
              </div>
            )}

            {mode === 'verify-email' && (
              <div className="space-y-4 text-center py-2">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5F6FC] text-[#3949AB]">
                  <MailCheck className="h-6 w-6" />
                </div>
                <h1 className="font-[var(--font-display)] text-2xl font-bold text-[#171B3B]">
                  Verify your email
                </h1>
                <p className="text-sm text-[#747B96]">
                  Click the verification link sent to{' '}
                  <strong className="text-[#171B3B]">{pendingVerifyEmail || 'your inbox'}</strong>, then tap below.
                </p>
                <Button className="w-full" size="lg" onClick={verifyPendingEmail}>
                  I Have Verified My Email
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            )}

            {mode === 'forgot-password' && (
              <form onSubmit={handleForgot} className="space-y-4">
                <div className="flex items-center gap-3">
                  <KeyRound className="h-5 w-5 text-[#3949AB]" />
                  <h1 className="font-[var(--font-display)] text-xl font-bold text-[#171B3B]">
                    Forgot Password
                  </h1>
                </div>
                {forgotSent ? (
                  <div className="rounded-xl border border-[#BBF7D0] bg-[#ECFDF5] p-4 text-xs text-[#15803D]">
                    Password reset email sent to <strong>{resetEmail || email}</strong>. Open the link in your inbox to set a new password.
                  </div>
                ) : (
                  <>
                    <Input
                      label="Email address"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      error={fieldErrors.email}
                    />
                    <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                      {submitting ? 'Sending...' : 'Send Reset Link'}
                    </Button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => navigate({ page: 'auth', mode: 'login' })}
                  className="w-full text-center text-xs font-semibold text-[#3949AB] hover:underline cursor-pointer"
                >
                  Back to Login
                </button>
              </form>
            )}

            {mode === 'reset-password' && (
              <div className="space-y-4 text-center py-2">
                <p className="text-sm text-[#747B96]">
                  Use the secure link sent to your email address by Firebase Authentication to finish resetting your password.
                </p>
                <Button
                  className="w-full"
                  onClick={() => {
                    notify('info', 'Returning to login');
                    navigate({ page: 'auth', mode: 'login' });
                  }}
                >
                  Return to Login
                </Button>
              </div>
            )}

            {mode === 'verify-success' && (
              <div className="space-y-4 text-center py-4">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#16A34A]" />
                <h1 className="font-[var(--font-display)] text-2xl font-bold text-[#171B3B]">
                  Email Verified
                </h1>
                <p className="text-sm text-[#747B96]">
                  Your Zex Store developer account is verified and ready to publish APKs.
                </p>
                <Button
                  className="w-full"
                  onClick={() => navigate({ page: 'dashboard', tab: 'upload' }, { replace: true })}
                >
                  Upload New App
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
