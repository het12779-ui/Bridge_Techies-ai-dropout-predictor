import React, { useState } from 'react';
import { X, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';
import api from '../../services/api';

const InterventionModal = ({ isOpen, onClose, student, recommendations = [], onInterventionCreated }) => {
  const [selectedAction, setSelectedAction] = useState(recommendations[0]?.action_type || '');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen || !student) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/interventions', {
        student_id: student.id,
        intervention_type: selectedAction || 'Comprehensive Mentor Guidance Meeting',
        notes: notes || `Direct action assigned from diagnostic profile. Priority: ${student.latest_risk?.risk_tier} Tier.`,
        status: 'contacted',
      });
      setSuccessMsg('Intervention successfully logged & assigned to mentor queue.');
      setTimeout(() => {
        setSuccessMsg('');
        if (onInterventionCreated) onInterventionCreated();
        onClose();
      }, 1200);
    } catch (err) {
      alert('Error creating intervention: ' + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAssign = (rec) => {
    setSelectedAction(rec.action_type);
    setNotes(`[Auto-Assigned from ${rec.suggested_by}] ${rec.description}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg glass-card rounded-2xl border border-slate-700/80 shadow-2xl p-6 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-sky-400" />
          <span>Assign & Log Intervention</span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Student: <strong className="text-slate-200">{student.name}</strong> ({student.roll_number})
        </p>

        {successMsg ? (
          <div className="my-8 p-4 bg-emerald-500/15 border border-emerald-500/30 rounded-xl flex items-center gap-3 text-emerald-400 text-xs font-semibold">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{successMsg}</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
            {/* Suggested Recommendations Ribbon */}
            {recommendations.length > 0 && (
              <div>
                <label className="block font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>AI Recommended Actions (Click to Quick Fill)</span>
                </label>
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {recommendations.map((rec, i) => (
                    <div
                      key={i}
                      onClick={() => handleQuickAssign(rec)}
                      className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 hover:border-sky-500/50 cursor-pointer transition-all flex items-start justify-between gap-2"
                    >
                      <div>
                        <div className="font-semibold text-slate-200">{rec.title}</div>
                        <div className="text-[11px] text-slate-400 line-clamp-1">{rec.description}</div>
                      </div>
                      <span className="shrink-0 text-[10px] px-1.5 py-0.5 rounded font-mono uppercase bg-sky-500/10 text-sky-400 border border-sky-500/20">
                        {rec.priority}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Intervention Type Select/Input */}
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Intervention Action Title</label>
              <input
                type="text"
                required
                value={selectedAction}
                onChange={(e) => setSelectedAction(e.target.value)}
                placeholder="e.g. Schedule Counsellor Meeting + Parent Alert"
                className="w-full px-3 py-2 bg-slate-950/70 border border-slate-700/80 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* Mentor Notes */}
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Mentor Action Plan & Notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Specify meeting time, remedial schedule, or counselor follow-up..."
                className="w-full px-3 py-2 bg-slate-950/70 border border-slate-700/80 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* Submit Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-semibold rounded-xl shadow-md shadow-sky-500/20 transition-all disabled:opacity-50"
              >
                {loading ? 'Logging Action...' : 'Confirm & Assign'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default InterventionModal;
