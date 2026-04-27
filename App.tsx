import React, { useState, useEffect } from 'react';
import { UserProfile, UserRole, ClinicalRecord, Symptom, Medication, Appointment, FluidLog, TimingSlot } from './types';
import Dashboard from './components/Dashboard';
import ClinicalForm from './components/ClinicalForm';
import AppointmentBooking from './components/AppointmentBooking';
import EducationModule from './components/EducationModule';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import LandingPage from './components/LandingPage';
import DoctorPatientList from './components/DoctorPatientList';
import ProfileSettings from './components/ProfileSettings';
import MedicationManager from './components/MedicationManager';
import { fetchGlobalUsers, syncUserToCloud, loginUser, registerUser, fetchAppointments, createAppointment, updateAppointment } from './services/syncService';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isCloudSyncing, setIsCloudSyncing] = useState(false);

  // Initialize data from local storage, then sync with cloud
  useEffect(() => {
    const initData = async () => {
      // 1. Load from local for speed
      const storedUsers = localStorage.getItem('renalcare_all_users');
      const localUsers = storedUsers ? JSON.parse(storedUsers) : [];
      setAllUsers(localUsers);
      
      const storedAppointments = localStorage.getItem('renalcare_appointments');
      if (storedAppointments) setAppointments(JSON.parse(storedAppointments));

      const sessionUser = localStorage.getItem('renalcare_current_user');
      if (sessionUser) setCurrentUser(JSON.parse(sessionUser));

      // 2. Refresh from cloud in background if logged in
      const token = localStorage.getItem('renalcare_jwt_token');
      if (!token) {
        setIsCloudSyncing(false);
        return;
      }

      setIsCloudSyncing(true);
      try {
        const [cloudUsers, cloudAppointments] = await Promise.all([
          fetchGlobalUsers(),
          fetchAppointments()
        ]);

        if (cloudUsers && cloudUsers.length > 0) {
          setAllUsers(cloudUsers);
          localStorage.setItem('renalcare_all_users', JSON.stringify(cloudUsers));
          
          if (sessionUser) {
            const parsedSession = JSON.parse(sessionUser);
            const freshUser = cloudUsers.find(u => u.id === parsedSession.id);
            if (freshUser) {
              setCurrentUser(freshUser);
              localStorage.setItem('renalcare_current_user', JSON.stringify(freshUser));
            }
          }
        }

        if (cloudAppointments) {
          setAppointments(cloudAppointments);
          localStorage.setItem('renalcare_appointments', JSON.stringify(cloudAppointments));
        }
      } catch (err) {
        console.warn("Background cloud sync failed. Using local data.");
      } finally {
        setIsCloudSyncing(false);
      }
    };

    initData();
  }, []);

  const handleLogin = async (email: string, password: string): Promise<{ success: boolean; message: string }> => {
    setIsCloudSyncing(true);
    try {
      const response = await loginUser(email, password);
      
      if (response) {
        const { user, token } = response;
        setCurrentUser(user);
        localStorage.setItem('renalcare_current_user', JSON.stringify(user));
        localStorage.setItem('renalcare_jwt_token', token);
        
        // Refresh all users for doctor view
        const latestUsers = await fetchGlobalUsers();
        setAllUsers(latestUsers);
        localStorage.setItem('renalcare_all_users', JSON.stringify(latestUsers));

        return { success: true, message: 'Login successful' };
      }
    } catch (e) {
      console.error("Login failed", e);
    } finally {
      setIsCloudSyncing(false);
    }
    
    return { success: false, message: 'Invalid credentials or connection error.' };
  };

  const handleRegister = async (userData: Partial<UserProfile>): Promise<{ success: boolean; message: string }> => {
    setIsCloudSyncing(true);
    try {
      const newUser: UserProfile = {
        id: Math.random().toString(36).substr(2, 9),
        name: userData.name || '',
        email: userData.email || '',
        password: userData.password || '',
        role: userData.role || UserRole.PATIENT,
        age: userData.age || 0,
        gender: userData.gender || 'Male',
        contactNumber: userData.contactNumber || '',
        weightKg: 70,
        records: [],
        symptoms: [],
        medications: [],
        fluidLogs: []
      };

      const response = await registerUser(newUser);
      
      if (response) {
        const { user, token } = response;
        setCurrentUser(user);
        localStorage.setItem('renalcare_current_user', JSON.stringify(user));
        localStorage.setItem('renalcare_jwt_token', token);
        
        const latestUsers = await fetchGlobalUsers();
        setAllUsers(latestUsers);
        localStorage.setItem('renalcare_all_users', JSON.stringify(latestUsers));

        return { success: true, message: 'Account created successfully.' };
      } else {
        return { success: false, message: 'Registration failed. Email might already be in use.' };
      }
    } catch (err) {
      return { success: false, message: 'Network error. Could not connect to the server.' };
    } finally {
      setIsCloudSyncing(false);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('renalcare_current_user');
    localStorage.removeItem('renalcare_jwt_token');
    setCurrentPage('dashboard');
  };

  const updatePatientData = async (patientId: string, updatedFields: Partial<UserProfile>) => {
    const updatedAll = allUsers.map(u => {
      if (u.id === patientId) {
        const updatedUser = { ...u, ...updatedFields };
        if (currentUser?.id === patientId) {
          setCurrentUser(updatedUser);
          localStorage.setItem('renalcare_current_user', JSON.stringify(updatedUser));
        }
        return updatedUser;
      }
      return u;
    });
    setAllUsers(updatedAll);
    localStorage.setItem('renalcare_all_users', JSON.stringify(updatedAll));

    const userToSync = updatedAll.find(u => u.id === patientId);
    if (userToSync) {
      setIsCloudSyncing(true);
      try {
        await syncUserToCloud(userToSync);
      } catch (e) {
        console.error("Delayed sync failed", e);
      } finally {
        setIsCloudSyncing(false);
      }
    }
  };

  const logFluid = (amount: number) => {
    if (!currentUser) return;
    const today = new Date().toISOString().split('T')[0];
    const newLogs = [...currentUser.fluidLogs, { date: today, amountMl: amount }];
    updatePatientData(currentUser.id, { fluidLogs: newLogs });
  };

  const takeMedicationSlot = (medId: string, slot: TimingSlot) => {
    if (!currentUser) return;
    const today = new Date().toISOString().split('T')[0];
    const updatedMeds = currentUser.medications.map(m => {
      if (m.id === medId) {
        const takenHistory = m.takenSlots || {};
        const todaySlots = takenHistory[today] || [];
        if (!todaySlots.includes(slot)) {
          return {
            ...m,
            takenSlots: { ...takenHistory, [today]: [...todaySlots, slot] }
          };
        }
      }
      return m;
    });
    updatePatientData(currentUser.id, { medications: updatedMeds });
  };

  const addMedicationsToPatient = (patientId: string, meds: Medication[]) => {
    const patient = allUsers.find(u => u.id === patientId);
    if (patient) {
      updatePatientData(patientId, { medications: [...patient.medications, ...meds] });
    }
  };

  if (!currentUser) return (
    <LandingPage 
      onLogin={handleLogin} 
      onRegister={handleRegister} 
    />
  );

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar user={currentUser} currentPage={currentPage} setCurrentPage={setCurrentPage} onLogout={handleLogout} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header user={currentUser} isSyncing={isCloudSyncing} />
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {currentUser.role === UserRole.DOCTOR && currentPage === 'dashboard' && (
            <DoctorPatientList 
              patients={allUsers.filter(u => u.role === UserRole.PATIENT)} 
              onAddMedications={addMedicationsToPatient}
            />
          )}
          {currentUser.role === UserRole.PATIENT && currentPage === 'dashboard' && (
            <Dashboard 
              user={currentUser} 
              addSymptom={(s) => updatePatientData(currentUser.id, { symptoms: [...currentUser.symptoms, s] })} 
              onAddMedications={(ms) => addMedicationsToPatient(currentUser.id, ms)} 
              onLogFluid={logFluid}
              onTakeMed={takeMedicationSlot}
            />
          )}
          {currentPage === 'medications' && currentUser.role === UserRole.PATIENT && (
            <MedicationManager 
              user={currentUser} 
              onAddMedications={(ms) => addMedicationsToPatient(currentUser.id, ms)} 
              onTakeMed={takeMedicationSlot} 
            />
          )}
          {currentPage === 'records' && (
            <ClinicalForm 
              user={currentUser} 
              onSave={(r) => updatePatientData(currentUser.id, { records: [...currentUser.records, r] })} 
              onAddMedications={(ms) => addMedicationsToPatient(currentUser.id, ms)} 
            />
          )}
          {currentPage === 'appointments' && (
            <AppointmentBooking 
              user={currentUser} 
              appointments={appointments} 
              onAdd={async (a) => {
                const success = await createAppointment(a);
                if (success) {
                  const updated = [...appointments, a];
                  setAppointments(updated);
                  localStorage.setItem('renalcare_appointments', JSON.stringify(updated));
                }
              }} 
              onUpdateStatus={async (id, status) => {
                const appt = appointments.find(a => a.id === id);
                if (appt) {
                  const updatedAppt = { ...appt, status };
                  const success = await updateAppointment(updatedAppt);
                  if (success) {
                    const updated = appointments.map(a => a.id === id ? updatedAppt : a);
                    setAppointments(updated);
                    localStorage.setItem('renalcare_appointments', JSON.stringify(updated));
                  }
                }
              }} 
            />
          )}
          {currentPage === 'education' && <EducationModule />}
          {currentPage === 'profile' && (
            <ProfileSettings 
              user={currentUser} 
              onUpdate={(p) => updatePatientData(currentUser.id, p)} 
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;