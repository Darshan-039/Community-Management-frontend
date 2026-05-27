import { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const STANDARDS = ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'Others'];

export default function ResultEditModal({ result, onClose, onSaved }) {
  const [form, setForm] = useState({
    studentName: '', standard: '', schoolName: '', phoneNumber: '',
    resultStatus: 'Pass', percentage: '', marks: '', notes: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (result) {
      setForm({
        studentName: result.studentName || '',
        standard: result.standard || '',
        schoolName: result.schoolName || '',
        phoneNumber: result.phoneNumber || '',
        resultStatus: result.resultStatus || 'Pass',
        percentage: result.percentage ?? '',
        marks: result.marks || '',
        notes: result.notes || '',
      });
    }
  }, [result]);

  if (!result) return null;

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form, percentage: form.percentage === '' ? null : parseFloat(form.percentage) };
      await api.put(`/results/${result._id}`, payload);
      toast.success('Result updated successfully');
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 w-full max-w-xl max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className="sticky top-0 bg-white dark:bg-slate-900 px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100">Edit Result</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-colors">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Student Name *</label>
              <input name="studentName" value={form.studentName} onChange={handleChange} required className="input" />
            </div>
            <div>
              <label className="label">Standard *</label>
              <select name="standard" value={form.standard} onChange={handleChange} required className="input">
                {STANDARDS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">School Name *</label>
              <input name="schoolName" value={form.schoolName} onChange={handleChange} required className="input" />
            </div>
            <div>
              <label className="label">Phone Number</label>
              <input name="phoneNumber" value={form.phoneNumber} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Result Status *</label>
              <select name="resultStatus" value={form.resultStatus} onChange={handleChange} className="input">
                <option>Pass</option><option>Fail</option><option>Pending</option>
              </select>
            </div>
            <div>
              <label className="label">Percentage</label>
              <input type="number" name="percentage" value={form.percentage} onChange={handleChange} min="0" max="100" step="0.01" className="input" placeholder="e.g. 85.5" />
            </div>
            <div>
              <label className="label">Marks</label>
              <input name="marks" value={form.marks} onChange={handleChange} className="input" placeholder="e.g. 450/500" />
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea name="notes" value={form.notes} onChange={handleChange} rows={3} className="input resize-none" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 btn-primary">
              {loading ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
