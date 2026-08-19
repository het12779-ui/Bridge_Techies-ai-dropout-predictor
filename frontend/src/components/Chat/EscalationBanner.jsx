import React from 'react'

export const EscalationBanner = ({ mentorName }) => (
  <div className="flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-300 p-3 text-amber-800 text-sm shadow-sm">
    <span className="font-medium">⚠️ Escalated to Human Counsellor</span>
    <span className="text-slate-600">— {mentorName || 'Your mentor'} has been notified and will reach out within 24 hours.</span>
  </div>
)

export default EscalationBanner
