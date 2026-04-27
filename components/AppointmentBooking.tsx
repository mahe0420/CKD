
import React, { useState } from 'react';
import { UserProfile, UserRole, Doctor, Appointment } from '../types';

const MOCK_DOCTORS: Doctor[] = [
  { id: 'd1', name: ' Dr.Sridhar Reddy', specialty: 'Nephrologist', hospital: 'Aster Ramesh Ongole  ' },
  { id: 'd2', name: 'Dr.T.Venakata Ramana ', specialty: 'Nephrologist ', hospital: 'Kims Hospital' },
  { id: 'd3', name: 'Dr.Angirekula Sreehari  ', specialty: 'Nephrologist ', hospital: 'Aneesh Kideny Center' },
    { id: 'd3', name: 'Dr.K.Vara Prasad', specialty: 'Nephrologist', hospital: 'Sangamitra Ongole' },

];

interface AppointmentBookingProps {
  user: UserProfile;
  appointments: Appointment[];
  onAdd: (appt: Appointment) => void;
  onUpdateStatus: (id: string, status: Appointment['status']) => void;
}

const AppointmentBooking: React.FC<AppointmentBookingProps> = ({ user, appointments, onAdd, onUpdateStatus }) => {
  const isDoctor = user.role === UserRole.DOCTOR;
  const [selectedDoctorId, setSelectedDoctorId] = useState(MOCK_DOCTORS[0].id);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [booked, setBooked] = useState(false);

  // Filter appointments for the view
  const displayAppointments = isDoctor 
    ? appointments.filter(a => a.status !== 'Cancelled') // Doctors see everything not cancelled
    : appointments.filter(a => a.patientId === user.id); // Patients see their own

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const doctor = MOCK_DOCTORS.find(d => d.id === selectedDoctorId);
    
    const newAppt: Appointment = {
      id: Math.random().toString(36).substr(2, 9),
      doctorId: selectedDoctorId,
      doctorName: doctor?.name || 'Unknown Doctor',
      patientId: user.id,
      patientName: user.name,
      date,
      time,
      status: 'Pending',
      notes
    };

    onAdd(newAppt);
    setBooked(true);
    setDate('');
    setTime('');
    setNotes('');
    setTimeout(() => setBooked(false), 5000);
  };

  const getStatusBadge = (status: Appointment['status']) => {
    switch (status) {
      case 'Pending': return <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-[10px] font-bold uppercase">Pending</span>;
      case 'Confirmed': return <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-[10px] font-bold uppercase">Confirmed</span>;
      case 'Completed': return <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-[10px] font-bold uppercase">Completed</span>;
      case 'Cancelled': return <span className="px-2 py-0.5 bg-rose-100 text-rose-700 rounded-full text-[10px] font-bold uppercase">Cancelled</span>;
      default: return null;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Role-Specific View: Patient Booking Form */}
      {!isDoctor && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">Schedule Consultation</h2>
          
          {booked && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl flex items-center space-x-3 animate-in fade-in">
              <span className="text-xl">✅</span>
              <p className="font-semibold">Appointment request sent successfully! The doctor will review your request.</p>
            </div>
          )}

          <form onSubmit={handleBookingSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">Select Specialist</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {MOCK_DOCTORS.map(doc => (
                    <div
                      key={doc.id}
                      onClick={() => setSelectedDoctorId(doc.id)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        selectedDoctorId === doc.id ? 'border-teal-500 bg-teal-50 shadow-md ring-2 ring-teal-500/10' : 'border-slate-100 hover:border-slate-200'
                      }`}
                    >
                      <p className="font-bold text-slate-900">{doc.name}</p>
                      <p className="text-[10px] text-slate-500 uppercase font-bold mt-1 tracking-tight">{doc.specialty}</p>
                      <p className="text-[10px] text-slate-400 mt-2">{doc.hospital}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Preferred Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Preferred Time Slot</label>
                  <select
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none text-sm"
                  >
                    <option value="">Select Time</option>
                    <option value="09:00">09:00 AM</option>
                    <option value="10:30">10:30 AM</option>
                    <option value="13:00">01:00 PM</option>
                    <option value="15:30">03:30 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Reason for visit</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="e.g. Discussing latest eGFR results or medication adjustments..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none text-sm resize-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-teal-600 text-white font-black text-sm uppercase tracking-widest rounded-xl hover:bg-teal-700 transition-all shadow-xl shadow-teal-600/10 active:scale-95"
            >
              Confirm Booking Request
            </button>
          </form>
        </div>
      )}

      {/* Appointment List (Management for Doctors, History for Patients) */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold text-slate-800">
              {isDoctor ? 'Incoming Appointment Requests' : 'Your Appointments'}
            </h3>
            <p className="text-sm text-slate-500">
              {isDoctor ? 'Review and manage your clinical schedule' : 'Track your upcoming and past consultations'}
            </p>
          </div>
          <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-lg text-xs font-bold">
            {displayAppointments.length} Total
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-bold tracking-widest">
              <tr>
                <th className="px-8 py-4">{isDoctor ? 'Patient' : 'Doctor'}</th>
                <th className="px-8 py-4">Date & Time</th>
                <th className="px-8 py-4">Status</th>
                <th className="px-8 py-4">Reason</th>
                <th className="px-8 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayAppointments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-12 text-center text-slate-400 italic">
                    No appointments found.
                  </td>
                </tr>
              ) : (
                displayAppointments.slice().reverse().map(appt => (
                  <tr key={appt.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${isDoctor ? 'bg-blue-100 text-blue-600' : 'bg-teal-100 text-teal-600'}`}>
                          {(isDoctor ? appt.patientName : appt.doctorName).charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{isDoctor ? appt.patientName : appt.doctorName}</p>
                          <p className="text-[10px] text-slate-400">ID: {isDoctor ? appt.patientId : appt.doctorId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <p className="text-sm font-medium text-slate-700">{appt.date}</p>
                      <p className="text-xs text-slate-400">{appt.time}</p>
                    </td>
                    <td className="px-8 py-5">
                      {getStatusBadge(appt.status)}
                    </td>
                    <td className="px-8 py-5">
                      <p className="text-xs text-slate-500 truncate max-w-[150px]" title={appt.notes}>
                        {appt.notes || 'No notes provided'}
                      </p>
                    </td>
                    <td className="px-8 py-5 text-right">
                      {isDoctor && appt.status === 'Pending' ? (
                        <div className="flex justify-end space-x-2">
                          <button 
                            onClick={() => onUpdateStatus(appt.id, 'Confirmed')}
                            className="px-3 py-1 bg-green-600 text-white text-[10px] font-bold rounded hover:bg-green-700 transition-colors"
                          >
                            Confirm
                          </button>
                          <button 
                            onClick={() => onUpdateStatus(appt.id, 'Cancelled')}
                            className="px-3 py-1 bg-rose-50 text-rose-600 text-[10px] font-bold rounded border border-rose-100 hover:bg-rose-100 transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-bold uppercase">Synced</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AppointmentBooking;
