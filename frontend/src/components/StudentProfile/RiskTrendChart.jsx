import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

const RiskTrendChart = ({ history = [], currentScore = 50 }) => {
  // If historical data points exist, map them, else simulate 4 weekly data points leading to currentScore
  let chartData = [];

  if (history.length >= 4) {
    chartData = history.slice(-4).map((h, idx) => ({
      week: `Wk ${idx + 1}`,
      dp: h.dp_score,
    }));
  } else {
    // Generate smooth 4-week simulation
    const w1 = Math.min(95, Math.max(10, currentScore - 12 + Math.floor(Math.random() * 8)));
    const w2 = Math.min(95, Math.max(10, currentScore - 6 + Math.floor(Math.random() * 6)));
    const w3 = Math.min(95, Math.max(10, currentScore - 2 + Math.floor(Math.random() * 4)));
    chartData = [
      { week: 'Wk 1', dp: w1 },
      { week: 'Wk 2', dp: w2 },
      { week: 'Wk 3', dp: w3 },
      { week: 'Wk 4 (Now)', dp: currentScore },
    ];
  }

  return (
    <div className="h-44 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
          <XAxis dataKey="week" stroke="#64748b" fontSize={10} tickLine={false} />
          <YAxis stroke="#64748b" fontSize={10} domain={[0, 100]} tickLine={false} />
          <Tooltip
            content={({ active, payload, label }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="bg-slate-900 border border-slate-700 px-2.5 py-1.5 rounded-lg shadow-lg text-xs">
                    <span className="text-slate-400">{label}: </span>
                    <span className="text-white font-mono font-bold">{payload[0].value}% DP</span>
                  </div>
                );
              }
              return null;
            }}
          />
          <ReferenceLine y={70} stroke="#f43f5e" strokeDasharray="3 3" />
          <ReferenceLine y={40} stroke="#f59e0b" strokeDasharray="3 3" />
          <Line
            type="monotone"
            dataKey="dp"
            stroke="#38bdf8"
            strokeWidth={2.5}
            dot={{ r: 4, fill: '#0284c7', strokeWidth: 1.5, stroke: '#ffffff' }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RiskTrendChart;
