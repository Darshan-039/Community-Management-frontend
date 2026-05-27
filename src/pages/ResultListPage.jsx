import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { formatDate, getApprovalBadge, getStatusColor, exportToCSV } from '../utils/helpers';
import Pagination from '../components/common/Pagination';
import ConfirmModal from '../components/common/ConfirmModal';
import ResultEditModal from '../components/results/ResultEditModal';
import FileViewer from '../components/results/FileViewer';
import { SkeletonRow } from '../components/common/Skeleton';
import { useAuth } from '../context/AuthContext';

export default function ResultListPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [results, setResults] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [standards, setStandards] = useState([]);

  const [filters, setFilters] = useState({ search: '', standard: 'all', approvalStatus: 'all', sortBy: 'createdAt', order: 'desc' });
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);

  const fetchResults = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, page, limit: 10 };
      const { data } = await api.get('/results', { params });
      setResults(data.results);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load results');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { fetchResults(); }, [fetchResults]);

  useEffect(() => {
    api.get('/results/standards').then(({ data }) => setStandards(data.standards)).catch(() => {});
  }, []);

  const handleFilterChange = (e) => {
    setFilters((p) => ({ ...p, [e.target.name]: e.target.value }));
    setPage(1);
  };

  const handleApproval = async (id, status) => {
    try {
      await api.put(`/results/${id}/approval`, { approvalStatus: status });
      toast.success(`Result ${status}`);
      fetchResults();
    } catch {
      toast.error('Action failed');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/results/${deleteTarget}`);
      toast.success('Result deleted');
      setDeleteTarget(null);
      fetchResults();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-slate-100">All Results</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{pagination.total} total submissions</p>
        </div>
        <button onClick={() => exportToCSV(results, 'results')} className="btn-secondary text-sm flex items-center gap-2">
          📥 Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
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
          <select name="approvalStatus" value={filters.approvalStatus} onChange={handleFilterChange} className="input text-sm">
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <select name="sortBy" value={`${filters.sortBy}_${filters.order}`} onChange={(e) => {
            const [sortBy, order] = e.target.value.split('_');
            setFilters((p) => ({ ...p, sortBy, order }));
            setPage(1);
          }} className="input text-sm">
            <option value="createdAt_desc">Newest First</option>
            <option value="createdAt_asc">Oldest First</option>
            <option value="percentage_desc">Highest %</option>
            <option value="percentage_asc">Lowest %</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                {['Student', 'Standard', 'M. Number', 'Marks', 'Percentage', 'File', 'Approval', 'Date', 'Actions'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
              ) : results.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-16 text-slate-400">
                    <div className="text-4xl mb-3">📭</div>
                    <p>No results found</p>
                  </td>
                </tr>
              ) : (
                results.map((r) => (
                  <tr key={r._id} className="table-row">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                          {r.studentName?.[0]?.toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-800 dark:text-slate-100 whitespace-nowrap">{r.studentName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">{r.standard}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400 max-w-[140px] truncate">{r.phoneNumber}</td>
                    <td className="px-4 py-3">
                      <span className="badge text-xs">{r.marks}</span>
                    </td>
                    <td className="px-4 py-3">
                      {r.percentage !== null && r.percentage !== undefined ? (
                        <span className="font-semibold text-slate-800 dark:text-slate-100">{r.percentage}%</span>
                      ) : (
                        <span className="text-amber-500 text-xs font-medium">⚠ Missing</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <FileViewer uploadedFile={r.uploadedFile} />
                      {!r.uploadedFile?.filename && (
                        <span className="text-xs text-slate-400 italic">None</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={getApprovalBadge(r.approvalStatus)}>{r.approvalStatus}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-400 whitespace-nowrap text-xs">{formatDate(r.createdAt)}</td>
                    <td className="px-4 py-3">
                      {isAdmin ? (
                        <div className="flex items-center gap-1">
                          {r.approvalStatus !== 'approved' && (
                            <button onClick={() => handleApproval(r._id, 'approved')} title="Approve" className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/30 text-emerald-600 transition-colors text-sm">✓</button>
                          )}
                          {r.approvalStatus !== 'rejected' && (
                            <button onClick={() => handleApproval(r._id, 'rejected')} title="Reject" className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500 transition-colors text-sm">✕</button>
                          )}
                          <button onClick={() => setEditTarget(r)} title="Edit" className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors text-sm">✏️</button>
                          <button onClick={() => setDeleteTarget(r._id)} title="Delete" className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-red-400 transition-colors text-sm">🗑</button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">View only</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination page={pagination.page} pages={pagination.pages} onPageChange={setPage} />

      {/* Modals */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Result"
        message="This will permanently delete the result. This action cannot be undone."
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      <ResultEditModal
        result={editTarget}
        onClose={() => setEditTarget(null)}
        onSaved={fetchResults}
      />
    </div>
  );
}
