import React, { useState } from 'react';
import { DbManager } from '../lib/db';
import { Medicine, MedicineLog } from '../types';
import { 
  Plus, 
  Trash2, 
  Check, 
  AlertTriangle, 
  Pill, 
  Clock, 
  AlertCircle, 
  Search, 
  Filter, 
  User, 
  CalendarDays, 
  ChevronRight, 
  Info,
  SlidersHorizontal,
  Volume2
} from 'lucide-react';

interface MedicineSectionProps {
  medicines: Medicine[];
  logs: MedicineLog[];
  onRefresh: () => void;
}

export default function MedicineSection({ medicines, logs, onRefresh }: MedicineSectionProps) {
  // Add Medication Wizard State
  const [name, setName] = useState('');
  const [dose, setDose] = useState('1 Tablet');
  const [morning, setMorning] = useState(true);
  const [afternoon, setAfternoon] = useState(false);
  const [night, setNight] = useState(true);
  const [beforeFood, setBeforeFood] = useState(false);
  const [afterFood, setAfterFood] = useState(true);
  const [quantity, setQuantity] = useState('60');
  const [refillThreshold, setRefillThreshold] = useState('10');
  const [prescribingDoctor, setPrescribingDoctor] = useState('Dr. Evelyn Carter');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]); // Default 60 days duration
  const [showAddForm, setShowAddForm] = useState(false);

  // Search, Filters & Selection State
  const [search, setSearch] = useState('');
  const [inventoryFilter, setInventoryFilter] = useState<'all' | 'low' | 'active'>('all');
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    // Extend DbManager additions safely by storing auxiliary fields on the Medicine object
    const newMedPayload: any = {
      name: name.trim(),
      dose: dose.trim(),
      morning,
      afternoon,
      night,
      beforeFood,
      afterFood,
      startDate,
      endDate,
      quantity: Math.max(0, parseInt(quantity) || 30),
      refillThreshold: Math.max(0, parseInt(refillThreshold) || 5),
      isAlarmEnabled: true,
      prescribingDoctor: prescribingDoctor.trim() || 'Dr. Evelyn Carter'
    };

    DbManager.addMedicine(newMedPayload);

    onRefresh();
    setName('');
    setPrescribingDoctor('Dr. Evelyn Carter');
    setShowAddForm(false);
  };

  const handleDeleteMedicine = (id: string) => {
    if (confirm('Are you sure you want to stop and delete this medicine profile?')) {
      DbManager.deleteMedicine(id);
      onRefresh();
      if (selectedMedicine?.id === id) {
        setSelectedMedicine(null);
      }
    }
  };

  const handleLogDose = (med: Medicine, timeSlot: 'morning' | 'afternoon' | 'night', status: 'taken' | 'skipped') => {
    const todayStr = new Date().toISOString().split('T')[0];
    DbManager.logMedicineDose({
      medicineId: med.id,
      medicineName: med.name,
      scheduledTime: timeSlot,
      date: todayStr,
      status
    });
    onRefresh();
    // Refresh core selection state variables to reflect inventory decrement
    if (selectedMedicine?.id === med.id) {
      const updatedMeds = DbManager.getMedicines();
      const updated = updatedMeds.find(m => m.id === med.id);
      if (updated) {
        setSelectedMedicine(updated);
      }
    }
  };

  const handleUndoLog = (logId: string) => {
    DbManager.undoMedicineLog(logId);
    onRefresh();
    if (selectedMedicine) {
      const updatedMeds = DbManager.getMedicines();
      const updated = updatedMeds.find(m => m.id === selectedMedicine.id);
      if (updated) {
        setSelectedMedicine(updated);
      }
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  const isLoggedToday = (medId: string, timeSlot: string) => {
    return logs.find(l => l.medicineId === medId && l.scheduledTime === timeSlot && l.date === todayStr);
  };

  // Filter & Search Logic
  const filteredMedicines = medicines.filter(med => {
    // Search
    const docName = (med as any).prescribingDoctor || 'Dr. Evelyn Carter';
    const matchesSearch = med.name.toLowerCase().includes(search.toLowerCase()) || 
                          docName.toLowerCase().includes(search.toLowerCase());

    // Category Inventory Filter
    if (inventoryFilter === 'low') {
      return matchesSearch && med.quantity <= med.refillThreshold;
    }
    if (inventoryFilter === 'active') {
      // Simple date boundary comparison
      return matchesSearch && med.endDate >= todayStr;
    }
    return matchesSearch;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 select-none text-left" id="medication_view_container">
      
      {/* Today Checklist & Wizard (Left Side) */}
      <div className="col-span-1 lg:col-span-7 space-y-6" id="checklist_column_wrapper">
        <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm" id="checklist_card">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-6">
            <div>
              <h2 className="text-base font-black text-slate-800">Today's Treatment Checklist</h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Log dosages to maintain high medication compliance</p>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl text-xs font-bold transition flex items-center gap-1.5 self-start cursor-pointer"
              id="med_registration_trigger"
            >
              <Plus size={14} /> {showAddForm ? 'Close Wizard' : 'Register Medication'}
            </button>
          </div>

          {/* Add Medicine Form Drawer */}
          {showAddForm && (
            <div className="mb-6 p-5 bg-slate-50 border border-slate-100 rounded-2xl animate-fade-in" id="medication_addition_wizard">
              <form onSubmit={handleAddMedicine} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Medication Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Metformin Extended Release"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs focus:outline-blue-500 font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Prescribing Doctor</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dr. Evelyn Carter"
                      value={prescribingDoctor}
                      onChange={(e) => setPrescribingDoctor(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs focus:outline-blue-500 font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Dose Spec</label>
                    <input
                      type="text"
                      placeholder="e.g. 500 mg"
                      value={dose}
                      onChange={(e) => setDose(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs focus:outline-blue-500 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Supply Count</label>
                    <input
                      type="number"
                      placeholder="60"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs focus:outline-blue-500 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Low Pill Alert</label>
                    <input
                      type="number"
                      placeholder="10"
                      value={refillThreshold}
                      onChange={(e) => setRefillThreshold(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs focus:outline-blue-500 font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Start Date</label>
                    <input
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs focus:outline-blue-500 font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">End Date</label>
                    <input
                      type="date"
                      required
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs focus:outline-blue-500 font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1.5">Daily Slots Frequency</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 cursor-pointer">
                      <input type="checkbox" checked={morning} onChange={(e) => setMorning(e.target.checked)} className="rounded border-slate-300" />
                      Morning ☀️
                    </label>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 cursor-pointer">
                      <input type="checkbox" checked={afternoon} onChange={(e) => setAfternoon(e.target.checked)} className="rounded border-slate-300" />
                      Afternoon 🌤️
                    </label>
                    <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 cursor-pointer">
                      <input type="checkbox" checked={night} onChange={(e) => setNight(e.target.checked)} className="rounded border-slate-300" />
                      Night 🌙
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1.5">Dietary Timing Guidelines</label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => { setBeforeFood(true); setAfterFood(false); }}
                      className={`flex-1 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${beforeFood ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-slate-200 text-slate-500'}`}
                    >
                      Before Food
                    </button>
                    <button
                      type="button"
                      onClick={() => { setBeforeFood(false); setAfterFood(true); }}
                      className={`flex-1 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${afterFood ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-slate-200 text-slate-500'}`}
                    >
                      After Food
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus size={14} /> REGISTER INGESTIBLE PHARMA LOG
                </button>
              </form>
            </div>
          )}

          {/* Checklist queue */}
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
            {medicines.map((med) => (
              <div 
                key={med.id} 
                className={`p-4 border rounded-2xl hover:border-blue-100 transition relative flex flex-col justify-between ${selectedMedicine?.id === med.id ? 'border-blue-500 bg-blue-50/10' : 'border-slate-100 bg-white'}`}
                id={`med_row_${med.id}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="flex items-center gap-2 fle-wrap">
                      <span className="text-xs font-black text-slate-800">{med.name}</span>
                      {med.quantity <= med.refillThreshold && (
                        <span className="bg-red-50 text-red-600 border border-red-100 flex items-center gap-0.5 px-1.5 py-0.5 rounded-lg text-[8px] font-bold animate-pulse uppercase shrink-0">
                          <AlertTriangle size={8} /> Refill Stock!
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase">
                      Dose: {med.dose} • {med.beforeFood ? 'Before Food' : 'After Food'} • Supply: {med.quantity} tabs remaining
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedMedicine(selectedMedicine?.id === med.id ? null : med)}
                      className="p-1 px-2 border border-slate-100 text-slate-500 rounded-lg text-[9px] font-bold hover:border-slate-200 hover:bg-slate-50"
                    >
                      {selectedMedicine?.id === med.id ? 'Close info' : 'Inspect info'}
                    </button>
                    <button
                      onClick={() => handleDeleteMedicine(med.id)}
                      className="p-1 text-slate-300 hover:text-red-500 transition cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {/* Day Slot Checkboxes */}
                <div className="grid grid-cols-3 gap-2">
                  {med.morning && (
                    <div className="bg-slate-50 p-2 border border-slate-100 rounded-xl">
                      <div className="text-[8px] font-extrabold text-slate-400 uppercase mb-1">Morning ☀️</div>
                      {(() => {
                        const logged = isLoggedToday(med.id, 'morning');
                        if (logged) {
                          return (
                            <div className={`flex justify-between items-center text-[9px] font-bold ${logged.status === 'taken' ? 'text-green-700' : 'text-slate-500'}`}>
                              <span className="capitalize">{logged.status}</span>
                              <button onClick={() => handleUndoLog(logged.id)} className="text-[8px] underline text-blue-600 font-bold shrink-0">Undo</button>
                            </div>
                          );
                        }
                        return (
                          <div className="flex gap-1 mt-1">
                            <button onClick={() => handleLogDose(med, 'morning', 'taken')} className="flex-1 py-1 bg-green-50 hover:bg-green-100 text-green-700 border border-green-100 rounded-lg text-[8px] font-bold transition cursor-pointer">Take</button>
                            <button onClick={() => handleLogDose(med, 'morning', 'skipped')} className="px-1.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-lg text-[8px] font-bold transition cursor-pointer">Skip</button>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {med.afternoon && (
                    <div className="bg-slate-50 p-2 border border-slate-100 rounded-xl font-bold">
                      <div className="text-[8px] font-extrabold text-slate-400 uppercase mb- 1">Afternoon 🌤️</div>
                      {(() => {
                        const logged = isLoggedToday(med.id, 'afternoon');
                        if (logged) {
                          return (
                            <div className={`flex justify-between items-center text-[9px] font-bold ${logged.status === 'taken' ? 'text-green-700' : 'text-slate-500'}`}>
                              <span className="capitalize">{logged.status}</span>
                              <button onClick={() => handleUndoLog(logged.id)} className="text-[8px] underline text-blue-600 font-bold shrink-0">Undo</button>
                            </div>
                          );
                        }
                        return (
                          <div className="flex gap-1 mt-1">
                            <button onClick={() => handleLogDose(med, 'afternoon', 'taken')} className="flex-1 py-1 bg-green-50 hover:bg-green-100 text-green-700 border border-green-100 rounded-lg text-[8px] font-bold transition cursor-pointer">Take</button>
                            <button onClick={() => handleLogDose(med, 'afternoon', 'skipped')} className="px-1.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-lg text-[8px] font-bold transition cursor-pointer">Skip</button>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {med.night && (
                    <div className="bg-slate-50 p-2 border border-slate-100 rounded-xl select-none">
                      <div className="text-[8px] font-extrabold text-slate-400 uppercase mb-1">Night 🌙</div>
                      {(() => {
                        const logged = isLoggedToday(med.id, 'night');
                        if (logged) {
                          return (
                            <div className={`flex justify-between items-center text-[9px] font-bold ${logged.status === 'taken' ? 'text-green-700' : 'text-slate-500'}`}>
                              <span className="capitalize">{logged.status}</span>
                              <button onClick={() => handleUndoLog(logged.id)} className="text-[8px] underline text-blue-600 font-bold shrink-0">Undo</button>
                            </div>
                          );
                        }
                        return (
                          <div className="flex gap-1 mt-1">
                            <button onClick={() => handleLogDose(med, 'night', 'taken')} className="flex-1 py-1 bg-green-50 hover:bg-green-100 text-green-700 border border-green-100 rounded-lg text-[8px] font-bold transition cursor-pointer">Take</button>
                            <button onClick={() => handleLogDose(med, 'night', 'skipped')} className="px-1.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-lg text-[8px] font-bold transition cursor-pointer">Skip</button>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {medicines.length === 0 && (
              <div className="p-12 text-center text-slate-400 italic text-xs">
                No active prescription schedules. Open the Medicine Wizard to add medication details.
              </div>
            )}
          </div>
        </div>

        {/* Selected Medication Expansion Details */}
        {selectedMedicine && (
          <div className="bg-white p-6 rounded-[24px] border border-blue-200 shadow-md animate-fade-in text-left relative" id="medication_detail_infobox">
            <button
              onClick={() => setSelectedMedicine(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-base font-bold cursor-pointer"
            >
              ×
            </button>
            <h3 className="font-extrabold text-slate-800 text-xs flex items-center gap-1.5 mb-3.5">
              <Info size={14} className="text-blue-500" /> In-depth Pharmacological Prescription File
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-[11px] font-bold text-slate-600 bg-blue-50/20 p-4 border border-blue-50 rounded-2xl mb-4">
              <div>
                <span className="text-[8px] font-black uppercase text-slate-400">Prescribing Clinician</span>
                <p className="text-slate-800 font-black flex items-center gap-1 mt-0.5">
                  <User size={10} className="text-blue-500 shrink-0" /> {(selectedMedicine as any).prescribingDoctor || 'Dr. Evelyn Carter'}
                </p>
              </div>
              <div>
                <span className="text-[8px] font-black uppercase text-slate-400">Treatment Duration</span>
                <p className="text-slate-800 font-bold flex items-center gap-1 mt-0.5">
                  <CalendarDays size={10} className="text-blue-500 shrink-0" /> {selectedMedicine.startDate} to {selectedMedicine.endDate}
                </p>
              </div>
              <div>
                <span className="text-[8px] font-black uppercase text-slate-400">Available Pills Stock</span>
                <p className={`font-black mt-0.5 ${selectedMedicine.quantity <= selectedMedicine.refillThreshold ? 'text-red-600' : 'text-slate-800'}`}>
                  {selectedMedicine.quantity} tablets / units Left
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex justify-between items-center text-xs font-bold pb-2 border-b border-slate-100">
                <span className="text-slate-400 text-[10px]">Dietary / Food Directive</span>
                <span className="text-blue-700 bg-blue-50 px-2 py-0.5 border border-blue-100 rounded uppercase text-[9px] font-extrabold">
                  {selectedMedicine.beforeFood ? 'Before Food (Empty Stomach)' : 'After Food (Post Prandial)'}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs font-bold pb-2 border-b border-slate-100">
                <span className="text-slate-400 text-[10px]">Pill Low Alert Threshold</span>
                <span className="text-slate-700">Trigger alert when ≤ {selectedMedicine.refillThreshold} pills remaining</span>
              </div>
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-slate-400 text-[10px]">Daily Intake Alarm States</span>
                <span className="text-slate-700 flex items-center gap-1 text-[10px]">
                  <Volume2 size={12} className="text-green-500 shrink-0 animate-pulse" /> Active (Local notification dispatcher active)
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Supplies Refill Monitoring, Search, filters (Right Side) */}
      <div className="col-span-1 lg:col-span-5 space-y-6" id="inventory_controls_column">
        {/* Lookup and filters */}
        <div className="bg-white p-5 rounded-[24px] border border-slate-100 shadow-sm" id="med_filter_panel">
          <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5 mb-4">
            <SlidersHorizontal size={13} className="text-blue-600" /> Prescriptions Search & Filter
          </h3>

          <div className="space-y-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Search by drug or prescribing physician..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button 
                onClick={() => setInventoryFilter('all')}
                className={`py-1.5 border text-[10px] font-black rounded-lg uppercase cursor-pointer ${inventoryFilter === 'all' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}
              >
                All List
              </button>
              <button 
                onClick={() => setInventoryFilter('low')}
                className={`py-1.5 border text-[10px] font-black rounded-lg uppercase cursor-pointer ${inventoryFilter === 'low' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}
              >
                Low Pills
              </button>
              <button 
                onClick={() => setInventoryFilter('active')}
                className={`py-1.5 border text-[10px] font-black rounded-lg uppercase cursor-pointer ${inventoryFilter === 'active' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}
              >
                Active
              </button>
            </div>
          </div>
        </div>

        {/* Live inventory monitor cards */}
        <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm" id="pills_supply_monitor_panel">
          <h3 className="font-extrabold text-slate-800 text-sm mb-1.5 flex items-center gap-1.5">
            <Pill size={16} className="text-blue-500 shrink-0" /> Live Capsule Inventory Stocks
          </h3>
          <p className="text-[10px] text-slate-400 uppercase font-black tracking-wider mb-5">Auto-decrementing based on daily intake confirmations</p>

          <div className="space-y-4">
            {filteredMedicines.map(med => {
              const maxStock = 120;
              const percentage = Math.min(100, Math.max(0, (med.quantity / maxStock) * 100));
              const isLow = med.quantity <= med.refillThreshold;
              return (
                <div key={med.id} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-700">{med.name}</span>
                    <span className={`font-black uppercase text-[10px] ${isLow ? 'text-red-600 animate-pulse' : 'text-slate-500'}`}>
                      {med.quantity} tabs remaining {isLow && '(LOW STOCK)'}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${isLow ? 'bg-red-500' : 'bg-blue-600'}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}

            {filteredMedicines.length === 0 && (
              <div className="text-center text-slate-400 py-4 italic text-xs">
                No matching medications found in current inventory index.
              </div>
            )}
          </div>
        </div>

        {/* Treat Logging audit timeline */}
        <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm" id="therapeutic_audit_logs">
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 block mb-1">
            Therapeutic Intake Audit Log
          </span>
          <p className="text-xs text-slate-500 mb-4 font-bold">24-hour compliance record of active therapy checklists</p>

          <div className="space-y-3 max-h-[200px] overflow-y-auto pr-1">
            {logs.map((log) => (
              <div key={log.id} className="flex items-center justify-between p-2.5 border border-slate-50 rounded-xl hover:bg-slate-50 transition text-xs font-bold">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-slate-800">{log.medicineName}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-black ${log.status === 'taken' ? 'bg-green-50 text-green-700' : 'bg-slate-50 text-slate-500'}`}>
                      {log.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-[9px] text-slate-400 font-bold tracking-tight mt-0.5">
                    Slot: {log.scheduledTime} • Date: {log.date}
                  </p>
                </div>
                
                {log.loggedAt && (
                  <span className="text-[9px] text-slate-400 font-bold italic shrink-0">
                    {new Date(log.loggedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
              </div>
            ))}

            {logs.length === 0 && (
              <div className="text-center text-slate-400 py-4 italic text-xs">
                Awaiting first dosage intake confirmation log.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
