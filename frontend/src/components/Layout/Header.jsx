import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useAppState } from '@/context/AppStateContext';
import { Search, Bell, Settings as SettingsIcon, User, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

export const Header = () => {
  const { user, logout } = useAuth();
  const { filters, setFilters } = useAppState();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);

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
            value={filters?.search || ''}
            onChange={(e) => setFilters && setFilters({ search: e.target.value })}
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
          to="/profile"
          className="p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 rounded-full transition-colors cursor-pointer"
          title="Settings & Profile"
        >
          <SettingsIcon className="w-4 h-4" />
        </Link>

        <div className="h-6 w-[1px] bg-slate-200 mx-1"></div>

        {/* Profile Avatar & Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-slate-100 transition-colors text-left"
          >
            <div className="w-8 h-8 rounded-full overflow-hidden border border-slate-200 bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
              {user?.full_name?.charAt(0) || user?.name?.charAt(0) || 'D'}
            </div>
            <div className="hidden lg:block text-left">
              <p className="text-xs font-semibold text-slate-800 leading-tight">{user?.full_name || user?.name || 'Dr. Sharma'}</p>
              <p className="text-[10px] text-slate-400 font-mono capitalize leading-tight">{user?.role || 'Mentor'}</p>
            </div>
          </button>

          <AnimatePresence>
            {showDropdown && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-white border border-slate-200 shadow-xl py-2 z-50"
              >
                <div className="px-4 py-3 border-b border-slate-100">
                  <p className="text-sm font-medium text-slate-900">{user?.full_name || user?.name || 'Dr. Sharma'}</p>
                  <p className="text-xs text-slate-500">{user?.email || 'mentor@ldrphackathon.com'}</p>
                </div>
                <button 
                  onClick={() => { navigate('/profile'); setShowDropdown(false); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <User className="h-4 w-4" /> Profile & Settings
                </button>
                <button 
                  onClick={() => { navigate('/profile'); setShowDropdown(false); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <SettingsIcon className="h-4 w-4" /> Preferences
                </button>
                <div className="border-t border-slate-100 mt-1 pt-1">
                  <button 
                    onClick={() => { logout(); setShowDropdown(false); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default Header;
