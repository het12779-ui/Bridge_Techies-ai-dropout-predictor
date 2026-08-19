import React from 'react'
import { cn } from '@/utils/cn'
import { Users, BookOpen, Wallet, Heart, Check } from 'lucide-react'

const iconMap = { Users, BookOpen, Wallet, Heart }

const colorMap = {
  'Attendance Support': 'border-l-violet-500 bg-violet-50',
  'Academic Support': 'border-l-blue-500 bg-blue-50',
  'Financial Aid': 'border-l-amber-500 bg-amber-50',
  'General Check-in': 'border-l-emerald-500 bg-emerald-50',
}

export const InterventionCard = ({ type, description, priority, icon, onAssign, assigned }) => {
  const Icon = iconMap[icon] || Heart
  
  return (
    <div className={cn(
      "rounded-card border-l-4 p-4 transition-all bg-white shadow-card border border-slate-100",
      colorMap[type] || 'border-l-slate-500 bg-slate-50',
      assigned && 'opacity-60'
    )}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-white p-2 shadow-sm border border-slate-100">
            <Icon className="h-5 w-5 text-slate-700" />
          </div>
          <div>
            <h4 className="font-medium text-slate-900">{type}</h4>
            <p className="text-sm text-slate-600 mt-0.5">{description}</p>
            <span className={cn(
              "mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium",
              priority === 'high' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-slate-100 text-slate-600'
            )}>
              {priority} priority
            </span>
          </div>
        </div>
        <button
          onClick={onAssign}
          disabled={assigned}
          className={cn(
            "rounded-button px-4 py-2 text-sm font-medium transition-colors shrink-0",
            assigned 
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-accent-blue text-white hover:bg-accent-blue-hover'
          )}
        >
          {assigned ? (
            <span className="flex items-center gap-1">
              <Check className="h-4 w-4" /> Assigned
            </span>
          ) : 'Assign'}
        </button>
      </div>
    </div>
  )
}

export default InterventionCard
