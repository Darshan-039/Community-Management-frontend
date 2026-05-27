import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-primary-50/30 to-slate-100 dark:from-slate-950 dark:via-primary-950/20 dark:to-slate-900">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 lg:px-16 py-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-xl shadow-sm">
            C
          </div>
          <span className="font-display font-bold text-xl text-slate-800 dark:text-slate-100">CommunityResult</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={toggleTheme} className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            {isDark ? '☀️' : '🌙'}
          </button>
          <Link to="/results" className="btn-secondary text-sm py-2">📋 View Results</Link>
          {user ? (
            user.role === 'admin'
              ? <Link to="/dashboard" className="btn-primary text-sm">Admin Dashboard →</Link>
              : <Link to="/results" className="btn-primary text-sm">View Results →</Link>
          ) : (
            <Link to="/login" className="btn-primary text-sm">Admin Login</Link>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 lg:px-16 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 text-sm font-semibold mb-8">
          <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
          Community-Powered Result Tracking
        </div>
        <h1 className="font-display text-5xl lg:text-7xl font-extrabold text-slate-900 dark:text-white mb-6 leading-tight">
          Manage Results<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-accent-500">
            Effortlessly
          </span>
        </h1>
        <p className="text-lg lg:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-10 font-body">
          Submit your result publicly. Browse everyone's results without an account. Only the admin manages approvals and rankings.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/submit" className="btn-primary text-lg px-8 py-4">
            📤 Submit Your Result
          </Link>
          <Link to="/results" className="btn-secondary text-lg px-8 py-4">
            📋 Browse All Results
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 lg:px-16 pb-24">
        <h2 className="font-display text-3xl font-bold text-center text-slate-800 dark:text-slate-100 mb-10">How it works</h2>
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              icon: '📤',
              title: 'Anyone Submits',
              desc: 'No login required. Fill in name, class, school, percentage and result — takes 30 seconds.',
              color: 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400',
            },
            {
              step: '02',
              icon: '👁️',
              title: 'Everyone Views',
              desc: 'The full results board is publicly visible. Search by name, filter by class, sort by percentage.',
              color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400',
            },
            {
              step: '03',
              icon: '👑',
              title: 'Admin Manages',
              desc: 'The admin reviews, approves or rejects submissions and sets the top 3 ranking with drag & drop.',
              color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
            },
          ].map((f) => (
            <div key={f.step} className="card hover:shadow-md transition-shadow duration-300">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl mb-4 ${f.color}`}>
                {f.icon}
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Step {f.step}</p>
              <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100 mb-2">{f.title}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Access summary */}
      <section className="px-6 lg:px-16 pb-24">
        <div className="max-w-3xl mx-auto card shadow-xl">
          <h2 className="font-display font-bold text-xl text-slate-800 dark:text-slate-100 mb-5">Who can do what</h2>
          <div className="space-y-3 text-sm">
            {[
              { who: 'Anyone (public)', actions: ['Submit a result', 'View the full results board', 'See top 3 rankings', 'Export results to CSV'], icon: '🌐' },
              { who: 'Admin only', actions: ['Approve or reject submissions', 'Edit result details', 'Delete results', 'Rearrange top 3 with drag & drop', 'View pending / incomplete results'], icon: '👑' },
            ].map((row) => (
              <div key={row.who} className="flex gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <span className="text-2xl flex-shrink-0">{row.icon}</span>
                <div>
                  <p className="font-semibold text-slate-700 dark:text-slate-200 mb-1">{row.who}</p>
                  <ul className="space-y-0.5">
                    {row.actions.map((a) => (
                      <li key={a} className="text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <span className="text-emerald-500">✓</span> {a}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 lg:px-16 pb-24 text-center">
        <div className="max-w-2xl mx-auto bg-gradient-to-br from-primary-600 to-primary-800 rounded-3xl p-12 text-white shadow-2xl">
          <h2 className="font-display text-3xl font-bold mb-4">Ready?</h2>
          <p className="text-primary-200 mb-8">Submit your result now — no account needed.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/submit" className="bg-white text-primary-700 font-bold px-8 py-3 rounded-xl hover:bg-primary-50 transition-colors inline-block">
              📤 Submit Result
            </Link>
            <Link to="/results" className="bg-primary-500/50 text-white font-bold px-8 py-3 rounded-xl hover:bg-primary-500/70 transition-colors inline-block border border-primary-400">
              📋 View Results
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 px-6 lg:px-16 py-6 text-center text-sm text-slate-400">
        <div className="flex items-center justify-center gap-6 mb-3">
          <Link to="/results" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Results Board</Link>
          <Link to="/submit" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Submit</Link>
          <Link to="/login" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Admin Login</Link>
        </div>
        © {new Date().getFullYear()} CommunityResult Tool
      </footer>
    </div>
  );
}
