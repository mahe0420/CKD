
import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { UserProfile, Symptom, Medication, TimingSlot } from '../types';
import { getCKDStage, calculateFluidGoal } from '../utils/calculations';
import { generateHealthSummary } from '../services/geminiService';

interface DashboardProps {
  user: UserProfile;
  addSymptom: (s: Symptom) => void;
  onAddMedications: (ms: Medication[]) => void;
  onLogFluid: (amount: number) => void;
  onTakeMed: (id: string, slot: TimingSlot) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, addSymptom, onAddMedications, onLogFluid, onTakeMed }) => {
  const [aiSummary, setAiSummary] = useState<string>('');
  const [loadingSummary, setLoadingSummary] = useState(false);
  
  const latestRecord = user.records[user.records.length - 1];
  const stageInfo = latestRecord ? getCKDStage(latestRecord.eGFR) : null;
  const today = new Date().toISOString().split('T')[0];

  const dailyFluidGoal = latestRecord ? calculateFluidGoal(user.weightKg || 70, latestRecord.eGFR) : 2000;
  const todayFluidLogs = user.fluidLogs.filter(log => log.date === today);
  const totalFluidToday = todayFluidLogs.reduce((acc, log) => acc + log.amountMl, 0);
  const fluidPercent = Math.min(100, (totalFluidToday / dailyFluidGoal) * 100);

  const handleGenerateSummary = async () => {
    setLoadingSummary(true);
    const summary = await generateHealthSummary(user.records, user.symptoms);
    setAiSummary(summary || '');
    setLoadingSummary(false);
  };

  const getCurrentTiming = (): TimingSlot => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'Morning';
    if (hour >= 12 && hour < 17) return 'Afternoon';
    if (hour >= 17 && hour < 21) return 'Evening';
    return 'Night';
  };

  const currentTiming = getCurrentTiming();
  
  const dueMeds = user.medications.filter(m => {
    const isScheduled = m.scheduledTimings.includes(currentTiming);
    const isTaken = m.takenSlots?.[today]?.includes(currentTiming);
    return isScheduled && !isTaken;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* AI Health Insight Section */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden relative">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h3 className="text-xl font-black text-slate-900 flex items-center">
              <span className="w-10 h-10 bg-teal-50 rounded-2xl flex items-center justify-center mr-4 text-teal-600 text-lg">🤖</span>
              AI Clinical Summary
            </h3>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Intelligent Health Analysis</p>
          </div>
          <button 
            onClick={handleGenerateSummary}
            disabled={loadingSummary || user.records.length === 0}
            className="px-6 py-3 bg-teal-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-teal-700 transition-all shadow-lg shadow-teal-600/20 disabled:opacity-50"
          >
            {loadingSummary ? 'Analyzing Clinical Data...' : 'Generate New Summary'}
          </button>
        </div>

        {aiSummary ? (
          <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 animate-in fade-in slide-in-from-top-2 duration-500">
            <div className="prose prose-sm max-w-none text-slate-600 whitespace-pre-wrap text-sm leading-relaxed">
              {aiSummary}
            </div>
            <div className="mt-6 pt-4 border-t border-slate-200 text-center">
              <button onClick={() => setAiSummary('')} className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-rose-500 transition-colors">Dismiss Summary</button>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center border-2 border-dashed border-slate-100 rounded-3xl">
            <p className="text-slate-400 text-sm font-medium">Click above to analyze your recent health trends using AI.</p>
          </div>
        )}
      </div>

      {/* Dynamic Medication Reminder Alert */}
      {dueMeds.length > 0 && (
        <div className="bg-teal-50 border-l-4 border-teal-500 p-6 rounded-r-3xl flex flex-col md:flex-row items-center justify-between shadow-lg shadow-teal-900/5 animate-in slide-in-from-top-4 duration-500">
          <div className="flex items-center space-x-5 mb-4 md:mb-0">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-2xl shadow-sm">💊</div>
            <div>
              <p className="text-teal-900 font-black text-sm uppercase tracking-tight">Active Window: {currentTiming} Doses</p>
              <p className="text-teal-600 text-xs font-bold">You have {dueMeds.length} tablet(s) scheduled for right now.</p>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {dueMeds.map(m => (
              <button 
                key={m.id}
                onClick={() => onTakeMed(m.id, currentTiming)}
                className="bg-teal-600 text-white px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-teal-600/20 hover:bg-teal-700 hover:-translate-y-1 transition-all active:scale-95"
              >
                 {m.medicineName} is Taken
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">CKD Stage</p>
            <h3 className={`text-xl font-black ${stageInfo?.color || 'text-slate-900'}`}>{stageInfo?.stage || 'No Data'}</h3>
          </div>
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Current eGFR</p>
            <h3 className="text-xl font-black text-slate-900">{latestRecord?.eGFR || '--'}</h3>
          </div>
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Fluid Goal</p>
            <h3 className="text-xl font-black text-slate-900">{dailyFluidGoal}ml</h3>
          </div>
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Today's Doses</p>
            <h3 className="text-xl font-black text-slate-900">
              {user.medications.reduce((acc, m) => acc + (m.takenSlots?.[today]?.length || 0), 0)} / {user.medications.reduce((acc, m) => acc + m.scheduledTimings.length, 0)}
            </h3>
          </div>
        </div>

        {/* Fluid Logging Widget */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">Fluid Tracking</h3>
            <span className="text-[9px] font-black bg-blue-50 text-blue-600 px-2 py-1 rounded-lg">Target: {dailyFluidGoal}ml</span>
          </div>
          <div className="flex items-end justify-between mb-2">
            <span className="text-3xl font-black text-slate-900">{totalFluidToday}ml</span>
            <span className="text-[10px] font-bold text-slate-400">{fluidPercent.toFixed(0)}%</span>
          </div>
          <div className="h-2.5 bg-slate-50 rounded-full overflow-hidden mb-6">
            <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${fluidPercent}%` }}></div>
          </div>
          <div className="flex space-x-2">
            <button onClick={() => onLogFluid(250)} className="flex-1 py-3 bg-blue-50 text-blue-600 text-[10px] font-black rounded-xl uppercase hover:bg-blue-100 transition-colors">+250ml</button>
            <button onClick={() => onLogFluid(500)} className="flex-1 py-3 bg-blue-600 text-white text-[10px] font-black rounded-xl uppercase hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200">+500ml</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Main Chart */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
            <h3 className="text-lg font-black text-slate-800 mb-8 uppercase tracking-tight flex items-center">
              <span className="w-8 h-8 bg-teal-50 rounded-lg flex items-center justify-center mr-3 text-sm">📈</span>
              Kidney Function Trend
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={user.records}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)' }} />
                  <Line 
                    type="monotone" 
                    dataKey="eGFR" 
                    stroke="#0d9488" 
                    strokeWidth={6} 
                    dot={{ r: 6, fill: '#0d9488', strokeWidth: 3, stroke: '#fff' }} 
                    activeDot={{ r: 10, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Detailed Medication Schedule */}
          <div className="bg-slate-900 text-white p-8 md:p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <span className="text-9xl font-black italic"></span>
            </div>
            <h3 className="text-2xl font-black mb-10 flex items-center uppercase tracking-tight relative z-10">
              <span className="w-10 h-10 bg-teal-500 rounded-2xl flex items-center justify-center mr-4 text-slate-900 text-xl">💊</span>
              Daily Medication Plan
            </h3>
            <div className="space-y-6 relative z-10">
              {user.medications.length === 0 ? (
                <div className="text-center py-16 bg-white/5 rounded-[2rem] border-2 border-dashed border-white/5">
                  <p className="text-slate-500 font-black uppercase tracking-widest text-xs">No active treatments logged</p>
                </div>
              ) : (
                user.medications.map(med => (
                  <div key={med.id} className="p-6 rounded-[2rem] bg-white/5 border border-white/10 hover:bg-white/10 transition-all group">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                      <div className="flex items-center space-x-5">
                        <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-xl group-hover:bg-teal-500 group-hover:text-slate-900 transition-colors">📦</div>
                        <div>
                          <h4 className="text-xl font-black text-white">{med.medicineName}</h4>
                          <p className="text-[10px] font-black text-teal-400 uppercase tracking-[0.2em]">{med.dosage} • Prescribed on {med.startDate}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                         <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Doses completed today</p>
                         <div className="flex space-x-1">
                           {med.scheduledTimings.map((_, i) => (
                             <div key={i} className={`h-1.5 w-6 rounded-full ${i < (med.takenSlots?.[today]?.length || 0) ? 'bg-teal-500' : 'bg-white/10'}`}></div>
                           ))}
                         </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {med.scheduledTimings.map(slot => {
                        const isTaken = med.takenSlots?.[today]?.includes(slot);
                        return (
                          <div key={slot} className="relative group/slot">
                            <button 
                              onClick={() => !isTaken && onTakeMed(med.id, slot)}
                              disabled={isTaken}
                              className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl border transition-all ${
                                isTaken 
                                ? 'bg-teal-500/10 border-teal-500/30 text-teal-500 cursor-default opacity-80' 
                                : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:border-teal-500/50 hover:text-white'
                              }`}
                            >
                              <div className="flex flex-col items-start">
                                <span className="text-[8px] font-black uppercase tracking-widest mb-1 opacity-60">Slot</span>
                                <span className="text-xs font-black uppercase">{slot}</span>
                              </div>
                              {isTaken ? (
                                <div className="w-6 h-6 bg-teal-500 text-slate-900 rounded-full flex items-center justify-center text-xs font-bold animate-in zoom-in-50">✓</div>
                              ) : (
                                <div className="w-6 h-6 border-2 border-slate-700 rounded-full flex items-center justify-center text-[10px] font-black text-slate-600 group-hover/slot:border-teal-500 group-hover/slot:text-teal-500 transition-colors">+</div>
                              )}
                            </button>
                            {isTaken && (
                              <div className="absolute -top-2 -right-1 bg-teal-500 text-slate-900 text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-tighter">Taken</div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Symptoms Section */}
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
            <h3 className="text-lg font-black text-slate-800 mb-8 uppercase tracking-tight flex items-center">
              <span className="w-8 h-8 bg-rose-50 rounded-lg flex items-center justify-center mr-3 text-sm">📋</span>
              Symptom Log
            </h3>
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {user.symptoms.length === 0 ? (
                <div className="text-center py-20 flex flex-col items-center">
                   <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-3xl mb-4 grayscale opacity-30">✍️</div>
                   <p className="text-slate-300 text-sm font-bold uppercase tracking-widest">No entries found</p>
                </div>
              ) : (
                user.symptoms.slice().reverse().map(s => (
                  <div key={s.id} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 hover:border-teal-200 transition-colors">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.date}</span>
                      <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                        s.severity === 'Severe' ? 'bg-rose-100 text-rose-600' : 
                        s.severity === 'Moderate' ? 'bg-orange-100 text-orange-600' : 
                        'bg-slate-200 text-slate-600'
                      }`}>
                        {s.severity}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed font-semibold">{s.description}</p>
                  </div>
                ))
              )}
            </div>
            <button 
              onClick={() => addSymptom({ 
                id: Date.now().toString(), 
                date: today, 
                description: 'Quick health check: Feeling stable.', 
                severity: 'Mild', fatigue: false, swelling: false, nausea: false, appetiteLoss: false 
              })} 
              className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all mt-6 shadow-xl shadow-slate-200"
            >
              Log Daily Well-being
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
