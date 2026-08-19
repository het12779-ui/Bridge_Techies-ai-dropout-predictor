import React from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export const DepartmentChart = ({ data = [] }) => {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis dataKey="department" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} />
          <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'white', 
              border: '1px solid #e2e8f0', 
              borderRadius: '8px',
              fontSize: '12px'
            }} 
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Bar dataKey="green" name="Low Risk" fill="#10b981" radius={[4, 4, 0, 0]} />
          <Bar dataKey="amber" name="Medium Risk" fill="#f59e0b" radius={[4, 4, 0, 0]} />
          <Bar dataKey="red" name="High Risk" fill="#ef4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export const DepartmentRiskChart = DepartmentChart
export default DepartmentChart
