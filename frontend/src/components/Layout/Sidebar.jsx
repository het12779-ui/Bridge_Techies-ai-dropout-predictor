import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { NAV_ITEMS } from '@/utils/constants';
import { cn } from '@/utils/cn';
import { LogOut } from 'lucide-react';

export const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userRole = user?.role || 'mentor';

  return (
    <aside className="hidden md:flex flex-col h-screen w-64 fixed left-0 top-0 bg-[#131b2e] text-[#bec6e0] p-4 gap-2 z-30 shrink-0 border-r border-slate-800 selection:bg-slate-700">
      {/* Branding */}
      <div className="flex items-center gap-3 px-3 py-3 mb-6">
        <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
          E
        </div>
        <div>
          <h1 className="font-bold text-lg text-white font-headline-sm tracking-tight leading-tight">
            EduPredict
          </h1>
          <p className="text-xs text-slate-400 font-mono capitalize">
            {userRole === 'admin' ? 'Institutional Admin' : 'Academic Mentor'}
          </p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          if (!item.roles.includes(userRole)) return null;
          const isActive = location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path));

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 active:scale-[0.98]',
                isActive
                  ? 'bg-[#3f465c] text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              )}
            >
              <span className="material-symbols-outlined text-xl">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Info & Logout Button */}
      <div className="pt-4 mt-auto border-t border-slate-800/80 px-2 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs shrink-0 border border-blue-500/30">
            {user?.name ? user.name.charAt(0) : userRole.charAt(0).toUpperCase()}
          </div>
          <div className="truncate">
            <p className="text-xs font-medium text-white truncate">{user?.name || user?.email || 'Faculty Member'}</p>
            <p className="text-[10px] text-slate-400 font-mono truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          title="Sign out"
          className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-white/5 rounded-md transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
