import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { formatDate, getStatusColor, exportToCSV } from '../utils/helpers';
import Pagination from '../components/common/Pagination';
import { useTheme } from '../context/ThemeContext';

export default function PublicResultsPage() {
  const { isDark, toggleTheme } = useTheme();
  const [results, setResults] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [standards, setStandards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [top3, setTop3] = useState([]);

  const [filters, setFilters] = useState({
    search: '', standard: 'all', sortBy: 'percentage', order: 'desc',
  });
  const [page, setPage] = useState(1);

  const fetchResults = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, approvalStatus: 'approved', page, limit: 12 };
      const { data } = await api.get('/results', { params });
      setResults(data.results);
      setPagination(data.pagination);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { fetchResults(); }, [fetchResults]);

  useEffect(() => {
    api.get('/results/standards').then(({ data }) => setStandards(data.standards)).catch(() => {});
    api.get('/results/top3').then(({ data }) => setTop3(data.results)).catch(() => {});
  }, []);

  const handleFilterChange = (e) => {
    setFilters((p) => ({ ...p, [e.target.name]: e.target.value }));
    setPage(1);
  };

  const MEDAL = { 0: '🥇', 1: '🥈', 2: '🥉' };
  const MEDAL_GRADIENT = {
    0: 'from-amber-400 to-orange-500',
    1: 'from-slate-400 to-slate-500',
    2: 'from-amber-600 to-amber-800',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-primary-50/20 to-slate-100 dark:from-slate-950 dark:via-primary-950/10 dark:to-slate-900">
      {/* Nav */}
      <nav className="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b border-slate-200/60 dark:border-slate-800/60">
        <div className="max-w-6xl mx-auto px-4 lg:px-8 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold">C</div>
            <span className="font-display font-bold text-slate-800 dark:text-white">CommunityResult</span>
          </Link>
          <div className="flex items-center gap-3">
            <button onClick={toggleTheme} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500">
              {isDark ? '☀️' : '🌙'}
            </button>
            <Link to="/submit" className="btn-primary text-sm py-2">📤 Submit Result</Link>
            <Link to="/login" className="btn-secondary text-sm py-2">Login</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 lg:px-8 py-10 space-y-10">

        {/* Hero */}
        <div className="text-center">
          <h1 className="font-display text-4xl font-extrabold text-slate-800 dark:text-white mb-3">
            Community Results Board
          </h1>
          <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            Browse all approved student results. Use the filters to search by name, class or school.
          </p>
        </div>

        {/* Top 3 Rankers */}
        {top3.length > 0 && (
          <div>
            <h2 className="font-display font-bold text-xl text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
              🏆 Top Rankers
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {top3.map((r, i) => (
                <div
                  key={r._id}
                  className={`rounded-2xl p-6 text-white bg-gradient-to-br ${MEDAL_GRADIENT[i]} shadow-lg`}
                >
                  <div className="text-4xl mb-3">{MEDAL[i]}</div>
                  <p className="font-display font-bold text-xl leading-tight mb-1">{r.studentName}</p>
                  <p className="text-sm opacity-80 mb-3">{r.standard} · {r.schoolName}</p>
                  <div className="bg-white/20 rounded-xl px-4 py-2 text-center">
                    <p className="font-display font-bold text-3xl">{r.percentage}%</p>
                    <p className="text-xs opacity-75 mt-0.5">{r.resultStatus}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="card p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="🔍 Search student or school…"
              className="input text-sm"
            />
            <select name="standard" value={filters.standard} onChange={handleFilterChange} className="input text-sm">
              <option value="all">All Standards</option>
              {standards.map((s) => <option key={s}>{s}</option>)}
            </select>
            <select
              value={`${filters.sortBy}_${filters.order}`}
              onChange={(e) => {
                const [sortBy, order] = e.target.value.split('_');
                setFilters((p) => ({ ...p, sortBy, order }));
                setPage(1);
              }}
              className="input text-sm"
            >
              <option value="percentage_desc">Highest % First</option>
              <option value="percentage_asc">Lowest % First</option>
              <option value="createdAt_desc">Newest First</option>
              <option value="createdAt_asc">Oldest First</option>
            </select>
          </div>
        </div>

        {/* Count + Export */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{pagination.total}</span> approved results
          </p>
          <button
            onClick={() => exportToCSV(results, 'community-results')}
            className="btn-secondary text-sm py-2"
          >
            📥 Export CSV
          </button>
        </div>

        {/* Results grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="skeleton h-40 rounded-2xl" />
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="card text-center py-20">
            <div className="text-5xl mb-4">📭</div>
            <h3 className="font-display font-bold text-xl text-slate-800 dark:text-slate-100 mb-2">No results found</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Try adjusting your search filters, or{' '}
              <Link to="/submit" className="text-primary-600 dark:text-primary-400 hover:underline">submit a result</Link>.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map((r) => (
              <div key={r._id} className="card hover:shadow-md transition-shadow duration-200 flex flex-col gap-3">
                {/* Avatar + name */}
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                    {r.studentName?.[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-display font-bold text-slate-800 dark:text-slate-100 truncate">{r.studentName}</p>
                    <p className="text-xs text-slate-400 truncate">{r.standard} · {r.schoolName}</p>
                  </div>
                </div>

                {/* Stats row */}
                <div className="flex items-center gap-3 pt-1 border-t border-slate-100 dark:border-slate-800">
                  {/* Percentage */}
                  <div className="flex-1 text-center">
                    {r.percentage !== null && r.percentage !== undefined ? (
                      <>
                        <p className="font-display font-extrabold text-2xl text-primary-600 dark:text-primary-400">{r.percentage}%</p>
                        <p className="text-xs text-slate-400">Percentage</p>
                      </>
                    ) : (
                      <>
                        <p className="font-semibold text-amber-500 text-sm">⚠ N/A</p>
                        <p className="text-xs text-slate-400">Percentage</p>
                      </>
                    )}
                  </div>

                  <div className="w-px h-10 bg-slate-100 dark:bg-slate-800" />

                  {/* Result status */}
                  <div className="flex-1 text-center">
                    <span className={`badge text-xs ${getStatusColor(r.resultStatus)}`}>{r.resultStatus}</span>
                    <p className="text-xs text-slate-400 mt-1">Result</p>
                  </div>

                  {/* Rank badge if applicable */}
                  {r.rank && (
                    <>
                      <div className="w-px h-10 bg-slate-100 dark:bg-slate-800" />
                      <div className="flex-1 text-center">
                        <p className="text-xl">{MEDAL[r.rank - 1] || `#${r.rank}`}</p>
                        <p className="text-xs text-slate-400">Rank</p>
                      </div>
                    </>
                  )}
                </div>

                {/* Date */}
                <p className="text-xs text-slate-400 text-right">{formatDate(r.createdAt)}</p>
              </div>
            ))}
          </div>
        )}

        <Pagination page={pagination.page} pages={pagination.pages} onPageChange={setPage} />

        {/* Footer CTA */}
        <div className="text-center py-8 border-t border-slate-200 dark:border-slate-800">
          <p className="text-slate-500 dark:text-slate-400 mb-4">Want to add your result to this board?</p>
          <Link to="/submit" className="btn-primary px-8">📤 Submit Your Result</Link>
        </div>
      </div>
    </div>
  );
}
