
import React from 'react';
import { UserProfile, UserRole } from '../types';

interface SidebarProps {
  user: UserProfile;
  currentPage: string;
  setCurrentPage: (page: string) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, currentPage, setCurrentPage, onLogout }) => {
  const isDoctor = user.role === UserRole.DOCTOR;
  
  // Define menu items based on user role
  const navItems = isDoctor 
    ? [
        { id: 'dashboard', label: 'Patient List', icon: '👥' },
        { id: 'appointments', label: 'Clinical Schedule', icon: '📅' },
        { id: 'profile', label: 'My Profile', icon: '⚙️' },
      ]
    : [
        { id: 'dashboard', label: 'Dashboard', icon: '📊' },
        { id: 'medications', label: 'Medications', icon: '💊' },
        { id: 'records', label: 'Health Records', icon: '📝' },
        { id: 'appointments', label: 'Appointments', icon: '📅' },
        { id: 'education', label: 'Learning Hub', icon: '🎓' },
        { id: 'profile', label: 'Profile Settings', icon: '⚙️' },
      ];

  return (
    <div className="w-64 bg-slate-900 text-white flex flex-col h-full hidden md:flex shrink-0">
      <div className="p-6">
        <div className="flex items-center space-x-2 mb-1">
          <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-xl">🧬</div>
          <h1 className="text-xl font-black text-white tracking-tight">RenalCare Pro</h1>
        </div>
        <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-black opacity-60">
          {isDoctor ? 'Clinical Administrator' : 'Patient Monitoring'}
        </p>
      </div>
      
      <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentPage(item.id)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
              currentPage === item.id 
                ? 'bg-teal-600 text-white shadow-lg shadow-teal-900/50' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <span className={`text-lg transition-transform group-hover:scale-110 ${currentPage === item.id ? 'opacity-100' : 'opacity-70'}`}>
              {item.icon}
            </span>
            <span className="font-black text-xs uppercase tracking-widest">{item.label}</span>
          </button>
        ))}
      </nav>
      
      <div className="p-4 border-t border-slate-800/50">
        <button
          onClick={onLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-rose-400 hover:bg-rose-500/10 transition-all font-black text-xs uppercase tracking-widest"
        >
          <span>🚪</span>
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
