import React, { useState } from 'react';
import PageContainer from '@/components/Layout/PageContainer';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Sliders, Bell, Sparkles, Shield, Save, CheckCircle2 } from 'lucide-react';

export const Settings = () => {
  const [lowRiskThreshold, setLowRiskThreshold] = useState(35);
  const [highRiskThreshold, setHighRiskThreshold] = useState(65);
  const [aiAutonomous, setAiAutonomous] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <PageContainer
      title="System Configuration & Thresholds"
      subtitle="Customize dropout probability risk thresholds, AI mentor behaviors, and notification pipelines."
      actions={
        <Button variant="accent" size="sm" onClick={handleSave}>
          <Save className="w-4 h-4 mr-1.5" />
          Save Configurations
        </Button>
      }
    >
      {saved && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center gap-2 animate-fade-in-up">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          Configuration settings saved successfully.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Threshold Sliders */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-600" />
              <CardTitle>Dropout Risk Tier Calibration</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <span className="text-emerald-700">Low Risk Upper Bound (Green)</span>
                <span className="font-mono bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-emerald-800">
                  0% - {lowRiskThreshold}%
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={45}
                value={lowRiskThreshold}
                onChange={(e) => setLowRiskThreshold(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <span className="text-rose-700">High Risk Lower Bound (Red Tier Alert)</span>
                <span className="font-mono bg-rose-50 px-2 py-0.5 rounded border border-rose-200 text-rose-800">
                  {highRiskThreshold}% - 100%
                </span>
              </div>
              <input
                type="range"
                min={55}
                max={80}
                value={highRiskThreshold}
                onChange={(e) => setHighRiskThreshold(Number(e.target.value))}
                className="w-full accent-rose-600"
              />
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600 leading-relaxed font-mono">
              Amber (Medium Risk) automatically operates in the interval: {lowRiskThreshold}% - {highRiskThreshold}%.
            </div>
          </CardContent>
        </Card>

        {/* AI Mentor Guardrail Parameters */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <CardTitle>Agentic AI Mentor (Eva) Parameters</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div>
                <p className="text-xs font-semibold text-slate-800">Autonomous Tier 1 & 2 Outreach</p>
                <p className="text-[11px] text-slate-500 font-mono">Allow AI to initiate WhatsApp check-ins automatically</p>
              </div>
              <input
                type="checkbox"
                checked={aiAutonomous}
                onChange={(e) => setAiAutonomous(e.target.checked)}
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 block mb-1.5">
                Emergency Crisis Helpline Linkage
              </label>
              <Input
                defaultValue="KIRAN Helpline (1800-599-0019) / Campus Psychological Services"
                disabled
              />
            </div>

            <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-lg text-xs text-slate-700">
              <div className="flex items-center gap-1.5 font-bold text-blue-900 mb-1">
                <Shield className="w-3.5 h-3.5 text-blue-600" />
                Zero-Tolerance Hard-Stop Policy
              </div>
              Autonomous generation is immediately revoked and locked whenever clinical distress or self-harm keywords are identified.
            </div>
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
};

export default Settings;
