import React from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { cn } from '@/utils/cn';

export const Layout = () => {
  const location = useLocation();

  const mobileNav = [
    { label: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
    { label: 'Students', path: '/students', icon: 'group' },
    { label: 'AI Mentor', path: '/chat', icon: 'smart_toy' },
    { label: 'Interventions', path: '/interventions', icon: 'history_edu' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Fixed Sidebar for Desktop */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 md:pl-64">
        <Header />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-20 md:pb-8">
          <Outlet />
        </main>

        {/* Mobile Bottom Navigation Bar (< 768px) */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#131b2e] border-t border-slate-800 flex items-center justify-around z-30 px-2">
          {mobileNav.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex flex-col items-center gap-1 text-[11px] font-medium transition-colors px-3 py-1.5 rounded-lg',
                  isActive ? 'text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
                )}
              >
                <span className="material-symbols-outlined text-xl">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default Layout;
