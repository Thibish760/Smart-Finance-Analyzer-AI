import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Receipt,
  PieChart,
  LineChart,
  Bot,
  FileSpreadsheet,
  Settings,
  LogOut,
  TrendingUp
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar: React.FC = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Statements', path: '/statements', icon: FileText },
    { name: 'Transactions', path: '/transactions', icon: Receipt },
    { name: 'Budgets', path: '/budgets', icon: PieChart },
    { name: 'Analytics', path: '/analytics', icon: LineChart },
    { name: 'AI Assistant', path: '/ai-assistant', icon: Bot },
    { name: 'Reports', path: '/reports', icon: FileSpreadsheet },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const realName = (user && 'full_name' in user && user.full_name)
    ? user.full_name
    : (user?.user_metadata?.full_name || user?.user_metadata?.name || (user?.email ? user.email.split('@')[0] : 'thibish760'));

  const realEmail = user?.email || (user?.email === undefined ? 'thibish760@gmail.com' : 'thibish760@gmail.com');
  const initialLetter = (realName.charAt(0) || 'T').toUpperCase();

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-slate-900 border-r border-slate-800 min-h-screen sticky top-0 z-30 font-sans select-none">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30">
            <TrendingUp className="w-5 h-5 text-white font-bold" />
          </div>
          <div>
            <h1 className="font-bold text-base text-white tracking-tight leading-none">Smart Finance</h1>
            <p className="text-xs text-blue-400 font-semibold mt-1">Analyzer AI</p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Profile Footer (Profile Initial Circle + Name + Email) */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 min-w-0 flex-1 mr-2">
            <div className="w-9 h-9 rounded-full bg-blue-600 border border-blue-400/40 flex items-center justify-center font-bold text-white text-sm shrink-0 shadow-md shadow-blue-600/30">
              {initialLetter}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate leading-tight">
                {realName}
              </p>
              <p className="text-[11px] text-slate-400 truncate leading-tight mt-0.5">
                {realEmail}
              </p>
            </div>
          </div>

          <button
            onClick={handleSignOut}
            title="Sign Out"
            className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
