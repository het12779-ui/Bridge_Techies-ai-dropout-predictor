import React from 'react';
import { Sparkles, BrainCircuit, ShieldAlert } from 'lucide-react';

const ShapExplanationPanel = ({ explanation, engineUsed = 'ML_Stacking_Ensemble', confidence = 0.85 }) => {
  return (
    <div className="rounded-xl bg-slate-900/80 border border-slate-700/70 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
          <BrainCircuit className="w-4 h-4 text-sky-400" />
          <span>Explainable AI Attribution (SHAP)</span>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
          Engine: {engineUsed} (Conf: {(confidence * 100).toFixed(0)}%)
        </span>
      </div>

      <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 text-xs leading-relaxed text-slate-300 font-sans">
        <span className="font-semibold text-sky-300">Model Analysis: </span>
        {explanation || 'Standard attendance and regular academic performance metrics.'}
      </div>

      <div className="flex items-center gap-2 text-[11px] text-slate-400">
        <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        <span>SHAP TreeExplainer decomposed weights across 18 academic & behavioural signals.</span>
      </div>
    </div>
  );
};

export default ShapExplanationPanel;
