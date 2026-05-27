import { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { timeAgo } from '../utils/helpers';
import ConfirmModal from '../components/common/ConfirmModal';
import ResultEditModal from '../components/results/ResultEditModal';
import FileViewer from '../components/results/FileViewer';
import { SkeletonRow } from '../components/common/Skeleton';

export default function PendingResultsPage() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);

  useEffect(() => { fetchPending(); }, []);

  const fetchPending = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/results/pending');
      setResults(data.results);
    } catch {
      toast.error('Failed to load pending results');
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (id, status) => {
    try {
      await api.put(`/results/${id}/approval`, { approvalStatus: status });
      toast.success(`Result ${status}`);
      fetchPending();
    } catch {
      toast.error('Action failed');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/results/${deleteTarget}`);
      toast.success('Result deleted');
      setDeleteTarget(null);
      fetchPending();
    } catch {
      toast.error('Delete failed');
    }
  };

  const reasonIcon = (reason) => {
    if (reason.includes('percentage')) return '📊';
    if (reason.includes('approval')) return '🔍';
    if (reason.includes('Incomplete')) return '📝';
    return '⚠️';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-slate-100">Pending Results</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Results requiring attention — missing data or awaiting approval
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-semibold text-sm">
          ⏳ {loading ? '…' : results.length} Pending
        </div>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-4 p-5 rounded-2xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
        <span className="text-2xl flex-shrink-0">ℹ️</span>
        <div>
          <p className="font-semibold text-amber-800 dark:text-amber-300 mb-1">Why results appear here</p>
          <ul className="text-sm text-amber-700 dark:text-amber-400 space-y-1">
            <li>• <strong>Missing percentage</strong> — submitted without a percentage value</li>
            <li>• <strong>Pending result status</strong> — result status set to "Pending"</li>
            <li>• <strong>Awaiting approval</strong> — not yet reviewed by an admin</li>
            <li>• <strong>Incomplete data</strong> — required fields missing</li>
          </ul>
          <p className="text-xs text-amber-600 dark:text-amber-500 mt-2">
            Edit the result to add missing information, then approve it to move it to the main list and ranking.
          </p>
        </div>
      </div>

      {/* Cards grid */}
      {loading ? (
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <tbody>{Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}</tbody>
          </table>
        </div>
      ) : results.length === 0 ? (
        <div className="card text-center py-20">
          <div className="text-5xl mb-4">✅</div>
          <h3 className="font-display font-bold text-xl text-slate-800 dark:text-slate-100 mb-2">All caught up!</h3>
          <p className="text-slate-500 dark:text-slate-400">No pending results at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {results.map((r) => (
            <div key={r._id} className="card border-l-4 border-l-amber-400 dark:border-l-amber-500 hover:shadow-md transition-shadow duration-200">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                {/* Avatar + name */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-lg">
                    {r.studentName?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-display font-bold text-slate-800 dark:text-slate-100">{r.studentName}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{r.standard} · {r.schoolName}</p>
                  </div>
                </div>

                {/* Meta grid */}
                <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                  {/* Result status */}
                  <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl px-3 py-2.5">
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1.5">Result</p>
                    <span className={`badge text-xs font-semibold ${
                      r.resultStatus === 'Pass'
                        ? 'badge-approved'
                        : r.resultStatus === 'Fail'
                          ? 'badge-rejected'
                          : 'badge-pending'
                    }`}>
                      {r.resultStatus === 'Pass' ? '✓' : r.resultStatus === 'Fail' ? '✕' : '⏳'} {r.resultStatus}
                    </span>
                  </div>

                  {/* Percentage */}
                  <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl px-3 py-2.5">
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1.5">Percentage</p>
                    {r.percentage !== null && r.percentage !== undefined ? (
                      <p className="font-display font-bold text-primary-600 dark:text-primary-400 text-base leading-tight">
                        {r.percentage}%
                      </p>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                        ⚠ Missing
                      </span>
                    )}
                  </div>

                  {/* Submitted */}
                  <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl px-3 py-2.5">
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1.5">Submitted</p>
                    <p className="text-slate-700 dark:text-slate-300 font-medium text-xs leading-snug">
                      {timeAgo(r.createdAt)}
                    </p>
                  </div>

                  {/* Approval */}
                  <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl px-3 py-2.5">
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1.5">Approval</p>
                    <span className={`badge text-xs font-semibold ${
                      r.approvalStatus === 'approved'
                        ? 'badge-approved'
                        : r.approvalStatus === 'rejected'
                          ? 'badge-rejected'
                          : 'badge-pending'
                    }`}>
                      {r.approvalStatus}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex sm:flex-col items-center justify-end gap-2 flex-shrink-0 flex-wrap sm:flex-nowrap">
                  {/* File preview */}
                  {r.uploadedFile?.url && (
                    <FileViewer uploadedFile={r.uploadedFile} />
                  )}
                  <button
                    onClick={() => handleApproval(r._id, 'approved')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-200 dark:hover:bg-emerald-900/50 transition-colors whitespace-nowrap"
                  >
                    ✓ Approve
                  </button>
                  <button
                    onClick={() => handleApproval(r._id, 'rejected')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors whitespace-nowrap"
                  >
                    ✕ Reject
                  </button>
                  <button
                    onClick={() => setEditTarget(r)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-900/50 transition-colors whitespace-nowrap"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => setDeleteTarget(r._id)}
                    className="flex items-center justify-center w-7 h-7 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-500 transition-colors"
                    title="Delete"
                  >
                    🗑
                  </button>
                </div>
              </div>

              {/* Pending reason badges */}
              {r.pendingReasons?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
                  {r.pendingReasons.map((reason, i) => (
                    <span key={i} className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                      {reasonIcon(reason)} {reason}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Result"
        message="This will permanently delete this pending result."
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      <ResultEditModal
        result={editTarget}
        onClose={() => setEditTarget(null)}
        onSaved={fetchPending}
      />
    </div>
  );
}
