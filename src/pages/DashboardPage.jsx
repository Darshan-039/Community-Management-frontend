import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import api from '../utils/api';
import StatCard from '../components/dashboard/StatCard';
import { SkeletonCard } from '../components/common/Skeleton';
import { formatDate, getStatusColor, timeAgo } from '../utils/helpers';

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const PIE_COLORS = ['#22c55e', '#ef4444', '#f59e0b'];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/results/stats');
      setStats(data.stats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const monthlyChartData = stats?.monthlyData?.map((d) => ({
    name: MONTH_NAMES[d._id.month - 1],
    submissions: d.count,
  })) || [];

  const pieData = stats?.statusBreakdown?.map((d) => ({
    name: d._id,
    value: d.count,
  })) || [];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-slate-100">Dashboard</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Overview of all result submissions</p>
        </div>
        <a href="/submit" target="_blank" rel="noopener noreferrer" className="btn-primary text-sm">
          + Public Submit Link ↗
        </a>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard icon="📋" label="Total Submissions" value={stats?.total ?? 0} color="primary" />
            <StatCard icon="✅" label="Approved" value={stats?.approved ?? 0} color="emerald" />
            <StatCard icon="⏳" label="Pending Review" value={stats?.pending ?? 0} color="amber" />
            <StatCard icon="❌" label="Rejected" value={stats?.rejected ?? 0} color="red" />
          </>
        )}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar chart */}
        <div className="lg:col-span-2 card">
          <h2 className="font-display font-semibold text-slate-800 dark:text-slate-100 mb-5">Monthly Submissions</h2>
          {loading ? (
            <div className="h-52 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-primary-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : monthlyChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthlyChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'var(--tooltip-bg, #fff)', border: '1px solid #e2e8f0', borderRadius: '10px', fontSize: '13px' }}
                />
                <Bar dataKey="submissions" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-slate-400 text-sm">No data yet</div>
          )}
        </div>

        {/* Pie chart */}
        <div className="card">
          <h2 className="font-display font-semibold text-slate-800 dark:text-slate-100 mb-5">Result Status</h2>
          {loading ? (
            <div className="h-52 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-primary-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Legend iconType="circle" iconSize={10} formatter={(v) => <span className="text-xs text-slate-500">{v}</span>} />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '13px' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-slate-400 text-sm">No data yet</div>
          )}
        </div>
      </div>

      {/* Standards breakdown + Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Standards */}
        <div className="card">
          <h2 className="font-display font-semibold text-slate-800 dark:text-slate-100 mb-5">By Standard</h2>
          {loading ? (
            <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-8 rounded-lg" />)}</div>
          ) : stats?.standardsBreakdown?.length > 0 ? (
            <div className="space-y-3">
              {stats.standardsBreakdown.slice(0, 6).map((s) => {
                const pct = Math.round((s.count / stats.total) * 100);
                return (
                  <div key={s._id}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-slate-700 dark:text-slate-300">{s._id}</span>
                      <span className="text-slate-400">{s.count}</span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-primary-500 rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-slate-400 text-sm">No submissions yet</p>
          )}
        </div>

        {/* Recent submissions */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-semibold text-slate-800 dark:text-slate-100">Recent Submissions</h2>
            <Link to="/dashboard/results" className="text-sm text-primary-600 dark:text-primary-400 font-medium hover:underline">View all →</Link>
          </div>
          {loading ? (
            <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}</div>
          ) : stats?.recentSubmissions?.length > 0 ? (
            <div className="space-y-3">
              {stats.recentSubmissions.map((r) => (
                <div key={r._id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {r.studentName?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-slate-800 dark:text-slate-100 truncate">{r.studentName}</p>
                    <p className="text-xs text-slate-400 truncate">{r.standard} · {r.schoolName}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className={`badge text-xs ${r.resultStatus === 'Pass' ? 'badge-approved' : r.resultStatus === 'Fail' ? 'badge-rejected' : 'badge-pending'}`}>
                      {r.resultStatus}
                    </span>
                    <p className="text-xs text-slate-400 mt-1">{timeAgo(r.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-sm">No submissions yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
