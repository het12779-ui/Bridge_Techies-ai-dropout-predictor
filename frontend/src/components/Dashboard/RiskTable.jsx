import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  ChevronRight, 
  AlertCircle,
  ExternalLink,
  MessageSquare
} from 'lucide-react';
import RiskBadge from '../Common/RiskBadge';

const RiskTable = ({ students, onSelectStudent, onOpenChat }) => {
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('desc'); // 'desc' or 'asc' for DP score

  const departments = Array.from(new Set(students.map((s) => s.department)));

  const filteredStudents = students
    .filter((s) => {
      const matchSearch =
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.roll_number.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase());

      const sTier = s.latest_risk?.risk_tier || 'Green';
      const matchTier = tierFilter === 'ALL' || sTier.toLowerCase() === tierFilter.toLowerCase();
      const matchDept = deptFilter === 'ALL' || s.department === deptFilter;

      return matchSearch && matchTier && matchDept;
    })
    .sort((a, b) => {
      const scoreA = a.latest_risk?.dp_score || 0;
      const scoreB = b.latest_risk?.dp_score || 0;
      return sortOrder === 'desc' ? scoreB - scoreA : scoreA - scoreB;
    });

  return (
    <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden flex flex-col">
      {/* Controls / Filter Bar */}
      <div className="p-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 bg-slate-900/40">
        <div className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative w-full max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, roll no, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-950/70 border border-slate-700/60 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Tier filter */}
          <div className="flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-slate-800">
            {['ALL', 'Red', 'Amber', 'Green'].map((tier) => (
              <button
                key={tier}
                onClick={() => setTierFilter(tier)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                  tierFilter === tier
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>

          {/* Department filter */}
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-sky-500"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          {/* Sort order button */}
          <button
            onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
            className="flex items-center gap-1 px-3 py-1.5 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-300 hover:text-slate-100 transition-colors"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>Score: {sortOrder === 'desc' ? 'High → Low' : 'Low → High'}</span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto min-h-[380px]">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900/80 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider text-[11px]">
            <tr>
              <th className="py-3 px-4">Student Info</th>
              <th className="py-3 px-4">Department & Batch</th>
              <th className="py-3 px-4">Dropout Risk (DP)</th>
              <th className="py-3 px-4">Primary SHAP / Rule Driver</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center py-12 text-slate-500">
                  No student records match the selected filters.
                </td>
              </tr>
            ) : (
              filteredStudents.map((s) => {
                const risk = s.latest_risk;
                const score = risk?.dp_score ?? 15.0;
                const tier = risk?.risk_tier ?? 'Green';
                const explanation = risk?.explanation || 'Standard attendance and academic pace.';

                return (
                  <tr
                    key={s.id}
                    className="hover:bg-slate-800/40 transition-colors group cursor-pointer"
                    onClick={() => onSelectStudent(s.id)}
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-100 text-sm group-hover:text-sky-400 transition-colors">
                        {s.name}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {s.roll_number} • {s.email}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-300">
                      <div className="font-medium">{s.department}</div>
                      <div className="text-[11px] text-slate-500">Batch {s.batch_year}</div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <RiskBadge tier={tier} score={score} size="md" />
                    </td>

                    <td className="py-3.5 px-4 text-slate-400 max-w-xs truncate" title={explanation}>
                      {explanation}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => onOpenChat(s.id)}
                          title="Open AI Mentor Guard"
                          className="p-1.5 text-slate-400 hover:text-sky-400 hover:bg-sky-500/10 rounded-lg transition-colors"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onSelectStudent(s.id)}
                          title="View 360 Diagnostic Profile"
                          className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      
      {/* Table Footer */}
      <div className="p-3 border-t border-slate-800/80 text-xs text-slate-400 flex items-center justify-between bg-slate-900/30">
        <span>Showing {filteredStudents.length} of {students.length} students</span>
        <span className="text-[11px] text-slate-500 font-mono">Realtime Inference: Ensemble v1.0</span>
      </div>
    </div>
  );
};

export default RiskTable;
