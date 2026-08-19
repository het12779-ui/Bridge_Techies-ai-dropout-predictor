import React from 'react'
import { cn } from '@/utils/cn'

export const MessageBubble = ({ message, sender, isEscalation }) => {
  const isAI = sender === 'ai'
  
  return (
    <div className={cn(
      "flex w-full",
      isAI ? 'justify-start' : 'justify-end'
    )}>
      <div className={cn(
        "max-w-[70%] rounded-2xl px-4 py-2.5 text-sm shadow-sm",
        isAI 
          ? 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
          : 'bg-accent-blue text-white rounded-tr-none'
      )}>
        {isAI && (
          <p className="text-xs font-medium text-accent-blue mb-1">Eva (AI Mentor)</p>
        )}
        <p className="whitespace-pre-wrap leading-relaxed">{message}</p>
      </div>
    </div>
  )
}

export const EscalationBanner = ({ mentorName }) => (
  <div className="flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-300 p-3 text-amber-800 text-sm shadow-sm">
    <span className="font-medium">⚠️ Escalated to Human Counsellor</span>
    <span className="text-slate-600">— {mentorName || 'Your mentor'} has been notified and will reach out within 24 hours.</span>
  </div>
)

export default MessageBubble
