import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { motion } from 'framer-motion'
import { 
  ClipboardList, CheckCircle, Clock, AlertCircle, 
  Filter, Search, MoreHorizontal, Calendar, User
} from 'lucide-react'

const statusConfig = {
  contacted: { color: 'bg-slate-100 text-slate-700 border-slate-200', icon: Clock, label: 'Contacted' },
  'in-progress': { color: 'bg-amber-50 text-amber-700 border-amber-200', icon: AlertCircle, label: 'In Progress' },
  resolved: { color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle, label: 'Resolved' }
}

const typeColors = {
  'Academic Support': 'text-blue-600 bg-blue-50',
  'Attendance Support': 'text-violet-600 bg-violet-50',
  'Financial Aid': 'text-amber-600 bg-amber-50',
  'General Check-in': 'text-slate-600 bg-slate-50',
  'Parent Meeting': 'text-pink-600 bg-pink-50',
  'Counselling Session': 'text-teal-600 bg-teal-50'
}

const InterventionLog = () => {
  const [interventions, setInterventions] = useState([])
  const [students, setStudents] = useState({})
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      const [intRes, studRes] = await Promise.all([
        api.get('/interventions'),
        api.get('/students?limit=500')
      ])
      
      // Create student lookup map
      const studMap = {}
      studRes.data?.forEach(s => { studMap[s.id] = s })
      setStudents(studMap)
      setInterventions(intRes.data || [])
    } catch (err) { console.error(err) } 
    finally { setLoading(false) }
  }

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await api.put(`/interventions/${id}`, { status: newStatus })
      fetchData()
    } catch (err) { console.error(err) }
  }

  const filtered = interventions
    .filter(i => !filter || i.status === filter)
    .filter(i => !search || students[i.student_id]?.name?.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Intervention Log</h1>
          <p className="text-sm text-slate-500 mt-1">Track, manage, and resolve student interventions</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search student..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20 w-64"
            />
          </div>
          <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
            {Object.keys(statusConfig).map(status => (
              <button
                key={status}
                onClick={() => setFilter(filter === status ? '' : status)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  filter === status ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {statusConfig[status].label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-card bg-white shadow-card overflow-hidden border border-slate-200">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/50 text-xs uppercase tracking-wider text-slate-500">
              <th className="px-6 py-4 font-medium">Student</th>
              <th className="px-6 py-4 font-medium">Intervention</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium">Assigned</th>
              <th className="px-6 py-4 font-medium">Notes</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i}><td colSpan="6" className="px-6 py-4"><div className="h-10 bg-slate-100 rounded-lg animate-pulse" /></td></tr>
              ))
            ) : filtered.length > 0 ? (
              filtered.map((int, idx) => {
                const student = students[int.student_id]
                const StatusIcon = statusConfig[int.status]?.icon || Clock
                const typeStyle = typeColors[int.intervention_type] || 'text-slate-600 bg-slate-50'
                
                return (
                  <motion.tr 
                    key={int.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-xs font-bold text-slate-600">
                          {student?.name?.charAt(0) || '?'}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{student?.name || 'Unknown'}</p>
                          <p className="text-xs text-slate-500 font-mono">{student?.roll_number}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ${typeStyle}`}>
                        {int.intervention_type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${statusConfig[int.status]?.color}`}>
                        <StatusIcon className="h-3.5 w-3.5" />
                        {statusConfig[int.status]?.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      <div className="flex items-center gap-1.5 text-xs">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {new Date(int.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-xs text-slate-600 max-w-xs truncate">{int.notes || '-'}</p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {int.status !== 'in-progress' && (
                          <button onClick={() => handleStatusUpdate(int.id, 'in-progress')} className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-100 transition-colors">
                            Start
                          </button>
                        )}
                        {int.status !== 'resolved' && (
                          <button onClick={() => handleStatusUpdate(int.id, 'resolved')} className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-600 transition-colors">
                            Resolve
                          </button>
                        )}
                        <button className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600">
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                )
              })
            ) : (
              <tr>
                <td colSpan="6" className="px-6 py-16 text-center">
                  <ClipboardList className="mx-auto h-12 w-12 text-slate-200 mb-3" />
                  <p className="text-slate-500 font-medium">No interventions found</p>
                  <p className="text-sm text-slate-400 mt-1">Try adjusting your filters or search query</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default InterventionLog
