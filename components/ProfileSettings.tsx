import React, { useState } from 'react';
import { UserProfile } from '../types';

interface ProfileSettingsProps {
  user: UserProfile;
  onUpdate: (data: Partial<UserProfile>) => void;
}

const ProfileSettings: React.FC<ProfileSettingsProps> = ({ user, onUpdate }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    contactNumber: user.contactNumber,
    age: user.age,
    password: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updateData = { ...formData };
    if (!updateData.password) {
      delete (updateData as any).password;
    }
    onUpdate(updateData);
    alert('Profile updated and synced to clinical cloud successfully!');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-2xl font-black text-slate-900 flex items-center">
              <span className="w-10 h-10 bg-teal-50 rounded-2xl flex items-center justify-center mr-4 text-teal-600">👤</span>
              Personal Identity
            </h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1 ml-14">Identity and Contact Profile</p>
          </div>
          <div className="hidden md:flex items-center space-x-2 px-4 py-2 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Account Status:</span>
            <span className="text-[10px] font-black text-teal-600 uppercase tracking-widest">✓ Verified Cloud ID</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Legal Full Name</label>
            <input 
              type="text" 
              value={formData.name} 
              onChange={e => setFormData({...formData, name: e.target.value})}
              className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-teal-500 outline-none text-sm font-bold"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email (Account Recovery)</label>
              <input 
                type="email" 
                readOnly
                value={formData.email} 
                className="w-full px-6 py-4 bg-slate-100 border border-slate-200 rounded-2xl text-slate-400 text-sm font-bold cursor-not-allowed"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mobile Contact</label>
              <input 
                type="text" 
                value={formData.contactNumber} 
                onChange={e => setFormData({...formData, contactNumber: e.target.value})}
                className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-teal-500 outline-none text-sm font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Age</label>
              <input 
                type="number" 
                value={formData.age} 
                onChange={e => setFormData({...formData, age: parseInt(e.target.value)})}
                className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-teal-500 outline-none text-sm font-bold"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Gender Identity</label>
              <div className="px-6 py-4 bg-slate-100 border border-slate-200 rounded-2xl text-slate-500 text-sm font-black uppercase">
                {user.gender}
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center">
              <span className="w-6 h-6 bg-rose-50 rounded-lg flex items-center justify-center mr-3 text-rose-500 text-xs">🔒</span>
              Security Update
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">New Password</label>
                <input 
                  type="password" 
                  placeholder="Leave blank to keep current"
                  onChange={e => setFormData({...formData, password: e.target.value})}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-teal-500 outline-none text-sm font-bold"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Confirm Password</label>
                <input 
                  type="password" 
                  placeholder="Repeat new password"
                  onChange={e => {
                    const confirmInput = e.target;
                    if (confirmInput.value !== formData.password) {
                      confirmInput.setCustomValidity("Passwords don't match");
                    } else {
                      confirmInput.setCustomValidity("");
                    }
                  }}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-teal-500 outline-none text-sm font-bold"
                />
              </div>
            </div>
          </div>
          
          <button
            type="submit"
            className="w-full py-5 bg-teal-600 text-white font-black text-xs uppercase tracking-widest rounded-2xl hover:bg-teal-700 transition-all shadow-xl shadow-teal-600/20 active:scale-[0.98]"
          >
            Update Profile
          </button>
        </form>
      </div>

    </div>
  );
};

export default ProfileSettings;