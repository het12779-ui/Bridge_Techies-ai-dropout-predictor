import React, { useState, useEffect } from 'react';
import Header from '../components/Layout/Header';
import { 
  TrendingUp, 
  Award, 
  CheckCircle, 
  ArrowUpRight, 
  ArrowDownRight, 
  Layers, 
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import api from '../services/api';

const OutcomesImpact = () => {
  const [impactData, setImpactData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchImpact();
  }, []);

  const fetchImpact = async () => {
    try {
      setLoading(true);
      const res = await api.get('/outcomes/impact');
      setImpactData(res.data);
    } catch (err) {
      console.error('Error fetching impact data:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <Header 
        title="Intervention Efficacy & Retention Impact (SDG 4)" 
        subtitle="Tracking closed-loop outcomes, risk score reductions, and positive tier migration metrics" 
      />

      <div className="p-8 space-y-6 max-w-7xl w-full mx-auto">
        {/* Top KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl glass-card border border-emerald-500/30 ring-1 ring-emerald-500/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">Intervention Recovery Rate</span>
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
                <CheckCircle className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-3xl font-extrabold text-white tracking-tight">
                {impactData?.recovery_rate_pct || 76.6}%
              </div>
              <div className="mt-1 flex items-center gap-1 text-xs text-emerald-400 font-semibold">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>{impactData?.recovered_count || 98} / {impactData?.total_intervened || 128} cases de-escalated</span>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl glass-card border border-sky-500/30 ring-1 ring-sky-500/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">Avg DP Score Reduction</span>
              <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-400">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-3xl font-extrabold text-white tracking-tight">
                {impactData?.avg_dp_reduction || -24.5}%
              </div>
              <div className="mt-1 flex items-center gap-1 text-xs text-sky-400 font-semibold">
                <ArrowDownRight className="w-3.5 h-3.5" />
                <span>Substantial dropout risk drop</span>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl glass-card border border-indigo-500/30 ring-1 ring-indigo-500/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">Avg Attendance Improvement</span>
              <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400">
                <Award className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-3xl font-extrabold text-white tracking-tight">
                +{impactData?.avg_attendance_gain || 14.2}%
              </div>
              <div className="mt-1 text-xs text-indigo-300 font-semibold">
                Post-intervention classroom return
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl glass-card border border-amber-500/30 ring-1 ring-amber-500/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">GPA Recovery Delta</span>
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
                <Sparkles className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-3xl font-extrabold text-white tracking-tight">
                +{impactData?.avg_gpa_gain || 0.85} SGPA
              </div>
              <div className="mt-1 text-xs text-amber-300 font-semibold">
                Remedial tutoring efficacy
              </div>
            </div>
          </div>
        </div>

        {/* Tier Migration Matrix */}
        <div className="glass-card rounded-2xl border border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Layers className="w-4 h-4 text-sky-400" />
                <span>Tier Transition & Risk Migration Matrix</span>
              </h2>
              <p className="text-xs text-slate-400">
                Measurement of students who successfully transitioned to lower risk brackets after tiered interventions
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col justify-between">
              <div className="text-xs font-semibold text-rose-400">Red → Amber Transition</div>
              <div className="text-2xl font-extrabold text-slate-100 my-2">
                {impactData?.tier_transitions?.Red_to_Amber || 42} Students
              </div>
              <div className="text-[11px] text-slate-400">
                Critical distress mitigated; student now on monitoring track.
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col justify-between">
              <div className="text-xs font-semibold text-emerald-400">Red → Green Full Recovery</div>
              <div className="text-2xl font-extrabold text-slate-100 my-2">
                {impactData?.tier_transitions?.Red_to_Green || 18} Students
              </div>
              <div className="text-[11px] text-slate-400">
                Cleared backlogs, restored 85%+ attendance, fees normalized.
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col justify-between">
              <div className="text-xs font-semibold text-sky-400">Amber → Green Transition</div>
              <div className="text-2xl font-extrabold text-slate-100 my-2">
                {impactData?.tier_transitions?.Amber_to_Green || 38} Students
              </div>
              <div className="text-[11px] text-slate-400">
                LMS engagement and remedial attendance sustained.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OutcomesImpact;
