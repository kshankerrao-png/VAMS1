import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Lock, User } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { errorMessage } from '../lib/api';
import { Alert, Input } from '../components/ui';

const DEMO_ACCOUNTS = [
  { username: 'peshi', password: 'Peshi@123456', label: 'Peshi Staff', detail: 'Intake & register' },
  { username: 'secretary', password: 'Secretary@123', label: 'Secretary, T,R&B', detail: 'Review & approve' },
  { username: 'admin', password: 'Admin@123456', label: 'Administrator', detail: 'Users & configuration' },
];

export function LoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from && from !== '/login' ? from : '/'} replace />;
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(username, password);
      navigate('/', { replace: true });
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#0b2a5b]">
      <img
        src="/login-bg.jpg"
        alt="Dr. B. R. Ambedkar Telangana State Secretariat, Hyderabad"
        className="absolute inset-0 h-full w-full object-cover object-[center_35%]"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0b2e68]/85 via-[#0c3a82]/65 to-[#061a43]/90" />

      <div className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-8 sm:px-6">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-white/20 md:grid-cols-2 lg:grid-cols-[1.05fr_1fr]">
          <section className="flex flex-col items-center justify-center bg-gradient-to-br from-[#eef6ff] via-[#e7f2ff] to-[#d8e8fc] px-6 py-8 text-center sm:px-10 md:py-12">
            <p className="text-[10px] font-bold uppercase leading-relaxed tracking-[0.16em] text-[#1b62c9] sm:text-[11px]">
              e-Governance Initiative
              <br />
              by ITE&amp;C Department
            </p>
            <img
              src="/logo.png"
              alt="Government of Telangana emblem"
              className="mt-5 size-20 shrink-0 object-contain sm:size-24"
            />
            <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-[#1565d8] sm:text-3xl">
              Visitor Management
              <br className="hidden sm:block" /> System
            </h1>
            <span className="mt-3 block h-1 w-10 rounded-full bg-[#1565d8]" />
            <p className="mt-4 text-sm font-bold text-slate-800">Telangana Secretariat</p>
            <p className="mt-0.5 text-xs text-slate-600">Government of Telangana</p>
            <p className="mt-8 text-[10px] text-slate-500">Designed &amp; Developed by ITE&amp;C Department</p>
          </section>

          <section className="flex flex-col justify-center bg-white px-6 py-8 sm:px-10 md:py-12 lg:px-14">
            <div className="mx-auto w-full max-w-sm">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">Sign In</h2>
              <p className="mt-1 text-sm text-slate-500">
                Use your department-issued credentials to continue.
              </p>
              <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1565d8] lg:hidden">
                Visitors Appointment Management System
              </p>

              <form onSubmit={submit} className="mt-6 space-y-4">
                {error ? <Alert tone="error">{error}</Alert> : null}

                <div>
                  <label
                    htmlFor="username"
                    className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.1em] text-slate-600"
                  >
                    Username <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="username"
                      name="username"
                      autoComplete="username"
                      className="h-11 pl-10"
                      placeholder="Enter your username"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.1em] text-slate-600"
                  >
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      className="h-11 pl-10 pr-10"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-1 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1565d8] text-sm font-bold uppercase tracking-[0.12em] text-white shadow-lg shadow-blue-900/20 transition hover:bg-[#0f52b8] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
                  {submitting ? 'Signing in...' : 'Sign In'}
                </button>
              </form>

              <details className="mt-6 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5">
                <summary className="cursor-pointer text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                  Demo accounts
                </summary>
                <div className="mt-2 space-y-1">
                  {DEMO_ACCOUNTS.map((account) => (
                    <button
                      key={account.username}
                      type="button"
                      onClick={() => {
                        setUsername(account.username);
                        setPassword(account.password);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left transition hover:bg-white"
                    >
                      <span>
                        <span className="block text-xs font-semibold text-slate-700">{account.label}</span>
                        <span className="block text-[10px] text-slate-400">{account.detail}</span>
                      </span>
                      <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 ring-1 ring-slate-200">
                        {account.username}
                      </span>
                    </button>
                  ))}
                </div>
              </details>

              <p className="mt-5 text-center text-[11px] text-slate-400">
                Sessions expire after 30 minutes of inactivity. All sign-ins are recorded in the audit log.
              </p>
            </div>
          </section>
        </div>

        <p className="relative mt-4 max-w-xl text-center text-[10px] leading-relaxed text-white/60">
          Background photo:{' '}
          <a
            href="https://commons.wikimedia.org/wiki/File:Dr.B.R._Ambedkar_Telangana_State_Secretariat_Hyderabad_(55289).jpg"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-white"
          >
            Kavali Chandrakanth KCK, Wikimedia Commons
          </a>
          , CC BY-SA 4.0
        </p>
      </div>
    </div>
  );
}
