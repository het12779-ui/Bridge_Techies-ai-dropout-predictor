import React from 'react'
import { useNavigate } from 'react-router-dom'
import { RiskBadge } from '../ui/RiskBadge'
import { ChevronRight } from 'lucide-react'
import { sortStudents } from '../../utils/sortByUploadRecency'

export const RiskTable = ({ students, loading }) => {
  const navigate = useNavigate()
  
  if (loading) {
    return (
      <div className="rounded-card bg-white shadow-card">
        <div className="animate-pulse space-y-4 p-6">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 rounded-lg bg-slate-100" />
          ))}
        </div>
      </div>
    )
  }

  if (!students || students.length === 0) {
    return (
      <div className="rounded-card bg-white shadow-card p-12 text-center">
        <p className="text-slate-500">No students found matching your criteria.</p>
      </div>
    )
  }

  const sortedStudents = sortStudents(students)

  return (
    <div className="rounded-card bg-white shadow-card overflow-hidden">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <th className="px-6 py-4 font-medium">Student</th>
            <th className="px-6 py-4 font-medium">Roll No</th>
            <th className="px-6 py-4 font-medium">Department</th>
            <th className="px-6 py-4 font-medium">Uploaded On</th>
            <th className="px-6 py-4 font-medium">D.P. Score</th>
            <th className="px-6 py-4 font-medium">Risk Tier</th>
            <th className="px-6 py-4 font-medium">Primary Reason</th>
            <th className="px-6 py-4 font-medium"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {sortedStudents.map((student) => (
            <tr 
              key={student.id}
              onClick={() => navigate(`/students/${student.id}`)}
              className="cursor-pointer transition-colors hover:bg-slate-50"
            >
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-slate-200 flex items-center justify-center text-xs font-semibold text-slate-600">
                    {student.name?.charAt(0) || 'S'}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{student.name}</p>
                    <p className="text-xs text-slate-500">{student.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 font-mono text-slate-600">{student.roll_number || student.rollNumber}</td>
              <td className="px-6 py-4 text-slate-600">{student.department || student.stream}</td>
              <td className="px-6 py-4 text-xs font-mono text-slate-500">
                {student.uploadedAt || student.uploaded_at || 'Yesterday'}
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-16 rounded-full bg-slate-100 overflow-hidden">
                    <div 
                      className="h-full rounded-full bg-accent-blue transition-all"
                      style={{ width: `${Math.min(student.latest_risk?.dp_score ?? student.dropoutProbability ?? 0, 100)}%` }}
                    />
                  </div>
                  <span className="font-medium text-slate-700">{student.latest_risk?.dp_score ?? student.dropoutProbability ?? 0}%</span>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <RiskBadge tier={student.latest_risk?.risk_tier || student.riskLevel || 'green'} size="sm" />
              </td>
              <td className="px-6 py-4 text-slate-600 max-w-xs truncate">
                {student.latest_risk?.explanation || student.riskExplanation || 'No risk data available'}
              </td>
              <td className="px-6 py-4">
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default RiskTable
