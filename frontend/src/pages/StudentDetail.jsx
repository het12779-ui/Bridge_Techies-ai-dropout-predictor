import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { RiskBadge } from '../components/ui/RiskBadge'
import { StudentRadarChart } from '../components/data-display/RadarChart'
import { TrendChart } from '../components/data-display/TrendChart'
import { InterventionCard } from '../components/intervention/InterventionCard'
import { ArrowLeft, MessageSquare, ClipboardList } from 'lucide-react'

const StudentDetail = () => {
  const { studentId } = useParams()
  const navigate = useNavigate()
  const [student, setStudent] = useState(null)
  const [recommendations, setRecommendations] = useState([])
  const [interventions, setInterventions] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    fetchStudentData()
  }, [studentId])

  const fetchStudentData = async () => {
    try {
      const [studentRes, recRes, intRes] = await Promise.all([
        api.get(`/students/${studentId}`),
        api.get(`/interventions/recommend/${studentId}`),
        api.get(`/interventions?student_id=${studentId}`)
      ])
      
      setStudent(studentRes.data)
      setRecommendations(recRes.data.recommendations || [])
      setInterventions(intRes.data || [])
    } catch (err) {
      console.error('Student detail error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAssignIntervention = async (type) => {
    try {
      await api.post('/interventions', {
        student_id: studentId,
        intervention_type: type,
        notes: `Auto-assigned: ${type}`
      })
      fetchStudentData()
    } catch (err) {
      console.error('Assign intervention error:', err)
    }
  }

  const tierColorMap = {
    red: '#ef4444',
    amber: '#f59e0b',
    green: '#10b981'
  }

  const trendData = [
    { week: 'Week 1', score: Math.max(0, (student?.latest_risk?.dp_score || 50) - 15) },
    { week: 'Week 2', score: Math.max(0, (student?.latest_risk?.dp_score || 50) - 8) },
    { week: 'Week 3', score: Math.max(0, (student?.latest_risk?.dp_score || 50) - 3) },
    { week: 'Week 4', score: student?.latest_risk?.dp_score || 50 },
  ]

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="animate-pulse text-slate-400">Loading student profile...</div>
      </div>
    )
  }

  if (!student) {
    return (
      <div className="flex h-96 flex-col items-center justify-center">
        <p className="text-slate-500">Student not found</p>
        <button 
          onClick={() => navigate('/dashboard')}
          className="mt-4 text-accent-blue hover:underline font-medium"
        >
          Back to Dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/dashboard')}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{student.name}</h1>
            <p className="text-sm text-slate-500 font-mono">{student.roll_number} • {student.department} • Batch {student.batch_year}</p>
          </div>
          <RiskBadge tier={student.latest_risk?.risk_tier || 'green'} size="lg" />
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => navigate(`/chat/${studentId}`)}
            className="flex items-center gap-2 rounded-button border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
          >
            <MessageSquare className="h-4 w-4" />
            Message Student
          </button>
          <button
            onClick={() => handleAssignIntervention('General Check-in')}
            className="flex items-center gap-2 rounded-button bg-accent-blue px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 transition-colors shadow-sm"
          >
            <ClipboardList className="h-4 w-4" />
            Log Intervention
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <nav className="flex gap-6">
          {['overview', 'interventions'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-medium transition-colors ${
                activeTab === tab 
                  ? 'border-b-2 border-accent-blue text-accent-blue' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Mini Stats */}
          <div className="lg:col-span-3 grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="rounded-card bg-white p-4 shadow-card border border-slate-100">
              <p className="text-xs text-slate-500 uppercase tracking-wider">Attendance</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{student.attendance?.current_pct || 0}%</p>
            </div>
            <div className="rounded-card bg-white p-4 shadow-card border border-slate-100">
              <p className="text-xs text-slate-500 uppercase tracking-wider">GPA</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{student.academic?.semester_gpa || 0}</p>
            </div>
            <div className="rounded-card bg-white p-4 shadow-card border border-slate-100">
              <p className="text-xs text-slate-500 uppercase tracking-wider">LMS Login</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{student.behaviour?.lms_login_recency_days || 0}d ago</p>
            </div>
            <div className="rounded-card bg-white p-4 shadow-card border border-slate-100">
              <p className="text-xs text-slate-500 uppercase tracking-wider">Fee Status</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {student.socio_economic?.fee_delay_streak > 0 ? `${student.socio_economic.fee_delay_streak} delays` : 'Clear'}
              </p>
            </div>
          </div>

          {/* Radar Chart */}
          <div className="rounded-card bg-white p-5 shadow-card border border-slate-100">
            <h3 className="font-medium text-slate-900 mb-4">Risk Dimensions</h3>
            <StudentRadarChart 
              data={{
                attendance: (student.attendance?.current_pct || 0) / 10,
                academic: (student.academic?.semester_gpa || 0),
                behaviour: 10 - Math.min((student.behaviour?.lms_login_recency_days || 0), 10),
                socio: 10 - (student.socio_economic?.fee_delay_streak || 0) * 2
              }}
              tierColor={tierColorMap[student.latest_risk?.risk_tier] || '#3b82f6'}
            />
          </div>

          {/* Explanation */}
          <div className="rounded-card bg-white p-5 shadow-card border border-slate-100">
            <h3 className="font-medium text-slate-900 mb-4">Risk Explanation</h3>
            <div className="space-y-3">
              <p className="text-sm text-slate-600 leading-relaxed">
                {student.latest_risk?.explanation || 'No risk analysis available.'}
              </p>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Engine Used</p>
                <p className="text-sm font-medium text-slate-700 capitalize">{student.latest_risk?.engine_used || 'N/A'}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Dropout Probability</p>
                <p className="text-2xl font-bold text-slate-900">{student.latest_risk?.dp_score || 0}%</p>
              </div>
            </div>
          </div>

          {/* Trend */}
          <div className="rounded-card bg-white p-5 shadow-card border border-slate-100">
            <h3 className="font-medium text-slate-900 mb-4">4-Week Trend</h3>
            <TrendChart 
              data={trendData} 
              color={tierColorMap[student.latest_risk?.risk_tier] || '#3b82f6'} 
            />
          </div>

          {/* Recommendations */}
          <div className="lg:col-span-3">
            <h3 className="font-medium text-slate-900 mb-4">Recommended Interventions</h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {recommendations.map((rec, idx) => (
                <InterventionCard
                  key={idx}
                  type={rec.type}
                  description={rec.description}
                  priority={rec.priority}
                  icon={rec.icon}
                  assigned={interventions.some(i => i.intervention_type === rec.type && i.status !== 'resolved')}
                  onAssign={() => handleAssignIntervention(rec.type)}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'interventions' && (
        <div className="rounded-card bg-white shadow-card overflow-hidden border border-slate-100">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <th className="px-6 py-4 font-medium">Type</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {interventions.length > 0 ? interventions.map(int => (
                <tr key={int.id}>
                  <td className="px-6 py-4 font-medium text-slate-900">{int.intervention_type}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                      int.status === 'resolved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                      int.status === 'in-progress' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                      'bg-slate-100 text-slate-600'
                    }`}>
                      {int.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{new Date(int.created_at).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-slate-600">{int.notes || '-'}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-slate-500">
                    No interventions logged yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default StudentDetail
