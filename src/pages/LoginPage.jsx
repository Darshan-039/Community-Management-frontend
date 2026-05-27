import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login }  = useAuth();
  const navigate   = useNavigate();
  const [form, setForm]       = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-primary-50/30 to-slate-100 dark:from-slate-950 dark:via-primary-950/20 dark:to-slate-900 p-4">
      <div className="w-full max-w-md animate-slide-up">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-xl">C</div>
            <span className="font-display font-bold text-xl text-slate-800 dark:text-white">CommunityResult</span>
          </Link>
          <div className="w-14 h-14 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-3xl mx-auto mb-4">👑</div>
          <h1 className="font-display text-3xl font-bold text-slate-800 dark:text-white mb-2">Admin Login</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            This area is restricted to the administrator only.
          </p>
        </div>

        {/* Form */}
        <div className="card shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Email</label>
              <input
                type="email" name="email" value={form.email}
                onChange={handleChange} required className="input"
                placeholder="admin@example.com" autoComplete="email"
              />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'} name="password"
                  value={form.password} onChange={handleChange} required
                  className="input pr-12" placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm px-1"
                >
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full text-base py-3">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in…
                </span>
              ) : '🔐 Sign In as Admin'}
            </button>
          </form>
        </div>

        {/* Back links — no register link */}
        <div className="flex justify-center gap-6 mt-6 text-sm text-slate-400">
          <Link to="/results" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">📋 View Results</Link>
          <Link to="/submit"  className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">📤 Submit Result</Link>
          <Link to="/"        className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">🏠 Home</Link>
        </div>
      </div>
    </div>
  );
}
