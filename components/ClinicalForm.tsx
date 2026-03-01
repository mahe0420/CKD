
import React, { useState, useEffect } from 'react';
import { UserProfile, ClinicalRecord, Medication } from '../types';
import { calculateEGFR, getCKDStage } from '../utils/calculations';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface ClinicalFormProps {
  user: UserProfile;
  onSave: (record: ClinicalRecord) => void;
  onAddMedications: (meds: Medication[]) => void;
}

const ClinicalForm: React.FC<ClinicalFormProps> = ({ user, onSave, onAddMedications }) => {
  const [activeTab, setActiveTab] = useState<'history' | 'add'>('history');
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    creatinine: '',
    urea: '',
    systolicBP: '',
    diastolicBP: '',
    glucose: '',
    rbcCount: '',
    albumin: '',
    uricAcid: ''
  });

  const [calculatedEGFR, setCalculatedEGFR] = useState<number | null>(null);
  const [stageInfo, setStageInfo] = useState<any>(null);

  useEffect(() => {
    if (formData.creatinine) {
      const egfr = calculateEGFR(parseFloat(formData.creatinine), user.age, user.gender);
      setCalculatedEGFR(egfr);
      setStageInfo(getCKDStage(egfr));
    } else {
      setCalculatedEGFR(null);
      setStageInfo(null);
    }
  }, [formData.creatinine, user.age, user.gender]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!calculatedEGFR || !stageInfo) return;

    const record: ClinicalRecord = {
      id: Math.random().toString(36).substr(2, 9),
      date: formData.date,
      creatinine: parseFloat(formData.creatinine),
      urea: parseFloat(formData.urea) || 0,
      systolicBP: parseInt(formData.systolicBP) || 0,
      diastolicBP: parseInt(formData.diastolicBP) || 0,
      glucose: parseFloat(formData.glucose) || 0,
      rbcCount: parseFloat(formData.rbcCount) || 0,
      albumin: parseFloat(formData.albumin) || 0,
      uricAcid: parseFloat(formData.uricAcid) || 0,
      eGFR: calculatedEGFR,
      stage: stageInfo.stage
    };

    onSave(record);
    setFormData({
      date: new Date().toISOString().split('T')[0],
      creatinine: '',
      urea: '',
      systolicBP: '',
      diastolicBP: '',
      glucose: '',
      rbcCount: '',
      albumin: '',
      uricAcid: ''
    });
    setActiveTab('history');
    alert('Health record synchronized successfully.');
  };

  const latestRecord = user.records[user.records.length - 1];
  const currentStage = latestRecord ? getCKDStage(latestRecord.eGFR) : null;
  const previousRecord = user.records.length > 1 ? user.records[user.records.length - 2] : null;

  const STAGES = [
    { id: 1, label: 'G1', min: 90, color: 'bg-emerald-500' },
    { id: 2, label: 'G2', min: 60, color: 'bg-lime-500' },
    { id: 3, label: 'G3a', min: 45, color: 'bg-yellow-500' },
    { id: 4, label: 'G3b', min: 30, color: 'bg-orange-500' },
    { id: 5, label: 'G4', min: 15, color: 'bg-rose-500' },
    { id: 6, label: 'G5', min: 0, color: 'bg-red-700' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      {/* Header Section */}
      <div className="bg-slate-900 text-white p-10 md:p-12 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="max-w-xl">
            <span className="text-teal-400 font-black text-[10px] uppercase tracking-[0.3em] mb-4 block">Clinical Intelligence</span>
            <h2 className="text-4xl md:text-5xl font-black leading-tight mb-4">Health <span className="text-teal-400">Records</span> & Staging.</h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Analyze your renal biomarkers with high precision. Monitor trends in eGFR, Creatinine, and Blood Pressure to manage your CKD journey effectively.
            </p>
          </div>
          
          <div className="flex bg-white/5 p-1.5 rounded-2xl backdrop-blur-md border border-white/10 shrink-0">
            <button 
              onClick={() => setActiveTab('history')}
              className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'history' ? 'bg-teal-500 text-slate-900 shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              History & Analysis
            </button>
            <button 
              onClick={() => setActiveTab('add')}
              className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'add' ? 'bg-teal-500 text-slate-900 shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              Log New Result
            </button>
          </div>
        </div>
        <div className="absolute right-[-5%] bottom-[-10%] w-80 h-80 bg-teal-500/10 rounded-full blur-[100px]"></div>
      </div>

      {activeTab === 'history' ? (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Analysis Summary Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* CKD Staging Progress Track */}
            <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-8 flex items-center">
                  <span className="w-2 h-2 bg-teal-500 rounded-full mr-2"></span>
                  CKD Staging Spectrum
                </h3>
                
                <div className="relative pt-12 pb-8">
                  <div className="h-4 w-full bg-slate-100 rounded-full flex overflow-hidden">
                    {STAGES.map(s => (
                      <div key={s.id} className={`h-full flex-1 ${s.color} opacity-20 border-r border-white/20 last:border-0`}></div>
                    ))}
                  </div>
                  
                  {latestRecord && (
                    <div 
                      className="absolute top-0 transition-all duration-1000 ease-out" 
                      style={{ left: `${Math.max(0, Math.min(100, (latestRecord.eGFR / 120) * 100))}%` }}
                    >
                      <div className="flex flex-col items-center -translate-x-1/2">
                        <div className="bg-slate-900 text-white text-[10px] font-black px-3 py-1.5 rounded-lg mb-2 shadow-xl whitespace-nowrap">
                          {latestRecord.eGFR} eGFR
                        </div>
                        <div className="w-4 h-4 bg-white border-4 border-slate-900 rounded-full shadow-lg ring-4 ring-teal-500/20"></div>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between mt-4">
                    {STAGES.map(s => (
                      <div key={s.id} className="text-center">
                        <p className="text-[9px] font-black text-slate-400 uppercase">{s.label}</p>
                        <p className="text-[8px] font-bold text-slate-300">{s.min}+</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-50 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Current Diagnosis</p>
                  <h4 className={`text-2xl font-black ${currentStage?.color || 'text-slate-900'}`}>{currentStage?.stage || 'Pending Analysis'}</h4>
                </div>
                <div className="text-right max-w-xs">
                  <p className="text-xs text-slate-500 font-medium leading-relaxed italic">
                    "{currentStage?.description || 'Please log your first record to begin tracking.'}"
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Biomarker Status */}
            <div className="bg-teal-600 text-white p-8 rounded-[2.5rem] shadow-xl shadow-teal-900/10 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-black text-teal-200 uppercase tracking-widest mb-6">Latest Biomarkers</h3>
                <div className="space-y-6">
                  <div className="flex justify-between items-end border-b border-white/10 pb-4">
                    <div>
                      <p className="text-[9px] font-black text-teal-200/60 uppercase">Creatinine</p>
                      <p className="text-2xl font-black">{latestRecord?.creatinine || '--'} <span className="text-xs opacity-50 font-medium">mg/dL</span></p>
                    </div>
                    {previousRecord && (
                      <div className={`text-[10px] font-black px-2 py-1 rounded-lg ${latestRecord.creatinine <= previousRecord.creatinine ? 'bg-white/10 text-teal-200' : 'bg-rose-500/20 text-rose-200'}`}>
                        {latestRecord.creatinine <= previousRecord.creatinine ? '↓ Stable' : '↑ Rising'}
                      </div>
                    )}
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[9px] font-black text-teal-200/60 uppercase">Blood Pressure</p>
                      <p className="text-2xl font-black">{latestRecord?.systolicBP || '--'}/{latestRecord?.diastolicBP || '--'}</p>
                    </div>
                    <div className="text-[10px] font-black px-2 py-1 rounded-lg bg-white/10 text-teal-100">
                      Target: &lt;130/80
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-[9px] font-bold text-teal-100/50 uppercase tracking-widest mt-8">Last Updated: {latestRecord?.date || 'Never'}</p>
            </div>
          </div>

          {/* Graphical Trends */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight mb-8 flex items-center">
                <span className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center mr-3 text-xs">📈</span>
                eGFR Trend (Filtration Rate)
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={user.records}>
                    <defs>
                      <linearGradient id="colorEgfr" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0d9488" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#0d9488" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} hide={user.records.length < 2} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} domain={[0, 120]} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)', fontSize: '10px' }} 
                      labelStyle={{ fontWeight: 'black', marginBottom: '4px' }}
                    />
                    <Area type="monotone" dataKey="eGFR" stroke="#0d9488" strokeWidth={4} fillOpacity={1} fill="url(#colorEgfr)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight mb-8 flex items-center">
                <span className="w-8 h-8 bg-rose-50 rounded-lg flex items-center justify-center mr-3 text-xs">🩸</span>
                Creatinine & BP Index
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={user.records}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} hide={user.records.length < 2} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)', fontSize: '10px' }} />
                    <Line type="monotone" dataKey="creatinine" stroke="#f43f5e" strokeWidth={3} dot={{ r: 4 }} name="Creatinine" />
                    <Line type="monotone" dataKey="systolicBP" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} name="Systolic BP" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Historical Logs Timeline */}
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
              <div>
                <h3 className="text-lg font-black text-slate-900">Patient Longitudinal History</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Audit-ready clinical logs</p>
              </div>
              <div className="text-right">
                <span className="bg-slate-900 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">
                  {user.records.length} Total Entries
                </span>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-400 text-[9px] font-black uppercase tracking-[0.2em]">
                  <tr>
                    <th className="px-8 py-5">Analysis Date</th>
                    <th className="px-8 py-5">eGFR Result</th>
                    <th className="px-8 py-5">CKD Stage</th>
                    <th className="px-8 py-5">Biomarkers (Creat/Urea)</th>
                    <th className="px-8 py-5">Vital (BP)</th>
                    <th className="px-8 py-5 text-right">Stability</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {user.records.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-8 py-20 text-center">
                        <div className="flex flex-col items-center opacity-30">
                          <span className="text-5xl mb-4">📄</span>
                          <p className="font-black uppercase tracking-widest text-[10px]">No historical data found</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    user.records.slice().reverse().map((r, i) => {
                      const stageObj = getCKDStage(r.eGFR);
                      return (
                        <tr key={r.id} className="hover:bg-slate-50/50 transition-colors group">
                          <td className="px-8 py-5">
                            <p className="text-sm font-black text-slate-900">{new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                            <p className="text-[10px] text-slate-400 font-bold">Ref: {r.id}</p>
                          </td>
                          <td className="px-8 py-5">
                            <span className="text-lg font-black text-slate-800">{r.eGFR}</span>
                            <span className="text-[9px] text-slate-400 font-bold ml-1 uppercase">mL/min</span>
                          </td>
                          <td className="px-8 py-5">
                            <span className={`text-[10px] font-black px-3 py-1.5 rounded-xl uppercase tracking-widest ${stageObj.color.replace('text-', 'bg-').replace('600', '100').replace('700', '100')} ${stageObj.color}`}>
                              {stageObj.stage}
                            </span>
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex space-x-4">
                              <div>
                                <p className="text-[8px] font-black text-slate-400 uppercase">Creat</p>
                                <p className="text-xs font-bold text-slate-700">{r.creatinine}</p>
                              </div>
                              <div>
                                <p className="text-[8px] font-black text-slate-400 uppercase">Urea</p>
                                <p className="text-xs font-bold text-slate-700">{r.urea}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <p className="text-sm font-black text-slate-700">{r.systolicBP}/{r.diastolicBP}</p>
                            <p className="text-[9px] text-slate-400 font-bold uppercase">mmHg</p>
                          </td>
                          <td className="px-8 py-5 text-right">
                            <div className="w-2 h-2 rounded-full bg-emerald-500 inline-block shadow-sm shadow-emerald-500/50"></div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in zoom-in-95 duration-500">
          <div className="lg:col-span-2">
            <div className="bg-white p-8 md:p-10 rounded-[2.5rem] border border-slate-200 shadow-sm">
              <h3 className="text-xl font-black text-slate-900 mb-8 flex items-center">
                <span className="w-10 h-10 bg-teal-50 rounded-2xl flex items-center justify-center mr-4 text-teal-600 text-lg">🧪</span>
                Lab Data Entry
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Report Generation Date</label>
                    <input
                      type="date"
                      name="date"
                      required
                      value={formData.date}
                      onChange={handleInputChange}
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-teal-500 outline-none text-sm font-black"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Serum Creatinine (mg/dL)</label>
                    <input
                      type="number"
                      step="0.01"
                      name="creatinine"
                      required
                      placeholder="e.g. 1.2"
                      value={formData.creatinine}
                      onChange={handleInputChange}
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-teal-500 outline-none text-sm font-black"
                    />
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-10">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8">Additional Metabolic Parameters</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                      { label: 'Blood Urea', name: 'urea', placeholder: 'BUN' },
                      { label: 'Systolic BP', name: 'systolicBP', placeholder: '120' },
                      { label: 'Diastolic BP', name: 'diastolicBP', placeholder: '80' },
                      { label: 'Fast. Glucose', name: 'glucose', placeholder: 'mg/dL' },
                      { label: 'Albumin', name: 'albumin', placeholder: 'g/dL' },
                      { label: 'Uric Acid', name: 'uricAcid', placeholder: 'mg/dL' },
                    ].map(field => (
                      <div key={field.name} className="space-y-2">
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">{field.label}</label>
                        <input 
                          type="number" 
                          name={field.name} 
                          placeholder={field.placeholder}
                          value={(formData as any)[field.name]} 
                          onChange={handleInputChange} 
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold" 
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!formData.creatinine}
                  className="w-full py-5 bg-teal-600 text-white rounded-[1.5rem] text-xs font-black uppercase tracking-widest shadow-2xl shadow-teal-600/20 hover:bg-teal-700 hover:-translate-y-1 transition-all active:scale-95 disabled:opacity-30 disabled:translate-y-0"
                >
                  Verify & Commit Record
                </button>
              </form>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm text-center relative overflow-hidden group">
              <div className="relative z-10">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-8">Live Calculation Result</h3>
                {calculatedEGFR ? (
                  <div className="animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="relative inline-block mb-4">
                      <p className="text-7xl font-black text-slate-900">{calculatedEGFR}</p>
                      <div className="absolute -right-8 -top-2 w-6 h-6 bg-teal-500 rounded-full border-4 border-white animate-ping"></div>
                    </div>
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8">eGFR Score</p>
                    <div className={`text-xl font-black px-8 py-3.5 rounded-[1.2rem] inline-block shadow-lg ${stageInfo?.color.replace('text-', 'bg-').replace('600', '100').replace('700', '100')} ${stageInfo?.color}`}>
                      {stageInfo?.stage}
                    </div>
                    <p className="mt-8 text-sm text-slate-500 font-medium leading-relaxed italic px-4">
                      "{stageInfo?.description}"
                    </p>
                  </div>
                ) : (
                  <div className="py-20 flex flex-col items-center">
                    <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center text-4xl text-slate-200 mb-6 animate-pulse">🧪</div>
                    <p className="text-slate-400 text-xs font-black uppercase tracking-widest leading-loose">
                      Awaiting Lab Data Input<br/>
                      <span className="text-[10px] opacity-60">(Serum Creatinine Required)</span>
                    </p>
                  </div>
                )}
              </div>
              <div className="absolute top-[-20%] left-[-20%] w-64 h-64 bg-teal-50 rounded-full opacity-50 group-hover:scale-110 transition-transform duration-1000"></div>
            </div>
            
            <div className="bg-blue-600 text-white p-8 rounded-[2.5rem] shadow-xl shadow-blue-900/10">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mb-6 text-xl">💡</div>
              <h4 className="font-black text-sm uppercase tracking-widest mb-4">Staging Note</h4>
              <p className="text-blue-50 text-xs leading-relaxed font-medium opacity-90">
                Chronic Kidney Disease staging is based on the MDRD formula. Values above 90 generally indicate normal function, while values below 15 represent the need for dialysis or transplant consultation.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClinicalForm;
