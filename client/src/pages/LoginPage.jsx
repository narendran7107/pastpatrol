import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import { Logo } from '../components/Logo';
import { DemoBanner } from '../components/DemoBanner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { login, loginAsDemo, isSupabaseClientConfigured } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!form.password || form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: form.email.trim(), password: form.password });
      showToast('Welcome back to PestPatrol!', 'success');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await loginAsDemo();
      showToast('Signed in to PestPatrol Demo Mode.', 'info');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top_left,_#dcf2e4,_#f6fbf7_50%,_#eef8f1)]">
      <div className="w-full max-w-md space-y-5 animate-fade-up">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <Logo size="lg" showTagline />
          </Link>
          <h1 className="mt-5 text-2xl font-extrabold text-forest-950">Welcome Back</h1>
          <p className="mt-1 text-sm text-slate-600">Sign in to manage your home pest protection</p>
        </div>

        <DemoBanner compact />

        <div className="pp-card p-7 space-y-5">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="pp-label" htmlFor="login-email">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  className="pp-input pl-10"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="pp-label" htmlFor="login-password">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type={showPwd ? 'text' : 'password'}
                  className="pp-input pl-10 pr-10"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-forest-700"
                  aria-label="Toggle password visibility"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="pp-btn-primary w-full py-3">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              Sign In
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {!isSupabaseClientConfigured && (
            <>
              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-forest-100" />
                <span className="px-3 text-[11px] font-semibold uppercase text-slate-400">or preview</span>
                <div className="flex-grow border-t border-forest-100" />
              </div>

              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={submitting}
                className="pp-btn-secondary w-full py-2.5"
              >
                <Sparkles className="w-4 h-4 text-forest-600" />
                Continue with Demo Account
              </button>
              <p className="text-[11px] text-center text-slate-500">
                Demo credentials: <code className="bg-forest-50 px-1.5 py-0.5 rounded">demo@pestpatrol.local</code> /{' '}
                <code className="bg-forest-50 px-1.5 py-0.5 rounded">Demo@1234</code>
              </p>
            </>
          )}

          <p className="text-center text-sm text-slate-600 pt-1">
            Don’t have an account?{' '}
            <Link to="/register" className="font-bold text-forest-700 hover:text-forest-900 underline underline-offset-2">
              Get Started
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
