import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { StatCard } from '../components/ui/StatCard'
import { RiskTable } from '../components/data-display/RiskTable'
import { DepartmentChart } from '../components/data-display/DepartmentChart'
import { Users, AlertTriangle, AlertOctagon, ClipboardList } from 'lucide-react'

const Dashboard = () => {
  const [stats, setStats] = useState(null)
  const [students, setStudents] = useState([])
  const [deptData, setDeptData] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterTier, setFilterTier] = useState('')

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [statsRes, studentsRes, deptRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/students?limit=50'),
        api.get('/dashboard/department-risk')
      ])
      
      setStats(statsRes.data)
      setStudents(studentsRes.data)
      setDeptData(deptRes.data)
    } catch (err) {
      console.error('Dashboard fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredStudents = filterTier 
    ? students.filter(s => s.latest_risk?.risk_tier === filterTier)
    : students

  const handleFilter = (tier) => {
    setFilterTier(filterTier === tier ? '' : tier)
  }

  return (
    <div className="space-y-6 animate-fade-in p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Monitor student risk and interventions</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Total Students" 
          value={stats?.total_students || 0} 
          icon={Users} 
          iconColor="bg-accent-blue"
        />
        <StatCard 
          title="High Risk" 
          value={stats?.high_risk || 0} 
          delta="Requires immediate attention"
          deltaType="negative"
          icon={AlertOctagon} 
          iconColor="bg-risk-red"
        />
        <StatCard 
          title="Medium Risk" 
          value={stats?.medium_risk || 0} 
          icon={AlertTriangle} 
          iconColor="bg-risk-amber"
        />
        <StatCard 
          title="Pending Interventions" 
          value={stats?.pending_interventions || 0} 
          icon={ClipboardList} 
          iconColor="bg-violet-500"
        />
      </div>

      {/* Charts & Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Student Risk Overview</h2>
            <div className="flex gap-2">
              {['red', 'amber', 'green'].map(tier => (
                <button
                  key={tier}
                  onClick={() => handleFilter(tier)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    filterTier === tier 
                      ? tier === 'red' ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-500' :
                        tier === 'amber' ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-500' :
                        'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tier === 'red' ? 'High' : tier === 'amber' ? 'Medium' : 'Low'} Risk
                </button>
              ))}
              {filterTier && (
                <button 
                  onClick={() => setFilterTier('')}
                  className="text-xs text-slate-500 hover:text-slate-700 underline ml-1"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <RiskTable students={filteredStudents} loading={loading} />
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Risk by Department</h2>
          <div className="rounded-card bg-white p-5 shadow-card">
            {deptData.length > 0 ? (
              <DepartmentChart data={deptData} />
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-400 text-sm">
                No department data available
              </div>
            )}
          </div>
          
          <div className="rounded-card bg-white p-5 shadow-card">
            <h3 className="font-medium text-slate-900 mb-3">Recent Alerts</h3>
            <div className="space-y-3">
              {students.slice(0, 5).map(student => (
                <div key={student.id} className="flex items-center gap-3">
                  <div className={`h-2 w-2 rounded-full ${
                    student.latest_risk?.risk_tier === 'red' ? 'bg-rose-500' :
                    student.latest_risk?.risk_tier === 'amber' ? 'bg-amber-500' : 'bg-emerald-500'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{student.name}</p>
                    <p className="text-xs text-slate-500">{student.department}</p>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">{student.latest_risk?.dp_score || 0}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
