import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip
} from 'recharts';

const RadarDimensionChart = ({ attendance = 75, academic = 70, behaviour = 80, socio = 75 }) => {
  const data = [
    { subject: 'Attendance', score: attendance, fullMark: 100 },
    { subject: 'Academics', score: academic, fullMark: 100 },
    { subject: 'Behaviour', score: behaviour, fullMark: 100 },
    { subject: 'Socio-Economic', score: socio, fullMark: 100 },
  ];

  return (
    <div className="h-56 w-full flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
          <PolarGrid stroke="#334155" />
          <PolarAngleAxis 
            dataKey="subject" 
            stroke="#94a3b8" 
            fontSize={11} 
            tickLine={false}
          />
          <PolarRadiusAxis 
            angle={30} 
            domain={[0, 100]} 
            stroke="#475569" 
            fontSize={9} 
          />
          <Tooltip 
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="bg-slate-900 border border-slate-700 px-3 py-1.5 rounded-lg shadow-lg text-xs">
                    <span className="font-semibold text-slate-200">{payload[0].payload.subject}: </span>
                    <span className="text-sky-400 font-mono font-bold">{payload[0].value}/100</span>
                  </div>
                );
              }
              return null;
            }}
          />
          <Radar
            name="Student Resilience"
            dataKey="score"
            stroke="#0ea5e9"
            fill="#0ea5e9"
            fillOpacity={0.4}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RadarDimensionChart;
