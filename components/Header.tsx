import React from 'react';
import { UserProfile } from '../types';

interface HeaderProps {
  user: UserProfile;
  isSyncing?: boolean;
}

const Header: React.FC<HeaderProps> = ({ user, isSyncing }) => {
  return (
    <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shrink-0">
      <div className="flex items-center space-x-4">
        <div>
          <h2 className="text-lg font-black text-slate-800 leading-tight">Welcome back, {user.name}</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{user.role} Health Portal</p>
        </div>
        {isSyncing && (
          <div className="flex items-center space-x-2 bg-teal-50 px-3 py-1 rounded-full animate-in fade-in zoom-in duration-300">
            <div className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(20,184,166,1)]"></div>
            <span className="text-[9px] font-black text-teal-600 uppercase tracking-widest">Cloud Syncing</span>
          </div>
        )}
      </div>
      <div className="flex items-center space-x-6">
        <div className="text-right hidden sm:block">
          <p className="text-xs font-black text-slate-900 mb-0.5">{user.email}</p>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Age: {user.age} • {user.gender}</p>
        </div>
        <div className="h-10 w-10 bg-teal-600 text-white rounded-2xl flex items-center justify-center font-black shadow-lg shadow-teal-600/20 transform hover:scale-105 transition-transform cursor-pointer">
          {user.name.charAt(0)}
        </div>
      </div>
    </header>
  );
};

export default Header;