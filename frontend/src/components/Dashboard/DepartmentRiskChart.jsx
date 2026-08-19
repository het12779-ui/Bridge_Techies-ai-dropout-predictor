import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';

const DepartmentRiskChart = ({ data }) => {
  const chartData = data.map((d) => ({
    name: d.department.replace('Engineering', 'Eng.').replace('Communication', 'Comm.'),
    Red: d.red,
    Amber: d.amber,
    Green: d.green,
    total: d.total,
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-700 p-3 rounded-xl shadow-xl text-xs space-y-1">
          <div className="font-bold text-slate-200">{label}</div>
          <div className="text-rose-400 font-semibold">Critical Red: {payload[0]?.value}</div>
          <div className="text-amber-400 font-semibold">Moderate Amber: {payload[1]?.value}</div>
          <div className="text-emerald-400 font-semibold">Safe Green: {payload[2]?.value}</div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-card rounded-2xl border border-slate-800 p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-sm font-bold text-slate-100">Batch & Department Risk Distribution</h2>
          <p className="text-xs text-slate-400">Aggregated breakdown across 5 engineering disciplines</p>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
            <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
              formatter={(value) => <span className="text-slate-300 font-medium">{value} Tier</span>}
            />
            <Bar dataKey="Red" fill="#f43f5e" radius={[4, 4, 0, 0]} stackId="a" />
            <Bar dataKey="Amber" fill="#f59e0b" radius={[4, 4, 0, 0]} stackId="a" />
            <Bar dataKey="Green" fill="#10b981" radius={[4, 4, 0, 0]} stackId="a" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default DepartmentRiskChart;
