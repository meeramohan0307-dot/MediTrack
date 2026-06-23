import React, { useState } from 'react';
import { DbManager } from '../lib/db';
import { DoctorVisit } from '../types';
import { 
  Plus, 
  Trash2, 
  Calendar, 
  MapPin, 
  User, 
  Bell, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Settings, 
  CalendarDays,
  FileText,
  ChevronLeft,
  ChevronRight,
  Info
} from 'lucide-react';

interface AppointmentsSectionProps {
  appointments: DoctorVisit[];
  onRefresh: () => void;
}

export default function AppointmentsSection({ appointments, onRefresh }: AppointmentsSectionProps) {
  // Add Consult Form State
  const [doctorName, setDoctorName] = useState('');
  const [hospital, setHospital] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [remindMe, setRemindMe] = useState(true);
  const [initialStatus, setInitialStatus] = useState<'Scheduled' | 'Pending'>('Scheduled');

  // Interactive UI States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<DoctorVisit | null>(null);
  
  // Reschedule Inline State
  const [reschedulingId, setReschedulingId] = useState<string | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');

  // Calendar Navigator State
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<number | null>(null);

  // Month labels
  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June', 
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorName.trim() || !date) return;
    setIsSubmitting(true);

    setTimeout(() => {
      DbManager.addDoctorVisit({
        doctorName: doctorName.trim(),
        hospital: hospital.trim() || "St. Mary's Hospital",
        date,
        time,
        reason: reason.trim(),
        notes: notes.trim() || undefined,
        remindMe,
        status: initialStatus
      });

      onRefresh();
      setIsSubmitting(false);
      setDoctorName('');
      setHospital('');
      setDate('');
      setReason('');
      setNotes('');
    }, 400);
  };

  const handleDelete = (id: string) => {
    if (confirm('Cancel this scheduled appointment? This marks it Cancelled.')) {
      const visit = appointments.find(v => v.id === id);
      if (visit) {
        DbManager.updateDoctorVisit({
          ...visit,
          status: 'Cancelled'
        });
        onRefresh();
      }
    }
  };

  const handleUpdateStatus = (visit: DoctorVisit, nextStatus: 'Scheduled' | 'Completed' | 'Cancelled' | 'Pending') => {
    DbManager.updateDoctorVisit({
      ...visit,
      status: nextStatus
    });
    onRefresh();
    if (selectedVisit?.id === visit.id) {
      setSelectedVisit(prev => prev ? { ...prev, status: nextStatus } : null);
    }
  };

  const handleRescheduleSubmit = (e: React.FormEvent, visit: DoctorVisit) => {
    e.preventDefault();
    if (!newDate) return;

    DbManager.updateDoctorVisit({
      ...visit,
      date: newDate,
      time: newTime || visit.time,
      status: 'Scheduled'
    });

    setReschedulingId(null);
    setNewDate('');
    setNewTime('');
    onRefresh();
  };

  // Status Style Evaluator
  const getStatusBadge = (status?: string) => {
    const s = status || 'Scheduled';
    switch (s) {
      case 'Completed':
        return { label: 'Completed', bg: 'bg-green-50 text-green-700 border-green-200' };
      case 'Cancelled':
        return { label: 'Cancelled', bg: 'bg-red-50 text-red-700 border-red-200' };
      case 'Pending':
        return { label: 'Pending Approval', bg: 'bg-amber-50 text-amber-700 border-amber-200' };
      default:
        return { label: 'Scheduled', bg: 'bg-blue-50 text-blue-700 border-blue-200' };
    }
  };

  // Calendar Day generation helper
  const getDaysInMonth = (month: number, year: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (month: number, year: number) => {
    return new Date(year, month, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentMonth, currentYear);
  const firstDay = getFirstDayOfMonth(currentMonth, currentYear);

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(y => y - 1);
    } else {
      setCurrentMonth(m => m - 1);
    }
    setSelectedCalendarDay(null);
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(y => y + 1);
    } else {
      setCurrentMonth(m => m + 1);
    }
    setSelectedCalendarDay(null);
  };

  // Check if a calendar day has any appointments
  const getAppointmentsForDay = (dayNum: number) => {
    const paddedM = String(currentMonth + 1).padStart(2, '0');
    const paddedD = String(dayNum).padStart(2, '0');
    const checkStr = `${currentYear}-${paddedM}-${paddedD}`;
    return appointments.filter(v => v.date === checkStr);
  };

  // Basic lists sorted chronologically
  const activeVisits = appointments.filter(v => v.status !== 'Completed' && v.status !== 'Cancelled');
  const pastCompletedVisits = appointments.filter(v => v.status === 'Completed' || v.status === 'Cancelled');

  const filteredCalendarAppointments = selectedCalendarDay 
    ? getAppointmentsForDay(selectedCalendarDay) 
    : appointments;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 select-none" id="appointments_module_container">
      
      {/* Calendar & Form Left Side */}
      <div className="col-span-1 lg:col-span-4 space-y-6">
        
        {/* Interactive Calendar View Component */}
        <div className="bg-white p-5 rounded-[24px] border border-slate-100 shadow-sm text-left" id="calendar_viewport">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
              <CalendarDays size={13} className="text-purple-600" /> Interactive Appointment Calendar
            </h3>
            <div className="flex gap-1.5">
              <button onClick={prevMonth} className="p-1 rounded-md border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <ChevronLeft size={12} />
              </button>
              <button onClick={nextMonth} className="p-1 rounded-md border border-slate-200 hover:bg-slate-50 cursor-pointer">
                <ChevronRight size={12} />
              </button>
            </div>
          </div>

          <div className="text-center mb-3">
            <span className="text-sm font-black text-slate-800">{MONTHS[currentMonth]} {currentYear}</span>
          </div>

          {/* Cal Grid headers */}
          <div className="grid grid-cols-7 gap-1 text-center font-bold text-[10px] text-slate-400 uppercase mb-2">
            <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
          </div>

          {/* Cal Grid days */}
          <div className="grid grid-cols-7 gap-1">
            {/* Blanks */}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`blank_${i}`} className="h-8" />
            ))}

            {/* Day blocks */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNum = i + 1;
              const dayAppointments = getAppointmentsForDay(dayNum);
              const hasAppts = dayAppointments.length > 0;
              const isToday = new Date().getDate() === dayNum && new Date().getMonth() === currentMonth && new Date().getFullYear() === currentYear;
              const isSelected = selectedCalendarDay === dayNum;

              return (
                <div
                  key={`day_${dayNum}`}
                  onClick={() => setSelectedCalendarDay(isSelected ? null : dayNum)}
                  className={`h-8 rounded-lg flex flex-col items-center justify-center relative cursor-pointer text-xs font-bold transition-all ${isSelected ? 'bg-purple-600 text-white shadow-md' : isToday ? 'border-2 border-purple-500 text-purple-700 bg-purple-50' : 'hover:bg-slate-100 text-slate-700'} ${hasAppts && !isSelected ? 'font-black bg-purple-50/70 border border-purple-200' : ''}`}
                >
                  <span>{dayNum}</span>
                  {hasAppts && (
                    <span className={`w-1 h-1 rounded-full absolute bottom-1 ${isSelected ? 'bg-white' : 'bg-purple-600 animate-ping'}`} />
                  )}
                </div>
              );
            })}
          </div>

          {selectedCalendarDay && (
            <div className="mt-3 p-2.5 bg-purple-50 border border-purple-100 rounded-xl text-[10px] text-purple-800 font-bold flex justify-between items-center animate-fade-in">
              <span>Day {selectedCalendarDay} Filter Active ({filteredCalendarAppointments.length} Visit)</span>
              <button onClick={() => setSelectedCalendarDay(null)} className="underline lowercase">clear</button>
            </div>
          )}
        </div>

        {/* Schedule Clinic Consult form */}
        <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm text-left animate-fade-in" id="appointment_booking_form_panel">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
              <Calendar size={20} />
            </div>
            <div>
              <h2 className="text-sm font-black text-slate-800">Schedule Consult</h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Book or request clinical consult</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Doctor / Specialization</label>
              <input
                type="text"
                required
                placeholder="e.g. Dr. Arthur Miller (Cardiology)"
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 bg-slate-50/30 rounded-xl text-xs focus:outline-blue-500 font-bold"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Clinic / Hospital Center</label>
              <input
                type="text"
                placeholder="e.g. Mercy General Hospital"
                value={hospital}
                onChange={(e) => setHospital(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 bg-slate-50/30 rounded-xl text-xs focus:outline-blue-500 font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50/30 rounded-xl text-xs focus:outline-blue-500 font-bold"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Time</label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50/30 rounded-xl text-xs focus:outline-blue-500 font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Appointment Type</label>
                <select
                  value={initialStatus}
                  onChange={(e: any) => setInitialStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50/30 rounded-xl text-xs focus:outline-blue-500 font-bold text-slate-700"
                >
                  <option value="Scheduled">Scheduled (Confirmed)</option>
                  <option value="Pending">Request (Pending)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Consult Reason</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BP review"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50/30 rounded-xl text-xs focus:outline-blue-500 font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-extrabold text-slate-400 mb-1">Consult Notes / Symptoms</label>
              <textarea
                placeholder="Discuss alternative tablet hours..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-slate-200 bg-slate-50/30 rounded-xl text-xs focus:outline-blue-500 font-bold"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2"
            >
              <Plus size={14} /> {isSubmitting ? 'SCHEDULING...' : 'REGISTER CLINIC APPOINTMENT'}
            </button>
          </form>
        </div>
      </div>

      {/* Lists & Details Display Right Side */}
      <div className="col-span-1 lg:col-span-8 space-y-6 text-left">
        
        {/* Main List Box */}
        <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm" id="active_consults_panel">
          <h3 className="font-black text-slate-800 text-base mb-1">Clinical Consult Queue</h3>
          <p className="text-[10px] text-slate-400 uppercase font-black tracking-wider mb-5">Your scheduled health checkups & consultations</p>

          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
            {filteredCalendarAppointments.map((v) => {
              const dt = new Date(v.date);
              const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
              const badge = getStatusBadge(v.status);
              const isRescheduling = reschedulingId === v.id;

              return (
                <div 
                  key={v.id} 
                  className={`p-4 border rounded-2xl hover:border-purple-200 transition relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${selectedVisit?.id === v.id ? 'border-purple-400 bg-purple-50/10' : 'border-slate-100 bg-white'}`}
                >
                  <div className="flex items-center gap-4 flex-1">
                    {/* Calendar Widget */}
                    <div className="bg-purple-50 text-purple-700 w-12 py-2.5 rounded-xl text-center flex flex-col justify-center shrink-0 border border-purple-100 shadow-sm select-none">
                      <span className="text-[8px] font-black tracking-widest leading-none">{months[dt.getUTCMonth()] || 'CAL'}</span>
                      <span className="text-base font-black leading-tight mt-1">{dt.getUTCDate() || '??'}</span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5 truncate">
                          <User size={12} className="text-purple-500 shrink-0" /> {v.doctorName}
                        </h4>
                        <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded-md border uppercase ${badge.bg}`}>
                          {badge.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-400 font-bold mt-1">
                        <span className="flex items-center gap-0.5"><MapPin size={10} /> {v.hospital}</span>
                        <span className="flex items-center gap-0.5"><Clock size={10} /> {v.time}</span>
                      </div>

                      <p className="text-[11px] text-indigo-600 font-bold mt-1">Reason: {v.reason}</p>
                    </div>
                  </div>

                  {/* Rescheduling Form Overlay */}
                  {isRescheduling && (
                    <form onSubmit={(e) => handleRescheduleSubmit(e, v)} className="absolute inset-0 bg-white/95 rounded-2xl p-4 flex items-center justify-between gap-3 z-10 border border-purple-300 animate-fade-in">
                      <div className="flex-1 grid grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-[8px] font-black uppercase text-purple-600 mb-0.5">Choose New Date</label>
                          <input type="date" required value={newDate} onChange={e => setNewDate(e.target.value)} className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs font-bold" />
                        </div>
                        <div>
                          <label className="block text-[8px] font-black uppercase text-purple-600 mb-0.5">Choose Time</label>
                          <input type="time" value={newTime} onChange={e => setNewTime(e.target.value)} className="w-full px-2 py-1.5 border border-slate-200 rounded-lg text-xs font-bold" />
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5 shrink-0">
                        <button type="submit" className="px-3 py-1 bg-purple-600 text-white rounded-lg text-[9px] font-extrabold shadow cursor-pointer">Update</button>
                        <button type="button" onClick={() => setReschedulingId(null)} className="px-3 py-1 border border-slate-200 text-slate-600 rounded-lg text-[9px] font-bold cursor-pointer">Cancel</button>
                      </div>
                    </form>
                  )}

                  {/* Operational actions */}
                  <div className="flex gap-1 shrink-0 flex-wrap items-center">
                    <button
                      onClick={() => setSelectedVisit(selectedVisit?.id === v.id ? null : v)}
                      className="p-1 px-2.5 rounded-lg border border-slate-100 hover:border-slate-200 hover:bg-slate-50 text-[10px] font-extrabold text-slate-600 transition cursor-pointer"
                    >
                      {selectedVisit?.id === v.id ? 'Close details' : 'View full'}
                    </button>

                    <button
                      onClick={() => {
                        setReschedulingId(v.id);
                        setNewDate(v.date);
                        setNewTime(v.time);
                      }}
                      className="p-1 px-2.5 rounded-lg border border-purple-100 bg-purple-50 hover:bg-purple-100 text-[10px] font-extrabold text-purple-700 transition cursor-pointer"
                    >
                      Reschedule
                    </button>

                    <div className="relative">
                      <select
                        value={v.status || 'Scheduled'}
                        onChange={(e: any) => handleUpdateStatus(v, e.target.value)}
                        className="p-1 pr-4 rounded-lg border border-slate-200 text-[10px] font-bold text-slate-700 bg-white focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer"
                      >
                        <option value="Scheduled">Set Scheduled</option>
                        <option value="Pending">Set Pending</option>
                        <option value="Completed">Set Completed</option>
                        <option value="Cancelled">Set Cancelled</option>
                      </select>
                    </div>

                    <button
                      onClick={() => handleDelete(v.id)}
                      className="p-1 hover:text-red-500 rounded-lg text-slate-300 hover:bg-slate-50 duration-100"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredCalendarAppointments.length === 0 && (
              <div className="text-center text-slate-400 py-12 italic text-xs animate-none">
                No scheduled consult records matching your queries.
              </div>
            )}
          </div>
        </div>

        {/* Detailed Modal/Card if selected */}
        {selectedVisit && (
          <div className="bg-white p-6 rounded-[24px] border border-slate-200 shadow-md animate-fade-in relative text-left" id="selected_visit_detail_card">
            <button
              onClick={() => setSelectedVisit(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-base font-bold cursor-pointer"
            >
              ×
            </button>
            <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5 mb-3">
              <Info size={14} className="text-purple-600" /> Detail Consultation Case File
            </h3>

            <div className="grid grid-cols-2 gap-4 text-xs font-bold text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div>
                <span className="text-[9px] uppercase text-slate-400 font-extrabold">Physician Name</span>
                <p className="text-slate-800 font-black text-sm mt-0.5">{selectedVisit.doctorName}</p>
              </div>
              <div>
                <span className="text-[9px] uppercase text-slate-400 font-extrabold">Clinical Center</span>
                <p className="text-slate-800 font-black text-sm mt-0.5">{selectedVisit.hospital}</p>
              </div>
              <div>
                <span className="text-[9px] uppercase text-slate-400 font-extrabold">Schedule DateTime</span>
                <p className="text-slate-800 font-bold mt-0.5">{selectedVisit.date} at {selectedVisit.time}</p>
              </div>
              <div>
                <span className="text-[9px] uppercase text-slate-400 font-extrabold">EHR Record ID</span>
                <p className="text-slate-800 font-bold mt-0.5">{selectedVisit.id}</p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <span className="text-[9px] font-extrabold uppercase text-slate-400 block mb-1">Reason for consultation</span>
                <p className="text-xs text-slate-700 font-bold bg-[#F8FAFC] border border-slate-100 p-2.5 rounded-lg italic">"{selectedVisit.reason}"</p>
              </div>

              {selectedVisit.notes && (
                <div>
                  <span className="text-[9px] font-extrabold uppercase text-slate-400 block mb-1">Clinic Discussion Notes / memo</span>
                  <p className="text-xs text-slate-600 font-medium bg-[#F8FAFC] border border-slate-100 p-2.5 rounded-lg leading-relaxed">{selectedVisit.notes}</p>
                </div>
              )}

              {selectedVisit.diagnosis && (
                <div>
                  <span className="text-[9px] font-extrabold uppercase text-slate-400 block mb-1">clinical Diagnosis / outcome prescription</span>
                  <div className="text-xs text-green-700 bg-green-50/50 border border-green-100 p-3 rounded-lg leading-relaxed flex items-start gap-2">
                    <FileText size={15} className="shrink-0 text-green-600 mt-0.5" />
                    <p className="font-semibold italic">"{selectedVisit.diagnosis}"</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
