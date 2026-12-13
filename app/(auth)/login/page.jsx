'use client';
import { getSession, signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [authMode, setAuthMode] = useState('password');
  const [otpRequested, setOtpRequested] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const registered = new URLSearchParams(window.location.search).get('registered');
    if (registered) setNotice('Your account is ready. Sign in to continue.');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (authMode === 'otp' && !otpRequested) {
        const response = await fetch('/api/auth/login-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to send a sign-in code.');
        setOtpRequested(true);
        setNotice(data.message);
        return;
      }

      const result = await signIn(authMode === 'otp' ? 'email-otp' : 'credentials', {
        redirect: false,
        email,
        ...(authMode === 'otp' ? { code: otpCode } : { password }),
      });
      if (!result?.ok || result.error) {
        setError(authMode === 'otp' ? 'That code is invalid or expired.' : 'Invalid email or password');
        return;
      }

      const session = await getSession();
      router.replace(session?.user?.role === 'technician' ? '/tech' : '/');
    } catch (err) {
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-14 sm:px-6">
      <div className="w-full max-w-md space-y-7 rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,.08)] sm:p-9">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
            <span className="text-lg font-bold">F</span>
          </div>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-blue-700">Welcome back</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            Sign in to FixFast
          </h2>
          <p className="mt-3 text-sm text-slate-600">
            New to FixFast?{' '}
            <Link
              href="/register"
              className="font-semibold text-blue-700 hover:text-blue-900"
            >
              Create an account
            </Link>
          </p>
        </div>

        {notice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800" role="status">
            {notice}
          </div>
        )}

        {error && (
          <div
            className="rounded-xl border border-rose-200 bg-rose-50 p-4"
            role="alert"
          >
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-red-500"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-slate-700">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 block w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-950 shadow-sm outline-none transition focus:border-blue-500"
                placeholder="you@example.com"
              />
            </div>

            {authMode === 'password' ? <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-slate-700"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 block w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-950 shadow-sm outline-none transition focus:border-blue-500"
                placeholder="••••••••"
              />
            </div> : otpRequested ? (
              <div>
                <label htmlFor="otp" className="block text-sm font-semibold text-slate-700">Email verification code</label>
                <input
                  id="otp"
                  name="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="mt-2 block w-full rounded-xl border border-slate-300 px-4 py-3 text-center text-lg font-semibold tracking-[0.4em] text-slate-950 shadow-sm outline-none focus:border-blue-500"
                  placeholder="000000"
                />
              </div>
            ) : null}
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className={`flex w-full justify-center rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                isLoading ? 'opacity-75 cursor-not-allowed' : ''
              }`}
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Signing in...
                </>
              ) : (
                authMode === 'password' ? 'Sign in' : otpRequested ? 'Verify code & sign in' : 'Send email code'
              )}
            </button>
          </div>
        </form>

        <button
          type="button"
          onClick={() => {
            setAuthMode(authMode === 'password' ? 'otp' : 'password');
            setOtpRequested(false);
            setOtpCode('');
            setError('');
            setNotice('');
          }}
          className="w-full text-center text-sm font-semibold text-blue-700 hover:text-blue-900"
        >
          {authMode === 'password' ? 'Sign in with an email code instead' : 'Use your password instead'}
        </button>
      </div>
    </div>
  );
}