
import React, { useState } from 'react';
import { UserProfile, ClinicalRecord, Medication, TimingSlot } from '../types';
import { getCKDStage } from '../utils/calculations';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DoctorPatientListProps {
  patients: UserProfile[];
  onAddMedications: (patientId: string, meds: Medication[]) => void;
}

const DoctorPatientList: React.FC<DoctorPatientListProps> = ({ patients, onAddMedications }) => {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [showPrescriptionForm, setShowPrescriptionForm] = useState(false);
  
  const [prescriptions, setPrescriptions] = useState<Array<Partial<Medication>>>([
    { id: '1', medicineName: '', dosage: '', frequencyPerDay: 1, durationDays: 7, startDate: new Date().toISOString().split('T')[0], scheduledTimings: [] }
  ]);

  const selectedPatient = patients.find(p => p.id === selectedPatientId);

  const filteredPatients = patients.filter(p => {
    const latest = p.records[p.records.length - 1];
    const stage = latest ? getCKDStage(latest.eGFR).stage : 'N/A';
    const matchesFilter = filter === 'All' || stage.includes(filter);
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.email.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const updatePrescriptionField = (index: number, field: keyof Medication, value: any) => {
    const updated = [...prescriptions];
    updated[index] = { ...updated[index], [field]: value };
    
    // Progressive expansion
    if (index === prescriptions.length - 1 && prescriptions.length < 10 && field === 'medicineName' && value) {
      updated.push({ 
        id: Date.now().toString(), 
        medicineName: '', 
        dosage: '', 
        frequencyPerDay: 1, 
        durationDays: 7, 
        startDate: new Date().toISOString().split('T')[0], 
        scheduledTimings: [] 
      });
    }
    setPrescriptions(updated);
  };

  const toggleTiming = (index: number, slot: TimingSlot) => {
    const updated = [...prescriptions];
    const current = updated[index].scheduledTimings || [];
    if (current.includes(slot)) {
      updated[index].scheduledTimings = current.filter(s => s !== slot);
    } else {
      updated[index].scheduledTimings = [...current, slot];
    }
    updated[index].frequencyPerDay = updated[index].scheduledTimings.length;
    
    if (index === prescriptions.length - 1 && prescriptions.length < 10 && updated[index].medicineName) {
      updated.push({ id: Date.now().toString(), medicineName: '', dosage: '', frequencyPerDay: 1, durationDays: 7, startDate: new Date().toISOString().split('T')[0], scheduledTimings: [] });
    }
    setPrescriptions(updated);
  };

  const handleBulkPrescriptionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId) return;

    const medsToAdd: Medication[] = [];
    prescriptions.forEach(p => {
      if (p.medicineName && p.dosage && p.scheduledTimings && p.scheduledTimings.length > 0) {
        medsToAdd.push({
          id: Math.random().toString(36).substr(2, 9),
          medicineName: p.medicineName,
          dosage: p.dosage,
          scheduledTimings: p.scheduledTimings as TimingSlot[],
          frequencyPerDay: p.scheduledTimings.length,
          durationDays: p.durationDays || 7,
          startDate: p.startDate,
          takenSlots: {}
        });
      }
    });

    if (medsToAdd.length > 0) {
      onAddMedications(selectedPatientId, medsToAdd);
      setPrescriptions([{ id: '1', medicineName: '', dosage: '', frequencyPerDay: 1, durationDays: 7, startDate: new Date().toISOString().split('T')[0], scheduledTimings: [] }]);
      setShowPrescriptionForm(false);
      alert(`${medsToAdd.length} medicine(s) prescribed.`);
    } else {
      alert('Please fill at least one row with a name and timing slots.');
    }
  };

  const TIMING_SLOTS: TimingSlot[] = ['Morning', 'Afternoon', 'Evening', 'Night'];

  if (selectedPatient) {
    const latestRecord = selectedPatient.records[selectedPatient.records.length - 1];
    const stageInfo = latestRecord ? getCKDStage(latestRecord.eGFR) : null;

    return (
      <div className="space-y-6 pb-10">
        <div className="flex items-center justify-between">
          <button 
            onClick={() => setSelectedPatientId(null)}
            className="flex items-center text-slate-500 hover:text-teal-600 transition-colors font-bold text-sm"
          >
            <span className="mr-2">←</span> Back to Registry
          </button>
          <button 
            onClick={() => setShowPrescriptionForm(!showPrescriptionForm)}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all"
          >
            {showPrescriptionForm ? 'Close Form' : 'Issue New Prescriptions'}
          </button>
        </div>

        {showPrescriptionForm && (
          <div className="bg-white border-2 border-blue-500/10 p-8 rounded-3xl shadow-2xl animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-slate-900 flex items-center">
                <span className="mr-3">💊</span> Clinical Prescription Builder (Up to 10)
              </h3>
              <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full">Automated Multi-slot Scheduling</p>
            </div>
            
            <form onSubmit={handleBulkPrescriptionSubmit} className="space-y-4">
              <div className="overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <tr>
                      <th className="px-4 py-3 min-w-[150px]">Medicine</th>
                      <th className="px-4 py-3 min-w-[80px]">Dose</th>
                      <th className="px-4 py-3 min-w-[70px]">Days</th>
                      <th className="px-4 py-3 min-w-[120px]">Starts</th>
                      <th className="px-4 py-3">Assigned Slots</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {prescriptions.map((p, idx) => (
                      <tr key={p.id}>
                        <td className="px-2 py-3">
                          <input 
                            type="text" 
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold" 
                            placeholder="Name..."
                            value={p.medicineName}
                            onChange={(e) => updatePrescriptionField(idx, 'medicineName', e.target.value)}
                          />
                        </td>
                        <td className="px-2 py-3">
                          <input 
                            type="text" 
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs" 
                            placeholder="Dosage"
                            value={p.dosage}
                            onChange={(e) => updatePrescriptionField(idx, 'dosage', e.target.value)}
                          />
                        </td>
                        <td className="px-2 py-3">
                          <input 
                            type="number" 
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs" 
                            value={p.durationDays}
                            onChange={(e) => updatePrescriptionField(idx, 'durationDays', parseInt(e.target.value))}
                          />
                        </td>
                        <td className="px-2 py-3">
                          <input 
                            type="date" 
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs" 
                            value={p.startDate}
                            onChange={(e) => updatePrescriptionField(idx, 'startDate', e.target.value)}
                          />
                        </td>
                        <td className="px-2 py-3">
                          <div className="flex flex-wrap gap-1">
                            {TIMING_SLOTS.map(slot => (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => toggleTiming(idx, slot)}
                                className={`px-2 py-1.5 text-[8px] font-black uppercase rounded-lg border transition-all ${
                                  p.scheduledTimings?.includes(slot) 
                                  ? 'bg-blue-600 border-blue-600 text-white shadow-sm' 
                                  : 'bg-white border-slate-200 text-slate-400'
                                }`}
                              >
                                {slot}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-end pt-4">
                <button 
                  type="submit" 
                  className="px-12 py-3 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-xl shadow-blue-600/20"
                >
                  Authorize Treatment Plan
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center text-2xl font-black">
                {selectedPatient.name.charAt(0)}
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-900">{selectedPatient.name}</h2>
                <p className="text-slate-500 text-sm">ID: {selectedPatient.id} • {selectedPatient.age} yrs • {selectedPatient.gender}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">CKD Status</p>
              <div className={`text-xl font-black px-4 py-2 rounded-xl inline-block ${stageInfo?.color.replace('text-', 'bg-').replace('600', '100').replace('700', '100') || 'bg-slate-100 text-slate-500'} ${stageInfo?.color}`}>
                {stageInfo?.stage || 'N/A'}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl">
              <h3 className="text-lg font-black text-white mb-6 flex items-center">
                <span className="mr-3">📋</span> Detailed Medication Regimen
              </h3>
              <div className="space-y-4">
                {selectedPatient.medications.length === 0 ? (
                  <p className="py-10 text-center text-slate-600 italic text-sm">No medications on record.</p>
                ) : (
                  selectedPatient.medications.map(m => (
                    <div key={m.id} className="p-4 border border-white/5 bg-white/5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <h4 className="text-teal-400 font-black">{m.medicineName}</h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{m.dosage} • {m.durationDays} Days</p>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {m.scheduledTimings.map(slot => (
                          <span key={slot} className="px-2 py-1 bg-white/10 text-[9px] font-black uppercase rounded text-white">
                            {slot}
                          </span>
                        ))}
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] font-black text-slate-500 uppercase">Starts: {m.startDate}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center justify-between">
                <span>Clinical Trend</span>
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={selectedPatient.records}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip />
                    <Line type="monotone" dataKey="eGFR" stroke="#0d9488" strokeWidth={4} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Patient Observations</h3>
            <div className="space-y-4">
              {selectedPatient.symptoms.length === 0 ? (
                <p className="text-slate-400 text-sm italic">No entries yet.</p>
              ) : (
                selectedPatient.symptoms.slice().reverse().map(s => (
                  <div key={s.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">{s.date}</p>
                    <p className="text-xs text-slate-700 font-medium">{s.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Clinical Registry</h2>
          <p className="text-slate-500 text-sm">Population renal health overview</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[300px]">
          <input
            type="text"
            placeholder="Search clinical records..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest">
            <tr>
              <th className="px-8 py-5">Patient Identity</th>
              <th className="px-8 py-5">eGFR Analysis</th>
              <th className="px-8 py-5">CKD Staging</th>
              <th className="px-8 py-5 text-right">Review</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredPatients.map(p => {
              const latest = p.records[p.records.length - 1];
              const stageInfo = latest ? getCKDStage(latest.eGFR) : null;
              return (
                <tr key={p.id} className="hover:bg-slate-50/50 transition-all">
                  <td className="px-8 py-5">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-teal-50 rounded-2xl flex items-center justify-center font-black text-teal-600 text-sm">
                        {p.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900">{p.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">{p.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-sm font-black text-slate-700">{latest?.eGFR || '--'}</span>
                  </td>
                  <td className="px-8 py-5">
                    {stageInfo && (
                      <span className={`text-[9px] font-black px-3 py-1 rounded-lg uppercase ${stageInfo.color.replace('text-', 'bg-').replace('600', '100').replace('700', '100')} ${stageInfo.color}`}>
                        {stageInfo.stage}
                      </span>
                    )}
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button 
                      onClick={() => setSelectedPatientId(p.id)}
                      className="text-teal-600 hover:text-teal-700 text-[10px] font-black uppercase tracking-widest border-2 border-teal-50 px-3 py-2 rounded-xl transition-all"
                    >
                      Analyze Files
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DoctorPatientList;
