import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { useAppState } from '@/context/AppStateContext';
import { Search, Bell, Settings as SettingsIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Header = () => {
  const { user } = useAuth();
  const { filters, setFilters } = useAppState();

  return (
    <header className="h-16 px-6 bg-white border-b border-slate-200 flex items-center justify-between sticky top-0 z-20 shadow-soft">
      {/* Mobile Brand / Page Title */}
      <div className="flex items-center gap-3 md:w-64">
        <div className="md:hidden w-7 h-7 rounded bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
          E
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900 font-headline-sm hidden sm:block">
            Academic Success Intelligence
          </h2>
        </div>
      </div>

      {/* Global Search Input */}
      <div className="flex-1 max-w-md mx-4">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
            placeholder="Search students, roll numbers, alerts..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-button text-xs lg:text-sm font-sans text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
        </div>
      </div>

      {/* Actions & Mentor Avatar */}
      <div className="flex items-center gap-3">
        <button
          className="p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 rounded-full transition-colors relative cursor-pointer"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white"></span>
        </button>

        <Link
          to="/settings"
          className="p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 rounded-full transition-colors cursor-pointer"
          title="Settings"
        >
          <SettingsIcon className="w-4 h-4" />
        </Link>

        <div className="h-6 w-[1px] bg-slate-200 mx-1"></div>

        {/* Profile Avatar */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
            <img
              src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=256&auto=format&fit=crop"
              alt="Mentor Profile"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="hidden lg:block text-left">
            <p className="text-xs font-semibold text-slate-800 leading-tight">{user?.name || 'Dr. Sharma'}</p>
            <p className="text-[10px] text-slate-400 font-mono capitalize">{user?.role || 'Mentor'}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
