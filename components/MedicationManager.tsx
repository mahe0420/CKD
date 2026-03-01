
import React, { useState } from 'react';
import { UserProfile, Medication, TimingSlot } from '../types';

interface MedicationManagerProps {
  user: UserProfile;
  onAddMedications: (meds: Medication[]) => void;
  onTakeMed: (id: string, slot: TimingSlot) => void;
}

const MedicationManager: React.FC<MedicationManagerProps> = ({ user, onAddMedications, onTakeMed }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMeds, setNewMeds] = useState<Array<Partial<Medication>>>([
    { id: '1', medicineName: '', dosage: '', frequencyPerDay: 1, durationDays: 7, startDate: new Date().toISOString().split('T')[0], scheduledTimings: [] }
  ]);

  const toggleTiming = (index: number, slot: TimingSlot) => {
    const updated = [...newMeds];
    const currentTimings = updated[index].scheduledTimings || [];
    if (currentTimings.includes(slot)) {
      updated[index].scheduledTimings = currentTimings.filter(s => s !== slot);
    } else {
      updated[index].scheduledTimings = [...currentTimings, slot];
    }
    updated[index].frequencyPerDay = updated[index].scheduledTimings.length;
    
    // Automatically add next row if this is the last row and it's being filled
    if (index === newMeds.length - 1 && newMeds.length < 10 && updated[index].medicineName) {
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
    
    setNewMeds(updated);
  };

  const updateField = (index: number, field: keyof Medication, value: any) => {
    const updated = [...newMeds];
    updated[index] = { ...updated[index], [field]: value };
    
    // Auto-expand logic: if user types in the last row, add a new empty row if limit not reached
    if (index === newMeds.length - 1 && newMeds.length < 10 && field === 'medicineName' && value) {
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
    
    setNewMeds(updated);
  };

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const medsToAdd: Medication[] = [];
    newMeds.forEach(m => {
      if (m.medicineName && m.dosage && m.scheduledTimings && m.scheduledTimings.length > 0) {
        medsToAdd.push({
          id: Math.random().toString(36).substr(2, 9),
          medicineName: m.medicineName as string,
          dosage: m.dosage as string,
          frequencyPerDay: m.scheduledTimings.length,
          durationDays: m.durationDays || 7,
          startDate: m.startDate || new Date().toISOString().split('T')[0],
          scheduledTimings: m.scheduledTimings as TimingSlot[],
          takenSlots: {}
        });
      }
    });

    if (medsToAdd.length > 0) {
      onAddMedications(medsToAdd);
      setNewMeds([{ id: '1', medicineName: '', dosage: '', frequencyPerDay: 1, durationDays: 7, startDate: new Date().toISOString().split('T')[0], scheduledTimings: [] }]);
      setShowAddForm(false);
      alert(`${medsToAdd.length} medication(s) added to your plan.`);
    } else {
      alert('Please fill in at least one medication with a name, dosage, and at least one timing slot.');
    }
  };

  const today = new Date().toISOString().split('T')[0];
  const TIMING_SLOTS: TimingSlot[] = ['Morning', 'Afternoon', 'Evening', 'Night'];

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      <div className="bg-slate-900 text-white p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
        <div className="relative z-10">
          <span className="text-teal-400 font-black text-[10px] uppercase tracking-[0.3em] mb-4 block">Pharmacy Hub</span>
          <h2 className="text-4xl font-black leading-tight mb-4">Your <span className="text-teal-400">Treatment Plan</span>.</h2>
          <p className="text-slate-400 text-sm max-w-xl">
            Track up to 10 tablets with precision timing. Log each specific dose to ensure your renal health markers stay within safe ranges.
          </p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="mt-8 px-6 py-3 bg-teal-500 text-slate-900 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-teal-400 transition-all shadow-xl shadow-teal-500/20"
        >
          {showAddForm ? 'Cancel Entry' : '+ Create Prescription List'}
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl animate-in zoom-in-95">
          <h3 className="text-xl font-black text-slate-900 mb-6 flex items-center">
            <span className="mr-3 text-2xl">📋</span> Digital Prescription Builder (Up to 10 Tablets)
          </h3>
          <form onSubmit={handleBulkSubmit} className="space-y-4">
            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <tr>
                    <th className="px-4 py-3 min-w-[150px]">Medicine Name</th>
                    <th className="px-4 py-3 min-w-[100px]">Dosage</th>
                    <th className="px-4 py-3 min-w-[80px]">Days</th>
                    <th className="px-4 py-3 min-w-[120px]">Starts On</th>
                    <th className="px-4 py-3">Scheduled Timing Slots</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {newMeds.map((med, idx) => (
                    <tr key={med.id}>
                      <td className="px-2 py-3">
                        <input 
                          type="text" 
                          placeholder="Medicine name..." 
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold" 
                          value={med.medicineName}
                          onChange={(e) => updateField(idx, 'medicineName', e.target.value)}
                        />
                      </td>
                      <td className="px-2 py-3">
                        <input 
                          type="text" 
                          placeholder="e.g. 10mg" 
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs" 
                          value={med.dosage}
                          onChange={(e) => updateField(idx, 'dosage', e.target.value)}
                        />
                      </td>
                      <td className="px-2 py-3">
                        <input 
                          type="number" 
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs" 
                          value={med.durationDays}
                          onChange={(e) => updateField(idx, 'durationDays', parseInt(e.target.value))}
                        />
                      </td>
                      <td className="px-2 py-3">
                        <input 
                          type="date" 
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs" 
                          value={med.startDate}
                          onChange={(e) => updateField(idx, 'startDate', e.target.value)}
                        />
                      </td>
                      <td className="px-2 py-3">
                        <div className="flex flex-wrap gap-1">
                          {TIMING_SLOTS.map(slot => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => toggleTiming(idx, slot)}
                              className={`px-2 py-1.5 text-[9px] font-black uppercase rounded-lg border transition-all ${
                                med.scheduledTimings?.includes(slot) 
                                ? 'bg-teal-600 border-teal-600 text-white shadow-sm' 
                                : 'bg-white border-slate-200 text-slate-400 hover:border-teal-300'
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
            <div className="flex justify-between items-center pt-4">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Row {newMeds.length} of 10 available
              </p>
              <button 
                type="submit" 
                className="px-10 py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-xl"
              >
                Apply To Schedule
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h3 className="text-xl font-black text-slate-900">Current Medical Regimen</h3>
            <p className="text-sm text-slate-500">Scheduled dosages and adherence tracking</p>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Total Active</span>
            <span className="bg-teal-100 text-teal-700 px-3 py-1 rounded-full text-xs font-black">{user.medications.length} Tablets</span>
          </div>
        </div>
        
        <div className="p-8 space-y-4">
          {user.medications.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center">
              <span className="text-5xl mb-4 grayscale opacity-30">💊</span>
              <p className="text-slate-400 font-bold italic">No active medications. Use the builder above to start tracking.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {user.medications.map(med => {
                const todayTakenSlots = med.takenSlots?.[today] || [];
                return (
                  <div key={med.id} className="p-6 rounded-[2rem] border border-slate-200 bg-white hover:shadow-lg transition-all">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center space-x-4">
                        <div className="w-14 h-14 bg-teal-50 rounded-2xl flex items-center justify-center text-2xl text-teal-600">💊</div>
                        <div>
                          <h4 className="font-black text-slate-900 text-lg">{med.medicineName}</h4>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{med.dosage} • {med.durationDays} Day Course</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Daily Schedule & Completion</p>
                      <div className="grid grid-cols-2 gap-2">
                        {med.scheduledTimings.map(slot => {
                          const isTaken = todayTakenSlots.includes(slot);
                          return (
                            <button 
                              key={slot}
                              onClick={() => !isTaken && onTakeMed(med.id, slot)}
                              disabled={isTaken}
                              className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${
                                isTaken 
                                ? 'bg-slate-50 border-slate-100 text-slate-400 line-through' 
                                : 'bg-white border-slate-200 text-slate-700 hover:border-teal-500 hover:bg-teal-50/30'
                              }`}
                            >
                              <span className="text-xs font-black uppercase">{slot}</span>
                              {isTaken ? <span className="text-teal-500 font-bold text-xs">✓</span> : <span className="text-[10px] font-bold text-slate-300">Log</span>}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-50 flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-400">
                      <span>Started: {med.startDate}</span>
                      <span className="text-teal-600">{todayTakenSlots.length} / {med.scheduledTimings.length} Done Today</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MedicationManager;
