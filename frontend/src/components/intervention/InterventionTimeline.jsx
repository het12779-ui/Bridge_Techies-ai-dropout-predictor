import React from 'react';
import { cn } from '@/utils/cn';
import { formatDate } from '@/utils/formatters';
import { CheckCircle2, Clock, ShieldAlert, Sparkles, UserCheck } from 'lucide-react';

export const InterventionTimeline = ({
  events = [],
  className,
}) => {
  const defaultEvents = [
    {
      id: '1',
      title: 'Automated Tier 2 Risk Flag Generated',
      date: '2026-08-10',
      type: 'system',
      description: 'Stacking ensemble detected severe 3-week attendance drop (48%) and fee default.',
    },
    {
      id: '2',
      title: 'Agentic AI Mentor (Eva) WhatsApp Outreach',
      date: '2026-08-11',
      type: 'ai',
      description: 'AI initiated proactive academic check-in and identified family emergency stress.',
    },
    {
      id: '3',
      title: 'Faculty Mentor 1-on-1 Remediation Approved',
      date: '2026-08-14',
      type: 'mentor',
      description: 'Dr. Sharma assigned peer tutor and extended internal assessment submission deadline.',
    },
  ];

  const timelineData = events.length ? events : defaultEvents;

  return (
    <div className={cn('relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200', className)}>
      {timelineData.map((ev, idx) => (
        <div key={ev.id || idx} className="relative flex items-start gap-4 group">
          {/* Node Icon */}
          <div className="absolute -left-6 mt-0.5 w-5 h-5 rounded-full bg-white border-2 border-blue-600 flex items-center justify-center text-blue-600 shadow-sm shrink-0">
            {ev.type === 'ai' ? (
              <Sparkles className="w-2.5 h-2.5" />
            ) : ev.type === 'mentor' ? (
              <UserCheck className="w-2.5 h-2.5" />
            ) : (
              <Clock className="w-2.5 h-2.5" />
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-soft w-full hover:shadow-hover transition-all">
            <div className="flex items-center justify-between gap-2 mb-1">
              <h5 className="text-xs font-bold text-slate-900 font-headline-sm">
                {ev.title}
              </h5>
              <span className="text-[10px] font-mono text-slate-400">
                {formatDate(ev.date || ev.created_at)}
              </span>
            </div>
            <p className="text-xs text-slate-600 font-body-sm leading-relaxed">
              {ev.description || ev.notes}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default InterventionTimeline;
