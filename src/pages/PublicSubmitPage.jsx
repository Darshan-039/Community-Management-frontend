import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext';

const STANDARDS = ['Class 1','Class 2','Class 3','Class 4','Class 5','Class 6','Class 7','Class 8','Class 9','Class 10','Class 11','Class 12','Others'];

const INITIAL = {
  studentName: '', standard: 'Class 10', schoolName: '',
  phoneNumber: '', resultStatus: 'Pass', percentage: '', marks: '', notes: '',
};

export default function PublicSubmitPage() {
  const { isDark, toggleTheme } = useTheme();
  const [form, setForm] = useState(INITIAL);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const onDrop = useCallback((accepted) => {
    if (accepted[0]) setFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'application/pdf': [] },
    maxSize: 10 * 1024 * 1024,
    maxFiles: 1,
    onDropRejected: () => toast.error('File too large or unsupported format (max 10MB, images/PDF only)'),
  });

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.studentName.trim() || !form.schoolName.trim()) {
      toast.error('Please fill all required fields');
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('resultFile', file);
      await api.post('/results/submit', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setSubmitted(true);
      toast.success('Result submitted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-emerald-50/30 to-slate-100 dark:from-slate-950 dark:via-emerald-950/20 dark:to-slate-900 p-4">
        <div className="card max-w-md w-full text-center shadow-xl animate-slide-up">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="font-display text-2xl font-bold text-slate-800 dark:text-slate-100 mb-3">Submitted!</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6">Your result has been submitted and is pending review. You'll appear in the rankings once approved.</p>
          <div className="flex gap-3">
            <button onClick={() => { setSubmitted(false); setForm(INITIAL); setFile(null); }} className="flex-1 btn-secondary">Submit Another</button>
            <Link to="/" className="flex-1 btn-primary text-center">Go Home</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-primary-50/20 to-slate-100 dark:from-slate-950 dark:via-primary-950/10 dark:to-slate-900">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 lg:px-12 py-5 border-b border-slate-200/60 dark:border-slate-800/60 bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm sticky top-0 z-10">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold">C</div>
          <span className="font-display font-bold text-slate-800 dark:text-white">CommunityResult</span>
        </Link>
        <div className="flex items-center gap-3">
          <button onClick={toggleTheme} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500">{isDark ? '☀️' : '🌙'}</button>
          <Link to="/results" className="btn-secondary text-sm py-2">📋 Results</Link>
          <Link to="/login" className="btn-secondary text-sm py-2">Admin Login</Link>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 text-sm font-semibold mb-5">
            📤 Public Submission — No login required
          </div>
          <h1 className="font-display text-4xl font-bold text-slate-800 dark:text-white mb-3">Submit Your Result</h1>
          <p className="text-slate-500 dark:text-slate-400">Fill in the details below. Results with percentage will be eligible for ranking.</p>
        </div>

        <div className="card shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Row 1 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Student Name <span className="text-red-500">*</span></label>
                <input name="studentName" value={form.studentName} onChange={handleChange} required className="input" placeholder="Full name" />
              </div>
              <div>
                <label className="label">Standard / Class <span className="text-red-500">*</span></label>
                <select name="standard" value={form.standard} onChange={handleChange} className="input">
                  {STANDARDS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">School Name <span className="text-red-500">*</span></label>
                <input name="schoolName" value={form.schoolName} onChange={handleChange} required className="input" placeholder="School / college name" />
              </div>
              <div>
                <label className="label">Phone Number</label>
                <input name="phoneNumber" value={form.phoneNumber} onChange={handleChange} className="input" placeholder="+91 XXXXXXXXXX" />
              </div>
            </div>

            {/* Row 3 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="label">Result Status <span className="text-red-500">*</span></label>
                <select name="resultStatus" value={form.resultStatus} onChange={handleChange} className="input">
                  <option>Pass</option>
                  <option>Fail</option>
                  <option>Pending</option>
                </select>
              </div>
              <div>
                <label className="label">Percentage <span className="text-slate-400 text-xs font-normal">(optional)</span></label>
                <input type="number" name="percentage" value={form.percentage} onChange={handleChange} min="0" max="100" step="0.01" className="input" placeholder="e.g. 87.5" />
              </div>
              <div>
                <label className="label">Marks <span className="text-slate-400 text-xs font-normal">(optional)</span></label>
                <input name="marks" value={form.marks} onChange={handleChange} className="input" placeholder="e.g. 435/500" />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="label">Notes <span className="text-slate-400 text-xs font-normal">(optional)</span></label>
              <textarea name="notes" value={form.notes} onChange={handleChange} rows={3} className="input resize-none" placeholder="Any additional details…" maxLength={500} />
              <p className="text-xs text-slate-400 mt-1 text-right">{form.notes.length}/500</p>
            </div>

            {/* File upload */}
            <div>
              <label className="label">Upload Result (Image or PDF) <span className="text-slate-400 text-xs font-normal">(optional, max 10MB)</span></label>
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${
                  isDragActive
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-slate-300 dark:border-slate-600 hover:border-primary-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <input {...getInputProps()} />
                {file ? (
                  <div className="flex items-center justify-center gap-3">
                    <span className="text-2xl">{file.type.includes('pdf') ? '📄' : '🖼️'}</span>
                    <div className="text-left">
                      <p className="font-semibold text-slate-700 dark:text-slate-200 text-sm">{file.name}</p>
                      <p className="text-xs text-slate-400">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                    <button type="button" onClick={(e) => { e.stopPropagation(); setFile(null); }} className="ml-auto text-red-400 hover:text-red-600 font-bold text-lg">✕</button>
                  </div>
                ) : (
                  <div>
                    <div className="text-3xl mb-2">☁️</div>
                    <p className="text-slate-600 dark:text-slate-400 font-medium text-sm">{isDragActive ? 'Drop it here!' : 'Drag & drop or click to upload'}</p>
                    <p className="text-xs text-slate-400 mt-1">PNG, JPG, WEBP, PDF — max 10MB</p>
                  </div>
                )}
              </div>
            </div>

            {/* Pending notice */}
            {(!form.percentage || form.resultStatus === 'Pending') && (
              <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <span className="text-xl flex-shrink-0">⚠️</span>
                <div>
                  <p className="font-semibold text-amber-700 dark:text-amber-400 text-sm">Will be marked as Pending</p>
                  <p className="text-amber-600 dark:text-amber-500 text-xs mt-0.5">Missing percentage or pending result status — this will go to the pending review section.</p>
                </div>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full text-base py-3.5">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Submitting…
                </span>
              ) : '📤 Submit Result'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-400 mt-6">
          Your submission will be reviewed before appearing in the rankings.
        </p>
      </div>
    </div>
  );
}
