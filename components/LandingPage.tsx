import React, { useState } from 'react';
import { UserRole, UserProfile } from '../types';

interface LandingPageProps {
  onLogin: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  onRegister: (data: Partial<UserProfile>) => Promise<{ success: boolean; message: string }>;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLogin, onRegister }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [role, setRole] = useState<UserRole>(UserRole.PATIENT);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    age: '',
    gender: 'Male' as 'Male' | 'Female',
    contactNumber: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (isLogin) {
        const result = await onLogin(formData.email, formData.password);
        if (!result.success) setError(result.message);
      } else {
        const result = await onRegister({
          ...formData,
          contactNumber: formData.contactNumber.replace(/\D/g, '').slice(-10),
          age: parseInt(formData.age) || 0,
          role: role
        });
        if (!result.success) setError(result.message);
      }
    } catch (err) {
      setError("An unexpected error occurred. Please check your internet connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row overflow-hidden">
      {/* Left Side: Branding and Hero */}
      <div className="hidden lg:flex lg:w-1/2 bg-teal-600 p-12 flex-col justify-between text-white relative">
        <div className="relative z-10">
          <h1 className="text-4xl font-black tracking-tight mb-4">RenalCare Pro</h1>
          <div className="w-12 h-1 bg-white/30 rounded-full mb-8"></div>
          <h2 className="text-6xl font-extrabold leading-tight mb-8">
            The next generation of <br />
            <span className="text-teal-200">Kidney Care</span> management.
          </h2>
          <p className="text-xl text-teal-50/80 max-w-lg">
            A centralized platform for patients and doctors with clinical history tracking, eGFR staging, and AI health summaries.
          </p>
        </div>
        
        <div className="grid grid-cols-2 gap-8 relative z-10">
          <div className="bg-white/10 p-6 rounded-2xl backdrop-blur-md">
            <p className="text-2xl font-bold">Cloud Identity</p>
            <p className="text-sm text-teal-100/60">Log in from any device. Your clinical history follows you automatically.</p>
          </div>
          <div className="bg-white/10 p-6 rounded-2xl backdrop-blur-md">
            <p className="text-2xl font-bold">Encrypted</p>
            <p className="text-sm text-teal-100/60">Secure persistent storage for your renal health biomarkers.</p>
          </div>
        </div>

        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-teal-500 rounded-full opacity-50 blur-3xl"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[300px] h-[300px] bg-teal-400 rounded-full opacity-30 blur-2xl"></div>
      </div>

      {/* Right Side: Auth Forms */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl shadow-slate-200 border border-slate-100 p-8 md:p-10">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-black text-slate-900 mb-2">
              {isLogin ? 'Sign In' : 'Create Account'}
            </h3>
            <p className="text-slate-500 text-sm">
              {isLogin 
                ? 'Your records will be synced across all devices' 
                : 'Join our renal health community today'}
            </p>
          </div>

          {!isLogin && (
            <div className="flex p-1 bg-slate-100 rounded-xl mb-8">
              <button
                onClick={() => setRole(UserRole.PATIENT)}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                  role === UserRole.PATIENT ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Patient
              </button>
              <button
                onClick={() => setRole(UserRole.DOCTOR)}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                  role === UserRole.DOCTOR ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Doctor
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-100 text-rose-600 text-xs font-bold rounded-lg animate-bounce">
                {error}
              </div>
            )}

            {!isLogin && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. John Doe"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none text-sm font-medium"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
              <input
                type="email"
                name="email"
                required
                placeholder="your@email.com"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none text-sm font-medium"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Password</label>
              <input
                type="password"
                name="password"
                required
                placeholder="••••••••"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none text-sm font-medium"
              />
            </div>

            {!isLogin && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Age</label>
                    <input
                      type="number"
                      name="age"
                      required={role === UserRole.PATIENT}
                      placeholder="Age"
                      value={formData.age}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none text-sm font-medium"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Gender</label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none text-sm font-black"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-4 rounded-2xl text-white font-black text-sm uppercase tracking-widest shadow-xl transition-all active:scale-95 flex justify-center items-center ${
                role === UserRole.PATIENT 
                  ? 'bg-teal-600 shadow-teal-600/20 hover:bg-teal-700' 
                  : 'bg-blue-600 shadow-blue-600/20 hover:bg-blue-700'
              } disabled:opacity-50`}
            >
              {isLoading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Authenticating...
                </span>
              ) : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-slate-100 text-center">
            <p className="text-sm text-slate-500">
              {isLogin ? "Don't have an account?" : "Already have an account?"}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="ml-2 font-black text-teal-600 hover:text-teal-700"
              >
                {isLogin ? 'Register' : 'Sign In'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;