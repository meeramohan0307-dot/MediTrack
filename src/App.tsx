import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { DbManager } from './lib/db';
import { AuthStore, AuthenticatedUser } from './lib/authStore';
import LoginPage from './components/LoginPage';
import { 
  UserProfile, 
  VitalRecord, 
  Medicine, 
  MedicineLog, 
  SymptomRecord, 
  DoctorVisit 
} from './types';

// Component Imports
import VitalsSection from './components/VitalsSection';
import MedicineSection from './components/MedicineSection';
import SymptomSection from './components/SymptomSection';
import AppointmentsSection from './components/AppointmentsSection';

import ReportSection from './components/ReportSection';
import PatientsSection from './components/PatientsSection';
import AnalyticsSection from './components/AnalyticsSection';

// Lucide Icons
import {
  Activity,
  Heart,
  Pill,
  Calendar,
  FileText,
  ClipboardList,
  User,
  Settings,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Bell,
  Sparkles,
  MapPin,
  ChevronRight,
  Droplet
} from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<AuthenticatedUser | null>(AuthStore.getSession());
  const navigate = useNavigate();

  const handleLogout = () => {
    AuthStore.clearSession();
    setCurrentUser(null);
    navigate('/login');
  };

  // Navigation State
  const [activeTab, setActiveTab ] = useState<'dashboard' | 'vitals' | 'medications' | 'symptoms' | 'appointments' | 'reports' | 'profile' | 'patients' | 'analytics'>('dashboard');

  // Application Data States
  const [profile, setProfile] = useState<UserProfile>(DbManager.getUserProfile());
  const [vitals, setVitals] = useState<VitalRecord[]>(DbManager.getVitals());
  const [medicines, setMedicines] = useState<Medicine[]>(DbManager.getMedicines());
  const [logs, setLogs] = useState<MedicineLog[]>(DbManager.getMedicineLogs());
  const [symptoms, setSymptoms] = useState<SymptomRecord[]>(DbManager.getSymptoms());
  const [appointments, setAppointments] = useState<DoctorVisit[]>(DbManager.getDoctorVisits());
  const [appSettings, setAppSettings] = useState(DbManager.getSettings());

  // Interactivity States
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [sosActive, setSosActive] = useState(false);
  const [sosStatus, setSosStatus] = useState('');
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  const [notifs, setNotifs] = useState(DbManager.getNotifications());

  // Edit profile form state
  const [editName, setEditName] = useState(profile.name);
  const [editAge, setEditAge] = useState(profile.age);
  const [editGender, setEditGender] = useState(profile.gender || 'Female');
  const [editBlood, setEditBlood] = useState(profile.bloodGroup);
  const [editWeight, setEditWeight] = useState(profile.weight);
  const [editHeight, setEditHeight] = useState(profile.height);
  const [editAllergies, setEditAllergies] = useState(profile.allergies.join(', '));
  const [editConditions, setEditConditions] = useState(profile.medicalConditions.join(', '));
  const [editEmergName, setEditEmergName] = useState(profile.emergencyName);
  const [editEmergPhone, setEditEmergPhone] = useState(profile.emergencyPhone);
  const [editEmergEmail, setEditEmergEmail] = useState(profile.emergencyEmail);
  const [editPhone, setEditPhone] = useState(profile.phoneNumber);
  const [editEmail, setEditEmail] = useState(profile.email);
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Load and refresh core data helper
  const refreshCoreData = () => {
    setProfile(DbManager.getUserProfile());
    setVitals(DbManager.getVitals());
    setMedicines(DbManager.getMedicines());
    setLogs(DbManager.getMedicineLogs());
    setSymptoms(DbManager.getSymptoms());
    setAppointments(DbManager.getDoctorVisits());
    setNotifs(DbManager.getNotifications());
  };

  // Auto Refresh periodically (offline synchronization loop trigger mock)
  useEffect(() => {
    refreshCoreData();
  }, []);

  // Sync state handler
  const handleSyncNow = async () => {
    setIsSyncing(true);
    setSyncMessage('Bundling offline diagnostics telemetry packages...');
    
    // Call server sync
    const res = await DbManager.syncDataWithServer();
    setIsSyncing(false);
    setSyncMessage(res.message);
    setAppSettings({
      ...appSettings,
      lastSyncTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    refreshCoreData();
    setTimeout(() => {
      setSyncMessage('');
    }, 4000);
  };

  // SOS Distress relay
  const triggerEmergencySOS = async () => {
    setSosActive(true);
    setSosStatus('Scanning standard cellular GPS networks...');
    
    const location = '37.4220° N, 122.0841° W (Silicon Valley, CA)';
    
    setTimeout(async () => {
      DbManager.triggerEmergencySOS(location);
      
      try {
        const response = await fetch('/api/emergency/sos', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            gpsLocation: location,
            profile: profile,
            timestamp: new Date().toISOString()
          })
        });
        
        if (response.ok) {
          setSosStatus('Dispatched HL7 warning broadcast! SMS & Email sent to ' + profile.emergencyName);
        } else {
          setSosStatus('Distress logged locally. Sync server offline.');
        }
      } catch (err) {
        setSosStatus('Distress logged offline. Contacts alert simulated successfully!');
      }
      
      refreshCoreData();
    }, 1500);
  };

  const saveProfileChanges = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: UserProfile = {
      ...profile,
      name: editName,
      age: parseInt(editAge as any) || profile.age,
      gender: editGender as any,
      bloodGroup: editBlood,
      weight: parseFloat(editWeight as any) || profile.weight,
      height: parseFloat(editHeight as any) || profile.height,
      allergies: editAllergies.split(',').map(s => s.trim()).filter(Boolean),
      medicalConditions: editConditions.split(',').map(s => s.trim()).filter(Boolean),
      emergencyName: editEmergName,
      emergencyPhone: editEmergPhone,
      emergencyEmail: editEmergEmail,
      phoneNumber: editPhone,
      email: editEmail
    };

    DbManager.saveUserProfile(updated);
    refreshCoreData();
    setProfileSuccess(true);
    setTimeout(() => setProfileSuccess(false), 3000);
  };

  // Helper properties
  const todayStr = new Date().toISOString().split('T')[0];
  const upcomingDoctors = appointments.filter(v => v.date >= todayStr).slice(0, 2);
  const unreadNotifCount = notifs.filter(n => !n.isRead).length;

  // Adaptive compliance index & overall dynamic client score calculation
  const totalLogsCount = logs.length;
  const takenLogsCount = logs.filter(l => l.status === 'taken').length;
  const adherencePercent = totalLogsCount > 0 ? Math.round((takenLogsCount / totalLogsCount) * 100) : 100;

  const currentBp = vitals[0] && vitals[0].bpSystolic && vitals[0].bpDiastolic ? `${vitals[0].bpSystolic}/${vitals[0].bpDiastolic}` : '120/80';
  const currentHr = vitals[0] && vitals[0].heartRate ? vitals[0].heartRate : '72';
  const currentSugar = vitals[0] && (vitals[0].bloodSugarFasting || vitals[0].bloodSugarPostMeal) 
    ? (vitals[0].bloodSugarFasting || vitals[0].bloodSugarPostMeal) : '94';

  return (
    <Routes>
      <Route 
        path="/login" 
        element={
          currentUser ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <LoginPage onLoginSuccess={(user) => {
              setCurrentUser(user);
              navigate('/dashboard', { replace: true });
            }} />
          )
        } 
      />
      <Route 
        path="/dashboard" 
        element={
          currentUser ? (
            <div class="flex h-[#768px] w-[#1024px] bg-[#F8FAFC] text-[#1E293B] font-sans overflow-hidden border border-slate-200" id="meditrack_app_container">
      {/* Sidebar navigation panel */}
      <aside class="w-64 bg-white border-r border-slate-200 flex flex-col justify-between" id="side_rail">
        <div class="flex-1 flex flex-col min-h-0">
          {/* Logo element */}
          <div class="p-6 flex items-center gap-3">
            <div class="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow shadow-blue-200">
              <span class="text-xl font-black">M</span>
            </div>
            <div>
              <span class="text-lg font-black tracking-tight text-slate-800">MediTrack</span>
              <p class="text-[9px] uppercase font-bold tracking-widest text-slate-400 leading-none">Health Companion</p>
            </div>
          </div>

          <nav class="flex-1 px-4 space-y-1 overflow-y-auto" id="side_nav_anchors">
            <button
              onClick={() => setActiveTab('dashboard')}
              class={`w-full flex items-center px-4 py-3 rounded-xl font-bold text-xs transition duration-150 ${activeTab === 'dashboard' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <span class="mr-3 text-base">📊</span> Dashboard Hub
            </button>
            <button
              onClick={() => setActiveTab('vitals')}
              class={`w-full flex items-center px-4 py-3 rounded-xl font-bold text-xs transition duration-150 ${activeTab === 'vitals' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <span class="mr-3 text-base">🩺</span> Vitals Telemetries
            </button>
            <button
              onClick={() => setActiveTab('medications')}
              class={`w-full flex items-center px-4 py-3 rounded-xl font-bold text-xs transition duration-150 ${activeTab === 'medications' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <span class="mr-3 text-base">💊</span> Medication Schedules
            </button>
            <button
              onClick={() => setActiveTab('symptoms')}
              class={`w-full flex items-center px-4 py-3 rounded-xl font-bold text-xs transition duration-150 ${activeTab === 'symptoms' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <span class="mr-3 text-base">📝</span> Discomfort Diary
            </button>
            <button
              onClick={() => setActiveTab('appointments')}
              class={`w-full flex items-center px-4 py-3 rounded-xl font-bold text-xs transition duration-150 ${activeTab === 'appointments' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <span class="mr-3 text-base">📅</span> Doctor Consults
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              class={`w-full flex items-center px-4 py-3 rounded-xl font-bold text-xs transition duration-150 ${activeTab === 'reports' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <span class="mr-3 text-base">📑</span> Hospital Reports
            </button>
            <button
               onClick={() => setActiveTab('patients')}
               class={`w-full flex items-center px-4 py-3 rounded-xl font-bold text-xs transition duration-150 ${activeTab === 'patients' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
               id="patients_sidebar_btn"
             >
               <span class="mr-3 text-base">👥</span> Patients Directory
             </button>
             <button
               onClick={() => setActiveTab('analytics')}
               class={`w-full flex items-center px-4 py-3 rounded-xl font-bold text-xs transition duration-150 ${activeTab === 'analytics' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
               id="analytics_sidebar_btn"
             >
               <span class="mr-3 text-base">📈</span> Health Analytics
             </button>
            <button
              onClick={() => setActiveTab('profile')}
              class={`w-full flex items-center px-4 py-3 rounded-xl font-bold text-xs transition duration-150 ${activeTab === 'profile' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <span class="mr-3 text-base">👤</span> Medical Profile
            </button>
            <button
              onClick={handleLogout}
              class="w-full flex items-center px-4 py-3 rounded-xl font-bold text-xs transition duration-150 text-red-600 hover:bg-red-50"
              id="logout_nav_button"
            >
              <span class="mr-3 text-base">🚪</span> Log Out
            </button>
          </nav>
        </div>

        {/* SOS emergency panic button in side rail foot */}
        <div class="p-4 border-t border-slate-100" id="side_rail_panic_pad">
          <button
            id="emergency_panic_btn"
            onClick={() => {
              if (sosActive) {
                setSosActive(false);
                setSosStatus('');
              } else {
                triggerEmergencySOS();
              }
            }}
            class={`w-full py-4 text-white rounded-2xl font-black text-xs flex flex-col items-center justify-center gap-1 shadow-lg cursor-pointer duration-200 transition ${sosActive ? 'bg-amber-600 shadow-amber-200 animate-pulse' : 'bg-red-600 shadow-red-200'}`}
          >
            <span class="text-lg">🆘</span>
            <span>{sosActive ? 'STOP DISTRESS SOS' : 'ONE-TAP SOS PANIC'}</span>
          </button>
          {sosStatus && (
            <p class="text-[9px] text-center mt-1.5 text-slate-500 font-bold leading-tight uppercase animate-pulse">
              🛡️ {sosStatus}
            </p>
          )}
        </div>
      </aside>

      {/* Main workspace section */}
      <main class="flex-1 flex flex-col overflow-hidden">
        {/* Dynamic Header bar */}
        <header class="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between z-10 shrink-0">
          <div>
            <h1 class="text-xl font-black text-slate-800" id="header_user_greeting">
              {currentUser?.role === 'doctor' ? `Viewing Patient: ${profile.name}` : `Welcome back, ${profile.name}`}
            </h1>
            <p class="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              Clinical Conditions: {profile.medicalConditions.join(', ') || 'Healthy'} • Last Sync: {appSettings.lastSyncTime || 'Pending manual backing'}
            </p>
          </div>

          <div class="flex items-center gap-4">
            {currentUser?.role === 'doctor' && (
              <div class="bg-violet-600 text-white text-[9px] px-3 py-1.5 rounded-full font-black tracking-wider shadow shadow-violet-100 flex items-center gap-1 shrink-0 animate-fade-in uppercase">
                <span class="animate-pulse">🩺 STAFF WATCH: {currentUser.name}</span>
              </div>
            )}
            {/* Sync trigger button */}
            <button
              onClick={handleSyncNow}
              disabled={isSyncing}
              title="Cloud Synchronization"
              class="relative p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:text-blue-600 hover:bg-slate-50 transition cursor-pointer flex items-center gap-1.5"
            >
              <RefreshCw size={14} class={`${isSyncing ? 'animate-spin text-blue-600' : ''}`} />
              <span class="text-[10px] uppercase font-extrabold tracking-wider hidden sm:inline">
                {isSyncing ? 'Syncing...' : 'Sync Cloud'}
              </span>
            </button>

            {/* Notification triggers */}
            <div class="relative">
              <button
                onClick={() => setShowNotificationCenter(!showNotificationCenter)}
                class="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition relative cursor-pointer"
              >
                <Bell size={14} />
                {unreadNotifCount > 0 && (
                  <span class="absolute -top-1.5 -right-1.5 bg-red-500 text-white w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-black leading-none animate-bounce">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {showNotificationCenter && (
                <div class="absolute right-0 mt-2.5 w-72 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 z-50 text-xs animate-fade-in" id="notif_panel">
                  <div class="flex justify-between items-center mb-3">
                    <span class="font-bold text-slate-900">Patient Warnings</span>
                    <button 
                      onClick={() => { DbManager.markAllNotificationsRead(); refreshCoreData(); }}
                      class="text-[10px] text-blue-600 font-bold hover:underline"
                    >
                      Clear alerts
                    </button>
                  </div>
                  
                  <div class="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                    {notifs.map(n => (
                      <div key={n.id} class={`p-2.5 rounded-xl border ${n.isRead ? 'bg-slate-50 border-slate-100 text-slate-500' : 'bg-blue-50/50 border-blue-100'}`}>
                        <div class="font-bold text-slate-800 flex items-center justify-between">
                          <span>{n.title}</span>
                          {!n.isRead && <span class="w-1.5 h-1.5 rounded-full bg-blue-600"></span>}
                        </div>
                        <p class="text-[10px] mt-0.5 leading-tight">{n.body}</p>
                      </div>
                    ))}
                    {notifs.length === 0 && (
                      <p class="text-center text-slate-400 py-4 italic">No alerts active.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Microavatar display */}
            <div 
              onClick={() => setActiveTab('profile')}
              class="flex items-center gap-3 cursor-pointer p-0.5 hover:bg-slate-50 rounded-full transition"
            >
              <div class="w-10 h-10 rounded-full bg-blue-100 border-2 border-white shadow shadow-blue-100 overflow-hidden shrink-0 flex items-center justify-center font-extrabold text-blue-700">
                {profile.name.split(' ').map(n=>n[0]).join('')}
              </div>
            </div>
          </div>
        </header>

        {syncMessage && (
          <div class="bg-blue-50 border-b border-blue-100 px-8 py-2 text-[11px] text-blue-700 font-bold animate-pulse flex justify-between items-center shrink-0">
            <span>🛡️ Cloud database synchronization: {syncMessage}</span>
            <button onClick={() => setSyncMessage('')} class="text-[10px] underline">Dismiss</button>
          </div>
        )}

        {/* Dynamic tab contents scrolling area */}
        <div class="flex-1 overflow-y-auto p-8" id="tab_contents_container">
          {activeTab === 'dashboard' && (
            <div class="space-y-6" id="dashboard_tab_view">
              {/* Telemetry quick status blocks */}
              <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* BP Summary */}
                <div class="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm hover:border-blue-100 transition duration-150">
                  <div class="flex justify-between items-start mb-4">
                    <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Blood Pressure Telemetry</p>
                    <span class="text-green-600 bg-green-50 text-[9px] font-black px-2 py-0.5 rounded border border-green-100 uppercase">NORMAL</span>
                  </div>
                  
                  <div class="flex items-baseline gap-1">
                    <span class="text-3xl font-black text-slate-800">{currentBp}</span>
                    <span class="text-slate-400 text-xs italic">mmHg</span>
                  </div>

                  <div class="mt-4 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div class="bg-green-500 h-full w-[70%]"></div>
                  </div>
                </div>

                {/* Heart Rate Summary */}
                <div class="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm hover:border-red-100 transition duration-150">
                  <div class="flex justify-between items-start mb-4">
                    <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Diagnostic Pulse</p>
                    <span class="text-red-600 bg-red-50 text-[9px] font-black px-2 py-0.5 rounded border border-red-100 uppercase animate-pulse">IDEAL</span>
                  </div>
                  
                  <div class="flex items-baseline gap-1">
                    <span class="text-3xl font-black text-slate-800">{currentHr}</span>
                    <span class="text-slate-400 text-xs italic">BPM</span>
                  </div>

                  <div class="mt-4 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div class="bg-red-500 h-full w-[45%]"></div>
                  </div>
                </div>

                {/* Glucose summary */}
                <div class="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm hover:border-amber-100 transition duration-150">
                  <div class="flex justify-between items-start mb-4">
                    <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Blood Sugar glucose</p>
                    <span class="text-amber-600 bg-amber-50 text-[9px] font-black px-2 py-0.5 rounded border border-amber-100 uppercase">FASTING</span>
                  </div>
                  
                  <div class="flex items-baseline gap-1">
                    <span class="text-3xl font-black text-slate-800">{currentSugar}</span>
                    <span class="text-slate-400 text-xs italic">mg/dL</span>
                  </div>

                  <div class="mt-4 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div class="bg-amber-500 h-full w-[65%]"></div>
                  </div>
                </div>
              </div>

              {/* Central dual grids */}
              <div class="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Active treatments & reminders */}
                <div class="col-span-1 md:col-span-7 space-y-6">
                  {/* Medicine Checklist shortcut */}
                  <div class="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm">
                    <div class="flex justify-between items-center mb-4">
                      <h3 class="font-bold text-slate-800 text-sm">Today's Treatment Schedule</h3>
                      <button onClick={() => setActiveTab('medications')} class="text-blue-600 text-xs font-bold hover:underline">
                        View Medicine manager
                      </button>
                    </div>

                    <div class="space-y-3">
                      {medicines.map(med => (
                        <div key={med.id} class="flex items-center justify-between p-3 border border-slate-50 hover:bg-slate-50/50 rounded-xl transition duration-100">
                          <div class="flex items-center gap-3">
                            <div class="w-9 h-9 bg-slate-100 rounded-lg flex items-center justify-center text-lg shadow-sm">
                              💊
                            </div>
                            <div>
                              <p class="text-xs font-bold text-slate-900">{med.name}</p>
                              <p class="text-[10px] text-slate-400">Dose: {med.dose} • {med.beforeFood ? 'Before meal' : 'After meal'}</p>
                            </div>
                          </div>

                          <div class="flex gap-1">
                            <span class="text-[9px] font-bold text-slate-400 py-1 px-2 uppercase bg-slate-100 rounded-lg">
                              Pills remaining: {med.quantity}
                            </span>
                          </div>
                        </div>
                      ))}

                      {medicines.length === 0 && (
                        <div class="text-center text-slate-400 py-6 text-xs">
                          No current recipes registered. Click target Tab to setup treatments!
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Scheduled Visits widget */}
                  <div class="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm" id="dashboard_visit_widget">
                    <h3 class="font-bold text-slate-800 text-sm mb-4">Next Planned Consultation</h3>
                    {upcomingDoctors.length > 0 ? (
                      <div class="flex gap-4 items-center p-3 border border-slate-100 rounded-2xl bg-slate-50/70">
                        <div class="bg-blue-50 text-blue-700 w-12 py-2 rounded-xl text-center shadow-sm">
                          <p class="text-[9px] font-bold tracking-wider leading-none">OCT</p>
                          <p class="text-lg font-black leading-tight">24</p>
                        </div>
                        <div>
                          <p class="text-xs font-bold text-slate-900">{upcomingDoctors[0].doctorName}</p>
                          <p class="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <MapPin size={9} /> {upcomingDoctors[0].hospital} • ⌚ {upcomingDoctors[0].time} AM
                          </p>
                          <p class="text-[10px] text-indigo-600 mt-1 italic font-semibold">✨ Focus: {upcomingDoctors[0].reason}</p>
                        </div>
                      </div>
                    ) : (
                      <div class="text-center text-slate-400 py-4 text-xs">No upcoming clinic visits booked currently.</div>
                    )}
                  </div>
                </div>

                {/* Score and vitals summaries */}
                <div class="col-span-1 md:col-span-5 space-y-6">
                  {/* overall Compliance circular Gauge */}
                  <div class="bg-gradient-to-br from-blue-600 to-blue-800 p-6 rounded-[32px] text-white shadow-xl">
                    <p class="text-[9px] font-bold opacity-75 uppercase tracking-widest">Medical Compliance Score</p>
                    
                    <div class="flex items-center gap-5 mt-4">
                      {/* circle */}
                      <div class="relative w-16 h-16 flex items-center justify-center shrink-0">
                        <svg class="absolute w-full h-full transform -rotate-90">
                          <circle cx="32" cy="32" r="28" stroke="rgba(255,255,255,0.15)" strokeWidth="6" fill="transparent" />
                          <circle 
                            cx="32" 
                            cy="32" 
                            r="28" 
                            stroke="white" 
                            strokeWidth="6" 
                            fill="transparent" 
                            strokeDasharray="176" 
                            strokeDashoffset={176 - (176 * adherencePercent) / 100}
                          />
                        </svg>
                        <span class="text-base font-black">{adherencePercent}%</span>
                      </div>

                      <div>
                        <h4 class="font-bold text-sm leading-snug">Continuous Treatment compliance</h4>
                        <p class="text-[10px] opacity-80 leading-normal mt-1">Dose compliance is optimal! Sync periodically to backing telemetry diagnostic reports secure.</p>
                      </div>
                    </div>
                  </div>

                  {/* Body Metrics Summary */}
                  <div class="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm" id="metrics_summary_box">
                    <h3 class="font-bold text-slate-800 text-sm mb-4">Patient Parameters</h3>
                    
                    <div class="grid grid-cols-2 gap-4 text-xs font-bold text-slate-700">
                      <div class="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                        <p class="text-[9px] text-slate-400 uppercase">Age Profile</p>
                        <p class="text-sm font-extrabold text-slate-800 mt-1">{profile.age} years</p>
                      </div>

                      <div class="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                        <p class="text-[9px] text-slate-400 uppercase">Blood type</p>
                        <p class="text-sm font-extrabold text-slate-800 mt-1">{profile.bloodGroup}</p>
                      </div>

                      <div class="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                        <p class="text-[9px] text-slate-400 uppercase">Current Weight</p>
                        <p class="text-sm font-extrabold text-slate-800 mt-1">{profile.weight} kg</p>
                      </div>

                      <div class="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                        <p class="text-[9px] text-slate-400 uppercase">Current Height</p>
                        <p class="text-sm font-extrabold text-slate-800 mt-1">{profile.height} cm</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'vitals' && <VitalsSection vitals={vitals} onRefresh={refreshCoreData} />}
          
          {activeTab === 'medications' && <MedicineSection medicines={medicines} logs={logs} onRefresh={refreshCoreData} />}
          
          {activeTab === 'symptoms' && <SymptomSection symptoms={symptoms} onRefresh={refreshCoreData} />}
          
          {activeTab === 'appointments' && <AppointmentsSection appointments={appointments} onRefresh={refreshCoreData} />}
          
          {activeTab === 'reports' && (
            <ReportSection 
              profile={profile} 
              vitals={vitals} 
              medicines={medicines} 
              logs={logs} 
              symptoms={symptoms} 
              appointments={appointments} 
            />
          )}

          {activeTab === 'patients' && <PatientsSection />}

          {activeTab === 'analytics' && (
            <AnalyticsSection 
              vitals={vitals} 
              medicines={medicines} 
              logs={logs} 
              appointments={appointments} 
            />
          )}

          {activeTab === 'profile' && (
            <div class="bg-white p-8 rounded-[24px] border border-slate-100 shadow-sm max-w-2xl mx-auto" id="profile_setup_card">
              <div class="flex items-center gap-4 border-b border-slate-100 pb-6 mb-6">
                <div class="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-[22px] font-black text-blue-700 shadow-md">
                  {profile.name.split(' ').map(n=>n[0]).join('')}
                </div>
                <div>
                  <h2 class="text-xl font-bold text-slate-900">Patient Diagnostic Card</h2>
                  <p class="text-xs text-slate-400">HL7 Telehealth profile specification card. HIPAA Secured.</p>
                </div>
              </div>

              {profileSuccess && (
                <div class="mb-5 p-3 bg-green-50 border border-green-200 text-green-700 font-bold rounded-xl text-xs flex items-center gap-2">
                  <span class="text-sm">✔</span> Telemetry profile parameters updated and stored offline successfully!
                </div>
              )}

              <form onSubmit={saveProfileChanges} class="space-y-6 text-xs font-bold text-slate-500">
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block uppercase mb-1.5">Patient Fullname</label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      class="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-medium text-slate-800 focus:outline-blue-500 font-medium"
                    />
                  </div>

                  <div>
                    <label class="block uppercase mb-1.5">Age profile</label>
                    <input
                      type="number"
                      required
                      value={editAge}
                      onChange={(e) => setEditAge(e.target.value)}
                      class="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-medium text-slate-800 focus:outline-blue-500 font-medium"
                    />
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block uppercase mb-1.5">Biological Gender</label>
                    <select
                      value={editGender}
                      onChange={(e: any) => setEditGender(e.target.value)}
                      class="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-medium text-slate-800 focus:outline-blue-500 font-medium"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label class="block uppercase mb-1.5">Arterial Blood Group</label>
                    <input
                      type="text"
                      required
                      value={editBlood}
                      onChange={(e) => setEditBlood(e.target.value)}
                      class="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-medium text-slate-800 focus:outline-blue-500 font-medium"
                    />
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block uppercase mb-1.5">Biological Weight (kg)</label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={editWeight}
                      onChange={(e) => setEditWeight(e.target.value)}
                      class="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-medium text-slate-800 focus:outline-blue-500 font-medium"
                    />
                  </div>

                  <div>
                    <label class="block uppercase mb-1.5">Height parameters (cm)</label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={editHeight}
                      onChange={(e) => setEditHeight(e.target.value)}
                      class="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-medium text-slate-800 focus:outline-blue-500 font-medium"
                    />
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block uppercase mb-1.5">Mobile Phone</label>
                    <input
                      type="text"
                      required
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      class="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-medium text-slate-800 focus:outline-blue-500 font-medium"
                    />
                  </div>

                  <div>
                    <label class="block uppercase mb-1.5">Email address</label>
                    <input
                      type="email"
                      required
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      class="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-medium text-slate-800 focus:outline-blue-500 font-medium"
                    />
                  </div>
                </div>

                <div class="p-4 border border-red-100 rounded-2xl bg-red-50/20 space-y-4">
                  <h4 class="font-extrabold text-red-700 tracking-wider flex items-center gap-1">
                    <AlertTriangle size={12} /> CLINICAL ANOMALIES & ALLERGIES
                  </h4>

                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label class="block uppercase mb-1">Diagnosed Chronic Conditions (comma separated)</label>
                      <input
                        type="text"
                        value={editConditions}
                        onChange={(e) => setEditConditions(e.target.value)}
                        placeholder="Hypertension, Diabetes"
                        class="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-medium text-slate-800 focus:outline-blue-500 font-medium"
                      />
                    </div>

                    <div>
                      <label class="block uppercase mb-1">Allergic antigens list (comma separated)</label>
                      <input
                        type="text"
                        value={editAllergies}
                        onChange={(e) => setEditAllergies(e.target.value)}
                        placeholder="Penicillin, Peanuts"
                        class="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-medium text-slate-800 focus:outline-blue-500 font-medium"
                      />
                    </div>
                  </div>
                </div>

                <div class="p-4 border border-blue-100 rounded-2xl bg-blue-50/20 space-y-4">
                  <h4 class="font-extrabold text-blue-700 tracking-wider">
                    🛡️ PRIMARY EMERGENCY DISPATCH CONTACTS
                  </h4>

                  <div class="grid grid-cols-3 gap-3">
                    <div>
                      <label class="block uppercase mb-1">Contact Name</label>
                      <input
                        type="text"
                        required
                        value={editEmergName}
                        onChange={(e) => setEditEmergName(e.target.value)}
                        class="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-medium text-slate-800 focus:outline-blue-500 font-medium"
                      />
                    </div>

                    <div>
                      <label class="block uppercase mb-1">Mobile number</label>
                      <input
                        type="text"
                        required
                        value={editEmergPhone}
                        onChange={(e) => setEditEmergPhone(e.target.value)}
                        class="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-medium text-slate-800 focus:outline-blue-500 font-medium"
                      />
                    </div>

                    <div>
                      <label class="block uppercase mb-1">Email address</label>
                      <input
                        type="email"
                        required
                        value={editEmergEmail}
                        onChange={(e) => setEditEmergEmail(e.target.value)}
                        class="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs font-medium text-slate-800 focus:outline-blue-500 font-medium"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  class="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition duration-150"
                >
                  Confirm and Sync Telemetry Profile
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
            </div>
          ) : (
            <Navigate to="/login" replace />
          )
        } 
      />
      <Route 
        path="*" 
        element={<Navigate to={currentUser ? "/dashboard" : "/login"} replace />} 
      />
    </Routes>
  );
}
