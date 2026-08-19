import React from 'react'
import { Radar, RadarChart as RechartsRadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts'

export const StudentRadarChart = ({ data = {}, tierColor = '#3b82f6' }) => {
  const chartData = [
    { subject: 'Attendance', score: data.attendance || 5, fullMark: 10 },
    { subject: 'Academic', score: data.academic || 5, fullMark: 10 },
    { subject: 'Behaviour', score: data.behaviour || 5, fullMark: 10 },
    { subject: 'Socio-Eco', score: data.socio || 5, fullMark: 10 },
  ]

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsRadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ fill: '#64748b', fontSize: 12, fontFamily: 'Inter' }} 
          />
          <PolarRadiusAxis angle={30} domain={[0, 10]} tick={false} axisLine={false} />
          <Radar
            name="Score"
            dataKey="score"
            stroke={tierColor}
            fill={tierColor}
            fillOpacity={0.15}
            strokeWidth={2}
          />
        </RechartsRadarChart>
      </ResponsiveContainer>
    </div>
  )
}

export const RadarChart = StudentRadarChart
export default StudentRadarChart
