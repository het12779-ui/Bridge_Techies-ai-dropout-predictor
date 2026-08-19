import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { ClipboardList, CheckCircle, Clock, AlertCircle } from 'lucide-react'

const InterventionLog = () => {
  const [interventions, setInterventions] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    fetchInterventions()
  }, [])

  const fetchInterventions = async () => {
    try {
      const res = await api.get('/interventions')
      setInterventions(res.data || [])
    } catch (err) {
      console.error('Interventions fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await api.put(`/interventions/${id}`, { status: newStatus })
      fetchInterventions()
    } catch (err) {
      console.error('Status update error:', err)
    }
  }

  const filtered = filter 
    ? interventions.filter(i => i.status === filter)
    : interventions

  const statusIcon = (status) => {
    switch(status) {
      case 'resolved': return <CheckCircle className="h-4 w-4 text-emerald-500" />
      case 'in-progress': return <Clock className="h-4 w-4 text-amber-500" />
      default: return <AlertCircle className="h-4 w-4 text-slate-400" />
    }
  }

  return (
    <div className="space-y-6 animate-fade-in p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Intervention Log</h1>
          <p className="text-sm text-slate-500 mt-1">Track and manage student interventions</p>
        </div>
        <div className="flex gap-2">
          {['contacted', 'in-progress', 'resolved'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(filter === status ? '' : status)}
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors ${
                filter === status 
                  ? 'bg-accent-blue text-white shadow-sm' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
          {filter && (
            <button
              onClick={() => setFilter('')}
              className="text-xs text-slate-500 hover:text-slate-700 underline ml-1 self-center"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="rounded-card bg-white shadow-card overflow-hidden border border-slate-200">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
              <th className="px-6 py-4 font-medium">Student ID</th>
              <th className="px-6 py-4 font-medium">Type</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium">Date</th>
              <th className="px-6 py-4 font-medium">Notes</th>
              <th className="px-6 py-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i}><td colSpan="6" className="px-6 py-4"><div className="h-4 bg-slate-100 rounded animate-pulse" /></td></tr>
              ))
            ) : filtered.length > 0 ? (
              filtered.map(int => (
                <tr key={int.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-mono text-xs text-slate-600">{String(int.student_id || '').slice(0, 8)}...</td>
                  <td className="px-6 py-4 font-medium text-slate-900">{int.intervention_type}</td>
                  <td className="px-6 py-4">
                    <span className="flex items-center gap-1.5">
                      {statusIcon(int.status)}
                      <span className={`text-xs font-medium capitalize ${
                        int.status === 'resolved' ? 'text-emerald-700' :
                        int.status === 'in-progress' ? 'text-amber-700' :
                        'text-slate-600'
                      }`}>
                        {int.status}
                      </span>
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{new Date(int.created_at).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-slate-600 max-w-xs truncate">{int.notes || '-'}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      {int.status !== 'in-progress' && int.status !== 'resolved' && (
                        <button
                          onClick={() => handleStatusUpdate(int.id, 'in-progress')}
                          className="rounded-button border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors shadow-2xs"
                        >
                          Start
                        </button>
                      )}
                      {int.status !== 'resolved' && (
                        <button
                          onClick={() => handleStatusUpdate(int.id, 'resolved')}
                          className="rounded-button bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-700 transition-colors shadow-2xs"
                        >
                          Resolve
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                  <ClipboardList className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                  <p>No interventions found.</p>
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
