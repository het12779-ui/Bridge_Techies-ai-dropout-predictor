import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { StatCard } from '../components/ui/StatCard'
import { DepartmentChart } from '../components/data-display/DepartmentChart'
import { Users, TrendingUp, ClipboardList, AlertTriangle } from 'lucide-react'

const AdminAnalytics = () => {
  const [stats, setStats] = useState(null)
  const [deptData, setDeptData] = useState([])
  const [loading, setLoading] = useState(true)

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

  return (
    <div className="space-y-6 animate-fade-in p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Analytics</h1>
        <p className="text-sm text-slate-500 mt-1">Institution-wide student success metrics</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Total Students" 
          value={stats?.total_students || 0} 
          icon={Users} 
          iconColor="bg-accent-blue"
        />
        <StatCard 
          title="Retention Rate" 
          value={`${(((stats?.total_students - (stats?.high_risk || 0)) / (stats?.total_students || 1)) * 100).toFixed(1)}%`} 
          icon={TrendingUp} 
          iconColor="bg-emerald-500"
        />
        <StatCard 
          title="Active Interventions" 
          value={stats?.pending_interventions || 0} 
          icon={ClipboardList} 
          iconColor="bg-violet-500"
        />
        <StatCard 
          title="High Risk Alerts" 
          value={stats?.high_risk || 0} 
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
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border border-slate-200 p-4">
              <div>
                <p className="font-medium text-slate-900">Bulk Upload Students</p>
                <p className="text-sm text-slate-500">Upload CSV with student records</p>
              </div>
              <label className="cursor-pointer rounded-button bg-accent-blue px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 transition-colors shadow-sm">
                Upload CSV
                <input type="file" accept=".csv" className="hidden" onChange={async (e) => {
                  const file = e.target.files[0]
                  if (!file) return
                  const formData = new FormData()
                  formData.append('file', file)
                  try {
                    await api.post('/admin/upload-csv', formData, {
                      headers: { 'Content-Type': 'multipart/form-data' }
                    })
                    alert('Upload successful!')
                    fetchAnalytics()
                  } catch (err) {
                    alert('Upload failed: ' + (err.response?.data?.detail || 'Unknown error'))
                  }
                }} />
              </label>
            </div>
            
            <div className="flex items-center justify-between rounded-lg border border-slate-200 p-4">
              <div>
                <p className="font-medium text-slate-900">Export Risk Report</p>
                <p className="text-sm text-slate-500">Download full risk analysis</p>
              </div>
              <button 
                onClick={() => alert('Export feature would generate PDF/CSV summary report')}
                className="rounded-button border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-xs"
              >
                Export
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminAnalytics
