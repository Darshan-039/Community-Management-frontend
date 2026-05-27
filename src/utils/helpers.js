// ─── Date helpers using native JS (no date-fns dependency) ──────────────────

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export const formatDate = (date) => {
  if (!date) return 'N/A';
  const d = new Date(date);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

export const formatDatetime = (date) => {
  if (!date) return 'N/A';
  const d = new Date(date);
  const h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${h12}:${m} ${ampm}`;
};

export const timeAgo = (date) => {
  if (!date) return 'N/A';
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
  if (seconds < 60)   return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 86400)}d ago`;
  if (seconds < 31536000) return `${Math.floor(seconds / 2592000)}mo ago`;
  return `${Math.floor(seconds / 31536000)}y ago`;
};

// ─── Badge / color helpers ───────────────────────────────────────────────────

export const getApprovalBadge = (status) => {
  const map = {
    approved: 'badge-approved',
    rejected: 'badge-rejected',
    pending:  'badge-pending',
  };
  return map[status] || 'badge-pending';
};

export const getStatusColor = (status) => {
  const map = {
    Pass:    'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 dark:text-emerald-400',
    Fail:    'text-red-600 bg-red-50 dark:bg-red-900/30 dark:text-red-400',
    Pending: 'text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-400',
  };
  return map[status] || 'text-slate-600 bg-slate-100';
};

export const getRankLabel = (rank) => {
  const map = { 1: '🥇', 2: '🥈', 3: '🥉' };
  return map[rank] || rank;
};

// ─── CSV export ──────────────────────────────────────────────────────────────

export const exportToCSV = (data, filename = 'results') => {
  if (!data.length) return;
  const headers = ['Student Name','Standard','School','Percentage','Result Status','Approval Status','Submitted On'];
  const rows = data.map((r) => [
    r.studentName, r.standard, r.schoolName,
    r.percentage ?? 'N/A', r.resultStatus, r.approvalStatus,
    formatDate(r.createdAt),
  ]);
  const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `${filename}-${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};
