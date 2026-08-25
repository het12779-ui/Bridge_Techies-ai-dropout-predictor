import React from 'react';
import { ShieldAlert, UserCheck, Calendar } from 'lucide-react';

export const EscalationBanner = ({ mentorName = 'Dr. Rajesh Sharma', escalationReason }) => (
  <div className="flex items-center justify-between gap-3 rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-rose-900 text-xs sm:text-sm shadow-xs animate-fade-in my-2">
    <div className="flex items-start gap-3">
      <div className="p-2 rounded-lg bg-rose-100 text-rose-600 shrink-0">
        <ShieldAlert className="w-5 h-5" />
      </div>
      <div>
        <p className="font-semibold text-rose-900 flex items-center gap-2">
          <span>Escalated to Human Counsellor</span>
          <span className="text-[10px] font-bold uppercase tracking-wider bg-rose-200 text-rose-800 px-2 py-0.5 rounded-full">High Priority</span>
        </p>
        <p className="text-xs text-rose-700 mt-0.5">
          {escalationReason || `${mentorName} has been automatically notified to provide direct intervention.`}
        </p>
      </div>
    </div>
    <div className="hidden sm:flex items-center gap-2 shrink-0">
      <div className="flex items-center gap-1 text-xs text-rose-700 bg-white/70 px-2.5 py-1 rounded-lg border border-rose-200">
        <Calendar className="w-3.5 h-3.5 text-rose-500" />
        <span>Within 24h</span>
      </div>
    </div>
  </div>
);

export default EscalationBanner;
