import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Plus, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface TopbarProps {
  onOpenAddModal: () => void;
  onToggleMobileMenu: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenAddModal, onToggleMobileMenu }) => {
  const navigate = useNavigate();
  const { currency, currencySymbol } = useAuth();

  return (
    <header className="h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-20 px-4 sm:px-6 flex items-center justify-between shadow-xs">
      {/* Left: Mobile hamburger & Page status */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="hidden sm:flex items-center space-x-2 text-xs text-slate-500 font-medium">
          <span>Finance Workspace</span>
          <span>/</span>
          <span className="text-slate-900 font-semibold">Dashboard</span>
        </div>
      </div>

      {/* Right: CTAs */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        <div className="hidden md:flex items-center space-x-1 px-2.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold text-blue-600">
          <span>{currencySymbol}</span>
          <span className="text-[10px] text-slate-600 uppercase">{currency}</span>
        </div>

        <button
          onClick={() => navigate('/statements/upload')}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 border border-slate-200 transition-all cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5 text-blue-600" />
          <span className="hidden sm:inline">Upload Statement</span>
        </button>

        <button
          onClick={onOpenAddModal}
          className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-xs font-bold text-white shadow-md shadow-blue-600/30 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Transaction</span>
        </button>

        <div className="relative pl-2 border-l border-slate-200">
          <button className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 relative transition-colors cursor-pointer">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
          </button>
        </div>
      </div>
    </header>
  );
};
