import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { StatCard } from '../components/ui/StatCard'
import { DepartmentChart } from '../components/data-display/DepartmentChart'
import { Users, TrendingUp, ClipboardList, AlertTriangle, Upload, CheckCircle2, AlertCircle } from 'lucide-react'
import { useAppState } from '../context/AppStateContext'

const STREAMS = [
  'CE',
  'IT',
  'Civil',
  'Mechanical',
  'Electronics & Comm.',
  'Chemical',
  'Electrical & Electronics'
]

const AdminAnalytics = () => {
  const [stats, setStats] = useState(null)
  const [deptData, setDeptData] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedStream, setSelectedStream] = useState('')
  const [uploading, setUploading] = useState(false)
  const [notification, setNotification] = useState(null)

  const { fetchStudents, fetchStats } = useAppState()

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const [statsRes, deptRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/dashboard/department-risk')
      ])
      setStats(statsRes.data)
      setDeptData(deptRes.data)
    } catch (err) {
      console.error('Analytics error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!selectedStream) {
      setNotification({
        type: 'error',
        message: 'Please select a Stream before uploading a CSV file.'
      })
      e.target.value = ''
      return
    }

    setUploading(true)
    setNotification(null)

    const formData = new FormData()
    formData.append('file', file)
    formData.append('stream', selectedStream)

    try {
      const res = await api.post('/students/bulk-upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      const data = res.data
      const summary = data.summary || {}
      const newlyAdded = summary.newlyAdded || data.students?.length || 0
      const highRisk = summary.highRisk || 0
      const mediumRisk = summary.mediumRisk || 0
      const streamName = summary.stream || selectedStream

      setNotification({
        type: 'success',
        message: `${newlyAdded} students added to ${streamName} — ${highRisk} High / ${mediumRisk} Medium risk detected.`
      })

      // Refetch both local analytics and global app context stats/students
      await fetchAnalytics()
      if (fetchStudents) await fetchStudents()
      if (fetchStats) await fetchStats()
    } catch (err) {
      const errMsg = err.response?.data?.detail || err.response?.data?.error || err.message || 'CSV Upload failed'
      setNotification({
        type: 'error',
        message: errMsg
      })
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const totalStuds = stats?.total_students || 0
  const highRiskCount = stats?.high_risk || stats?.high_risk_count || 0
  const retentionPct = totalStuds > 0 ? (((totalStuds - highRiskCount) / totalStuds) * 100).toFixed(1) : '100.0'

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Analytics</h1>
        <p className="text-sm text-slate-500 mt-1">Institution-wide student success metrics & bulk ERP data ingestion</p>
      </div>

      {notification && (
        <div
          className={`flex items-center gap-3 p-4 rounded-xl text-sm font-medium border animate-slide-down ${
            notification.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span className="flex-1">{notification.message}</span>
          <button
            onClick={() => setNotification(null)}
            className="text-xs text-slate-400 hover:text-slate-600 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Total Students" 
          value={totalStuds} 
          icon={Users} 
          iconColor="bg-accent-blue"
        />
        <StatCard 
          title="Retention Rate" 
          value={`${retentionPct}%`} 
          icon={TrendingUp} 
          iconColor="bg-emerald-500"
        />
        <StatCard 
          title="Active Interventions" 
          value={stats?.pending_interventions || stats?.active_interventions || 0} 
          icon={ClipboardList} 
          iconColor="bg-violet-500"
        />
        <StatCard 
          title="High Risk Alerts" 
          value={highRiskCount} 
          icon={AlertTriangle} 
          iconColor="bg-risk-red"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-card bg-white p-5 shadow-card border border-slate-200">
          <h3 className="font-medium text-slate-900 mb-4">Risk Distribution by Department</h3>
          {deptData.length > 0 ? (
            <DepartmentChart data={deptData} />
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-400">No data available</div>
          )}
        </div>

        <div className="rounded-card bg-white p-5 shadow-card border border-slate-200">
          <h3 className="font-medium text-slate-900 mb-4">Quick Actions</h3>
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/50 space-y-3">
              <div>
                <p className="font-semibold text-slate-900">Bulk Upload Students</p>
                <p className="text-xs text-slate-500">Select Stream and upload CSV with student records (Name, Attendance, CGPA, Backlog, Lms Login, Fee Structure)</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Target Stream *</label>
                  <select
                    value={selectedStream}
                    onChange={(e) => setSelectedStream(e.target.value)}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">-- Select Stream --</option>
                    {STREAMS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end">
                  <label
                    className={`w-full flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-white transition-all shadow-sm ${
                      !selectedStream || uploading
                        ? 'bg-slate-300 cursor-not-allowed'
                        : 'bg-accent-blue hover:bg-blue-600 cursor-pointer'
                    }`}
                  >
                    <Upload className="w-4 h-4" />
                    <span>{uploading ? 'Processing...' : 'Upload CSV'}</span>
                    <input
                      type="file"
                      accept=".csv"
                      disabled={!selectedStream || uploading}
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                  </label>
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
              <div>
                <p className="font-medium text-slate-900">Export Risk Report</p>
                <p className="text-xs text-slate-500">Download full risk analysis summary</p>
              </div>
              <button 
                onClick={() => alert('Export feature generates full PDF/CSV summary report.')}
                className="rounded-button border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-xs"
              >
                Export Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminAnalytics
