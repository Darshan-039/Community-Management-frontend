import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import api from '../utils/api';
import toast from 'react-hot-toast';

const MEDAL = {
  1: { emoji: '🥇', label: '1st Place', gradient: 'from-amber-400 to-orange-500' },
  2: { emoji: '🥈', label: '2nd Place', gradient: 'from-slate-400 to-slate-500' },
  3: { emoji: '🥉', label: '3rd Place', gradient: 'from-amber-600 to-amber-800' },
};

// ─── Sub-component: Standard Top 3 view (read-only cards) ────────────────────
function StandardRankers({ standard, results }) {
  const filtered = results
    .filter((r) => r.standard === standard && r.percentage !== null)
    .sort((a, b) => b.percentage - a.percentage)
    .slice(0, 3);

  if (filtered.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-400">
        <div className="text-5xl mb-3">📭</div>
        <p className="font-medium">No approved results with percentage for <strong>{standard}</strong></p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
      {filtered.map((r, i) => {
        const medal = MEDAL[i + 1];
        return (
          <div
            key={r._id}
            className={`rounded-2xl p-6 text-white bg-gradient-to-br ${medal.gradient} shadow-lg animate-slide-up`}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="text-4xl mb-3">{medal.emoji}</div>
            <p className="text-xs font-bold opacity-75 uppercase tracking-widest mb-1">{medal.label}</p>
            <p className="font-display font-bold text-xl leading-tight mb-0.5">{r.studentName}</p>
            <p className="text-sm opacity-75 mb-4 truncate">{r.schoolName}</p>
            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-3 text-center">
              <p className="font-display font-extrabold text-3xl">{r.percentage}%</p>
              {r.marks && <p className="text-xs opacity-75 mt-0.5">{r.marks}</p>}
            </div>
            <div className="mt-3 flex items-center justify-between text-xs opacity-70">
              <span>{r.resultStatus}</span>
              <span>{r.standard}</span>
            </div>
          </div>
        );
      })}

      {/* Placeholder slots if less than 3 */}
      {Array.from({ length: Math.max(0, 3 - filtered.length) }).map((_, i) => (
        <div
          key={`empty-${i}`}
          className="rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center py-12 text-slate-300 dark:text-slate-600"
        >
          <div className="text-4xl mb-2 opacity-40">{MEDAL[filtered.length + i + 1]?.emoji}</div>
          <p className="text-sm">No data</p>
        </div>
      ))}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function TopRankersPage() {
  const [tab, setTab]               = useState('global');   // 'global' | 'standard'
  const [top3, setTop3]             = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [allApproved, setAllApproved] = useState([]);       // for standard view
  const [standards, setStandards]   = useState([]);
  const [selectedStd, setSelectedStd] = useState('');
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [isDirty, setIsDirty]       = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [top3Res, allRes, stdRes] = await Promise.all([
        api.get('/results/top3'),
        api.get('/results', { params: { approvalStatus: 'approved', limit: 200, sortBy: 'percentage', order: 'desc' } }),
        api.get('/results/standards'),
      ]);

      const top3Data     = top3Res.data.results;
      const allData      = allRes.data.results;
      const stdList      = stdRes.data.standards || [];

      setTop3(top3Data);
      setAllApproved(allData);
      setStandards(stdList);
      if (stdList.length > 0 && !selectedStd) setSelectedStd(stdList[0]);

      // Candidates for drag-drop = approved + has % + not already in top3
      const top3Ids = new Set(top3Data.map((r) => r._id));
      setCandidates(allData.filter((r) => r.percentage !== null && !top3Ids.has(r._id)));
    } catch {
      toast.error('Failed to load rankers');
    } finally {
      setLoading(false);
    }
  };

  // ── Drag & drop handlers ──────────────────────────────────────────────────
  const onDragEnd = (result) => {
    if (!result.destination) return;
    const { source, destination } = result;

    if (source.droppableId === 'top3' && destination.droppableId === 'top3') {
      const reordered = Array.from(top3);
      const [moved] = reordered.splice(source.index, 1);
      reordered.splice(destination.index, 0, moved);
      setTop3(reordered);
      setIsDirty(true);
      return;
    }

    if (source.droppableId === 'candidates' && destination.droppableId === 'top3') {
      if (top3.length >= 3) { toast.error('Top 3 is full — drag one out first.'); return; }
      const newCandidates = Array.from(candidates);
      const [moved] = newCandidates.splice(source.index, 1);
      const newTop3 = Array.from(top3);
      newTop3.splice(destination.index, 0, moved);
      setTop3(newTop3.slice(0, 3));
      setCandidates(newCandidates);
      setIsDirty(true);
      return;
    }

    if (source.droppableId === 'top3' && destination.droppableId === 'candidates') {
      const newTop3 = Array.from(top3);
      const [moved] = newTop3.splice(source.index, 1);
      const newCandidates = Array.from(candidates);
      newCandidates.splice(destination.index, 0, moved);
      setTop3(newTop3);
      setCandidates(newCandidates);
      setIsDirty(true);
    }
  };

  const saveRankings = async () => {
    setSaving(true);
    try {
      await api.put('/results/ranking', { rankings: top3.map((r, i) => ({ id: r._id, rank: i + 1 })) });
      toast.success('Rankings saved! 🏆');
      setIsDirty(false);
      fetchData();
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const resetRankings = async () => {
    try {
      await api.put('/results/ranking', { rankings: [] });
      toast.success('Rankings reset to automatic');
      setIsDirty(false);
      fetchData();
    } catch { toast.error('Failed to reset'); }
  };

  // ── Loading skeleton ──────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="skeleton h-8 w-56 rounded-xl" />
        <div className="skeleton h-10 w-72 rounded-xl" />
        <div className="grid grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => <div key={i} className="skeleton h-56 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 animate-fade-in">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800 dark:text-slate-100">🏆 Top Rankers</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            View top performers globally or by standard
          </p>
        </div>
        {tab === 'global' && (
          <div className="flex gap-3">
            <button onClick={resetRankings} className="btn-secondary text-sm">↺ Reset to Auto</button>
            {isDirty && (
              <button onClick={saveRankings} disabled={saving} className="btn-primary text-sm">
                {saving ? '💾 Saving…' : '💾 Save Rankings'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Tab switcher ── */}
      <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl w-fit">
        <button
          onClick={() => setTab('global')}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
            tab === 'global'
              ? 'bg-white dark:bg-slate-700 text-primary-700 dark:text-primary-400 shadow-sm'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          🌐 Global Top 3
        </button>
        <button
          onClick={() => setTab('standard')}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
            tab === 'standard'
              ? 'bg-white dark:bg-slate-700 text-primary-700 dark:text-primary-400 shadow-sm'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          📚 By Standard
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 1 — Global drag-drop ranking
      ══════════════════════════════════════════════════════════════════════ */}
      {tab === 'global' && (
        <DragDropContext onDragEnd={onDragEnd}>
          {/* Podium */}
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="font-display font-semibold text-slate-800 dark:text-slate-100">Global Top 3</h2>
                <p className="text-xs text-slate-400 mt-0.5">Drag from candidates below to fill — drag out to remove</p>
              </div>
              <span className="badge badge-approved text-xs">{top3.length}/3 filled</span>
            </div>

            <Droppable droppableId="top3" direction="horizontal">
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`flex gap-4 min-h-[210px] p-4 rounded-2xl transition-colors duration-200 ${
                    snapshot.isDraggingOver
                      ? 'bg-primary-50 dark:bg-primary-900/20 border-2 border-dashed border-primary-400'
                      : 'bg-slate-50 dark:bg-slate-800/30'
                  }`}
                >
                  {top3.length === 0 && !snapshot.isDraggingOver && (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-2">
                      <span className="text-3xl">↓</span>
                      <p className="text-sm">Drag approved results here to set rankings</p>
                    </div>
                  )}

                  {top3.map((r, index) => {
                    const medal = MEDAL[index + 1];
                    return (
                      <Draggable key={r._id} draggableId={r._id} index={index}>
                        {(prov, snap) => (
                          <div
                            ref={prov.innerRef}
                            {...prov.draggableProps}
                            {...prov.dragHandleProps}
                            className={`flex-1 min-w-[140px] max-w-[220px] rounded-2xl p-5 text-white bg-gradient-to-br ${medal.gradient} shadow-lg cursor-grab select-none transition-all duration-150 ${
                              snap.isDragging ? 'scale-105 shadow-2xl rotate-2' : 'hover:scale-[1.02]'
                            }`}
                          >
                            <div className="text-3xl mb-2">{medal.emoji}</div>
                            <p className="text-xs font-bold opacity-75 uppercase tracking-widest mb-1">{medal.label}</p>
                            <p className="font-display font-bold text-lg leading-tight mb-0.5">{r.studentName}</p>
                            <p className="text-xs opacity-70 mb-3 truncate">{r.standard}</p>
                            <div className="bg-white/20 rounded-xl px-3 py-2 text-center">
                              <p className="font-display font-bold text-2xl">{r.percentage}%</p>
                              <p className="text-xs opacity-70 truncate">{r.schoolName}</p>
                            </div>
                            <p className="text-xs opacity-50 mt-2 text-center">⠿ drag to rearrange</p>
                          </div>
                        )}
                      </Draggable>
                    );
                  })}

                  {provided.placeholder}

                  {/* Empty slots */}
                  {Array.from({ length: Math.max(0, 3 - top3.length) }).map((_, i) => (
                    <div
                      key={`empty-${i}`}
                      className="flex-1 min-w-[140px] max-w-[220px] rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600 flex flex-col items-center justify-center text-slate-400 p-5 gap-2"
                    >
                      <div className="text-3xl opacity-30">{MEDAL[top3.length + i + 1]?.emoji}</div>
                      <p className="text-sm">Drop here</p>
                    </div>
                  ))}
                </div>
              )}
            </Droppable>
          </div>

          {/* Candidates pool */}
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="font-display font-semibold text-slate-800 dark:text-slate-100">Eligible Candidates</h2>
                <p className="text-xs text-slate-400 mt-0.5">Approved results with percentage — drag up to rank</p>
              </div>
              <span className="text-xs text-slate-400">{candidates.length} candidates</span>
            </div>

            <Droppable droppableId="candidates">
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`min-h-[80px] rounded-2xl transition-colors duration-200 space-y-2 p-2 ${
                    snapshot.isDraggingOver
                      ? 'bg-emerald-50 dark:bg-emerald-900/10 border-2 border-dashed border-emerald-400'
                      : ''
                  }`}
                >
                  {candidates.length === 0 && !snapshot.isDraggingOver && (
                    <div className="flex items-center justify-center py-10 text-slate-400 text-sm">
                      No other eligible candidates
                    </div>
                  )}

                  {candidates.map((r, index) => (
                    <Draggable key={r._id} draggableId={r._id} index={index}>
                      {(prov, snap) => (
                        <div
                          ref={prov.innerRef}
                          {...prov.draggableProps}
                          {...prov.dragHandleProps}
                          className={`flex items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 cursor-grab select-none transition-all duration-150 ${
                            snap.isDragging ? 'shadow-lg scale-[1.02] bg-white dark:bg-slate-700' : 'hover:bg-white dark:hover:bg-slate-800'
                          }`}
                        >
                          <span className="text-slate-300 text-lg select-none">⠿</span>
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                            {r.studentName?.[0]?.toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">{r.studentName}</p>
                            <p className="text-xs text-slate-400 truncate">{r.standard} · {r.schoolName}</p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="font-display font-bold text-xl text-primary-600 dark:text-primary-400">{r.percentage}%</p>
                            <p className="text-xs text-slate-400">{r.resultStatus}</p>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        </DragDropContext>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 2 — Top 3 by Standard
      ══════════════════════════════════════════════════════════════════════ */}
      {tab === 'standard' && (
        <div className="space-y-6">

          {/* Standard selector */}
          {standards.length === 0 ? (
            <div className="card text-center py-16 text-slate-400">
              <div className="text-4xl mb-3">📭</div>
              <p>No approved results found yet.</p>
            </div>
          ) : (
            <>
              {/* Pill selector */}
              <div className="card p-4">
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-3">Select Standard</p>
                <div className="flex flex-wrap gap-2">
                  {standards.map((std) => {
                    const count = allApproved.filter(
                      (r) => r.standard === std && r.percentage !== null
                    ).length;
                    return (
                      <button
                        key={std}
                        onClick={() => setSelectedStd(std)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                          selectedStd === std
                            ? 'bg-primary-600 text-white shadow-sm shadow-primary-200 dark:shadow-primary-900'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {std}
                        <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                          selectedStd === std
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                        }`}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected standard rankers */}
              {selectedStd && (
                <div className="card animate-fade-in">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="font-display font-bold text-xl text-slate-800 dark:text-slate-100">
                        🏆 Top 3 — {selectedStd}
                      </h2>
                      <p className="text-sm text-slate-400 mt-0.5">
                        Ranked by percentage among approved results
                      </p>
                    </div>
                    <span className="badge badge-approved text-xs">
                      {allApproved.filter((r) => r.standard === selectedStd && r.percentage !== null).length} eligible
                    </span>
                  </div>
                  <StandardRankers standard={selectedStd} results={allApproved} />
                </div>
              )}

              {/* Summary table — all standards at a glance */}
              <div className="card">
                <h2 className="font-display font-semibold text-slate-800 dark:text-slate-100 mb-4">
                  All Standards — Top Scorer Summary
                </h2>
                <div className="space-y-2">
                  {standards.map((std) => {
                    const top = allApproved
                      .filter((r) => r.standard === std && r.percentage !== null)
                      .sort((a, b) => b.percentage - a.percentage)[0];

                    return (
                      <button
                        key={std}
                        onClick={() => { setSelectedStd(std); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all duration-150 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-left ${
                          selectedStd === std ? 'bg-primary-50 dark:bg-primary-900/20 ring-1 ring-primary-200 dark:ring-primary-800' : ''
                        }`}
                      >
                        {/* Standard pill */}
                        <span className="text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-lg min-w-[90px] text-center">
                          {std}
                        </span>

                        {top ? (
                          <>
                            {/* Avatar */}
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                              {top.studentName?.[0]?.toUpperCase()}
                            </div>
                            {/* Name */}
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-slate-800 dark:text-slate-100 text-sm truncate">
                                🥇 {top.studentName}
                              </p>
                              <p className="text-xs text-slate-400 truncate">{top.schoolName}</p>
                            </div>
                            {/* Percentage bar */}
                            <div className="flex items-center gap-3 flex-shrink-0">
                              <div className="w-24 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden hidden sm:block">
                                <div
                                  className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full"
                                  style={{ width: `${top.percentage}%` }}
                                />
                              </div>
                              <span className="font-display font-bold text-amber-600 dark:text-amber-400 text-sm w-12 text-right">
                                {top.percentage}%
                              </span>
                            </div>
                          </>
                        ) : (
                          <span className="text-sm text-slate-400 italic">No eligible results</span>
                        )}

                        <span className="text-slate-300 dark:text-slate-600 text-xs ml-1">›</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
