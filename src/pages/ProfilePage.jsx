import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { formatDatetime } from '../utils/helpers';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password && form.password !== form.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const payload = { name: form.name, email: form.email };
      if (form.password) payload.password = form.password;
      const { data } = await api.put('/auth/profile', payload);
      updateUser(data.user);
      toast.success('Profile updated successfully');
      setForm((p) => ({ ...p, password: '', confirm: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-slate-100">Profile</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage your account details</p>
      </div>

      {/* Profile card */}
      <div className="card">
        <div className="flex items-center gap-5 mb-8">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-white font-bold text-4xl shadow-lg">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-slate-800 dark:text-slate-100">{user?.name}</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">{user?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className={`badge text-xs ${user?.role === 'admin' ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>
                {user?.role === 'admin' ? '👑 Admin' : '👤 User'}
              </span>
              <span className="badge bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 text-xs">
                ● Active
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name</label>
              <input name="name" value={form.name} onChange={handleChange} className="input" required />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} className="input" required />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-4">Change Password <span className="font-normal text-slate-400">(leave blank to keep current)</span></p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">New Password</label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} className="input pr-12" placeholder="Min. 6 characters" />
                  <button type="button" onClick={() => setShowPass((p) => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm">
                    {showPass ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>
              <div>
                <label className="label">Confirm New Password</label>
                <input type="password" name="confirm" value={form.confirm} onChange={handleChange} className={`input ${form.confirm && form.confirm !== form.password ? 'border-red-400 focus:ring-red-400' : ''}`} placeholder="Repeat password" />
                {form.confirm && form.confirm !== form.password && (
                  <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={loading} className="btn-primary px-8">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Saving…
                </span>
              ) : '💾 Save Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* Account info */}
      <div className="card">
        <h3 className="font-display font-semibold text-slate-800 dark:text-slate-100 mb-4">Account Info</h3>
        <div className="space-y-3 text-sm">
          {[
            { label: 'User ID', value: user?._id },
            { label: 'Role', value: user?.role === 'admin' ? '👑 Administrator' : '👤 User' },
            { label: 'Member Since', value: formatDatetime(user?.createdAt) },
            { label: 'Last Login', value: formatDatetime(user?.lastLogin) },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
              <span className="text-slate-500 dark:text-slate-400">{label}</span>
              <span className="font-medium text-slate-700 dark:text-slate-300 font-mono text-xs sm:text-sm break-all text-right max-w-[60%]">{value || 'N/A'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
