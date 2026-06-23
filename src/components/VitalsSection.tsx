import React, { useState } from 'react';
import { DbManager } from '../lib/db';
import { VitalRecord } from '../types';
import { Plus, Trash2, Heart, Thermometer, Activity, Smile, Dumbbell, Droplet } from 'lucide-react';

interface VitalsSectionProps {
  vitals: VitalRecord[];
  onRefresh: () => void;
}

export default function VitalsSection({ vitals, onRefresh }: VitalsSectionProps) {
  const [systolic, setSystolic] = useState('120');
  const [diastolic, setDiastolic] = useState('80');
  const [sugarFasting, setSugarFasting] = useState('');
  const [sugarPostMeal, setSugarPostMeal] = useState('');
  const [temperature, setTemperature] = useState('36.6');
  const [heartRate, setHeartRate] = useState('72');
  const [spo2, setSpo2] = useState('98');
  const [weight, setWeight] = useState('');
  const [sleep, setSleep] = useState('8');
  const [water, setWater] = useState('2000');
  const [mood, setMood] = useState<'excellent' | 'good' | 'normal' | 'bad' | 'critical' | ''>('good');
  const [exercise, setExercise] = useState('30');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    setTimeout(() => {
      DbManager.addVital({
        date: new Date().toISOString().split('T')[0],
        bpSystolic: systolic ? parseInt(systolic) : undefined,
        bpDiastolic: diastolic ? parseInt(diastolic) : undefined,
        bloodSugarFasting: sugarFasting ? parseFloat(sugarFasting) : undefined,
        bloodSugarPostMeal: sugarPostMeal ? parseFloat(sugarPostMeal) : undefined,
        bodyTemperature: temperature ? parseFloat(temperature) : undefined,
        heartRate: heartRate ? parseInt(heartRate) : undefined,
        spo2: spo2 ? parseInt(spo2) : undefined,
        weight: weight ? parseFloat(weight) : undefined,
        sleepHours: sleep ? parseFloat(sleep) : undefined,
        waterIntake: water ? parseInt(water) : undefined,
        mood: mood || undefined,
        exerciseMinutes: exercise ? parseInt(exercise) : undefined,
        notes: notes || undefined
      });
      
      onRefresh();
      setIsSubmitting(false);
      // Reset optional fields
      setSugarFasting('');
      setSugarPostMeal('');
      setWeight('');
      setNotes('');
    }, 400);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this vital record?')) {
      DbManager.deleteVital(id);
      onRefresh();
    }
  };

  const filteredVitals = vitals.filter(v => 
    v.date.includes(searchQuery) || (v.notes && v.notes.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Status evaluators
  const getBpStatus = (sys: number, dia: number) => {
    if (sys < 120 && dia < 80) return { label: 'Optimal', bg: 'bg-green-50 text-green-700 border-green-200' };
    if (sys <= 129 && dia < 80) return { label: 'Elevated', bg: 'bg-yellow-50 text-yellow-700 border-yellow-200' };
    if (sys <= 139 || dia <= 89) return { label: 'Stage 1 Hypertension', bg: 'bg-amber-50 text-amber-700 border-amber-200' };
    return { label: 'Critical / Stage 2', bg: 'bg-red-50 text-red-700 border-red-200' };
  };

  const getSugarStatus = (fasting?: number, postMeal?: number) => {
    if (fasting) {
      if (fasting < 100) return { label: 'Normal (Fasting)', bg: 'bg-green-50 text-green-700 border-green-200' };
      if (fasting <= 125) return { label: 'Prediabetes (Fasting)', bg: 'bg-yellow-50 text-yellow-700 border-yellow-300' };
      return { label: 'Diabetic Range (Fasting)', bg: 'bg-red-50 text-red-700 border-red-300' };
    }
    if (postMeal) {
      if (postMeal < 140) return { label: 'Normal (Postmeal)', bg: 'bg-green-50 text-green-700 border-green-200' };
      if (postMeal <= 199) return { label: 'Prediabetes (Postmeal)', bg: 'bg-yellow-50 text-yellow-700 border-yellow-300' };
      return { label: 'Diabetic Range (Postmeal)', bg: 'bg-red-50 text-red-700 border-red-300' };
    }
    return { label: 'Good', bg: 'bg-slate-100 text-slate-700 border-slate-200' };
  };

  // Custom SVG line chart calculations for dynamic telemetry
  const renderBpTrendChart = () => {
    const sortedVitals = [...vitals].reverse().slice(-7); // Last 7 readings
    if (sortedVitals.length < 2) {
      return (
        <div class="h-36 flex items-center justify-center text-slate-400 text-sm">
          Awaiting more logs to draw telemetry trends...
        </div>
      );
    }

    const width = 500;
    const height = 140;
    const padding = 25;

    const sysValues = sortedVitals.map(v => v.bpSystolic || 120);
    const diaValues = sortedVitals.map(v => v.bpDiastolic || 80);
    const minVal = Math.min(...diaValues, 60) - 10;
    const maxVal = Math.max(...sysValues, 140) + 10;
    const valRange = maxVal - minVal;

    const getX = (index: number) => padding + (index * (width - padding * 2)) / (sortedVitals.length - 1);
    const getY = (val: number) => height - padding - ((val - minVal) * (height - padding * 2)) / valRange;

    // Create SVG paths
    let sysPath = '';
    let diaPath = '';

    sortedVitals.forEach((v, idx) => {
      const x = getX(idx);
      const ySys = getY(v.bpSystolic || 120);
      const yDia = getY(v.bpDiastolic || 80);

      if (idx === 0) {
        sysPath = `M ${x} ${ySys}`;
        diaPath = `M ${x} ${yDia}`;
      } else {
        sysPath += ` L ${x} ${ySys}`;
        diaPath += ` L ${x} ${yDia}`;
      }
    });

    return (
      <div class="relative">
        <svg viewBox={`0 0 ${width} ${height}`} class="w-full h-40">
          {/* Grid lines */}
          <line x1={padding} y1={getY(120)} x2={width - padding} y2={getY(120)} stroke="#E2E8F0" strokeDasharray="3,3" />
          <line x1={padding} y1={getY(80)} x2={width - padding} y2={getY(80)} stroke="#E2E8F0" strokeDasharray="3,3" />
          
          <text x={width - 45} y={getY(120) - 4} class="text-[8px] fill-red-400 font-bold">120 mmHg</text>
          <text x={width - 45} y={getY(80) - 4} class="text-[8px] fill-blue-400 font-bold">80 mmHg</text>

          {/* Systolic Line */}
          <path d={sysPath} fill="none" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Diastolic Line */}
          <path d={diaPath} fill="none" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Data Points */}
          {sortedVitals.map((v, idx) => (
            <g key={idx}>
              <circle cx={getX(idx)} cy={getY(v.bpSystolic || 120)} r="4" class="fill-red-500 stroke-white stroke-2" />
              <circle cx={getX(idx)} cy={getY(v.bpDiastolic || 80)} r="4" class="fill-blue-500 stroke-white stroke-2" />
              <text x={getX(idx)} y={height - 2} class="text-[8px] font-bold fill-slate-400 text-center" textAnchor="middle">
                {v.date.split('-')[2]}
              </text>
            </g>
          ))}
        </svg>
        <div class="flex items-center justify-center gap-6 mt-1 text-xs">
          <span class="flex items-center gap-1.5 font-semibold text-slate-600">
            <span class="w-2.5 h-2.5 rounded-full bg-red-500"></span> Systolic (BP High)
          </span>
          <span class="flex items-center gap-1.5 font-semibold text-slate-600">
            <span class="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Diastolic (BP Low)
          </span>
        </div>
      </div>
    );
  };

  return (
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8" id="vitals_root_container">
      {/* Logger Form */}
      <div class="col-span-1 lg:col-span-5 bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm" id="vitals_logger_form">
        <div class="flex items-center gap-3 mb-6">
          <div class="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
            <Activity size={20} />
          </div>
          <div>
            <h2 class="text-lg font-bold text-slate-900">Record Vitals</h2>
            <p class="text-xs text-slate-400">Offline-first diagnostic telemetry</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Blood Pres. (Sys)</label>
              <div class="relative">
                <input
                  type="number"
                  placeholder="120"
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                  class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-blue-500 font-medium"
                />
                <span class="absolute right-3 top-2.5 text-[10px] text-slate-400">mmHg</span>
              </div>
            </div>
            
            <div>
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Blood Pres. (Dia)</label>
              <div class="relative">
                <input
                  type="number"
                  placeholder="80"
                  value={diastolic}
                  onChange={(e) => setDiastolic(e.target.value)}
                  class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-blue-500 font-medium"
                />
                <span class="absolute right-3 top-2.5 text-[10px] text-slate-400">mmHg</span>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">sugar (Fasting)</label>
              <div class="relative">
                <input
                  type="number"
                  step="any"
                  placeholder="95"
                  value={sugarFasting}
                  onChange={(e) => setSugarFasting(e.target.value)}
                  class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-blue-500 font-medium"
                />
                <span class="absolute right-3 top-2.5 text-[10px] text-slate-400">mg/dL</span>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">sugar (Post Meal)</label>
              <div class="relative">
                <input
                  type="number"
                  step="any"
                  placeholder="140"
                  value={sugarPostMeal}
                  onChange={(e) => setSugarPostMeal(e.target.value)}
                  class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-blue-500 font-medium"
                />
                <span class="absolute right-3 top-2.5 text-[10px] text-slate-400">mg/dL</span>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Temp (°C)</label>
              <input
                type="number"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-blue-500 font-medium"
              />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Pulse (bpm)</label>
              <input
                type="number"
                value={heartRate}
                onChange={(e) => setHeartRate(e.target.value)}
                class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-blue-500 font-medium"
              />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">SpO2 (%)</label>
              <input
                type="number"
                value={spo2}
                onChange={(e) => setSpo2(e.target.value)}
                class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-blue-500 font-medium"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Current Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                placeholder="68.0"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-blue-500 font-medium"
              />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Sleep Hours</label>
              <input
                type="number"
                step="0.1"
                value={sleep}
                onChange={(e) => setSleep(e.target.value)}
                class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-blue-500 font-medium"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Mood Status</label>
              <select
                value={mood}
                onChange={(e: any) => setMood(e.target.value)}
                class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-blue-500 bg-white font-medium"
              >
                <option value="excellent">Excellent 🌟</option>
                <option value="good">Good 🙂</option>
                <option value="normal">Stable 😐</option>
                <option value="bad">Fatigued 🥱</option>
                <option value="critical">Severe distress 😰</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Exercise (Min)</label>
              <input
                type="number"
                value={exercise}
                onChange={(e) => setExercise(e.target.value)}
                class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-blue-500 font-medium"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Diagnostic Notes / Symptoms Felt</label>
            <textarea
              placeholder="Felt light-headed after standard meals..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              class="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-blue-500 font-medium"
            />
          </div>

          <button
            id="vitals_submit_btn"
            type="submit"
            disabled={isSubmitting}
            class="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition duration-150 flex items-center justify-center gap-2"
          >
            <Plus size={16} />
            {isSubmitting ? 'Recording telemetries...' : 'Save Patient Vitals'}
          </button>
        </form>
      </div>

      {/* Analytics & History Logs */}
      <div class="col-span-1 lg:col-span-7 space-y-6" id="vitals_analytics_logs">
        {/* Trend Graph */}
        <div class="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm" id="bp_trends_card">
          <h3 class="font-bold text-slate-900 mb-2">Blood Pressure Telemetry (7-Day Trend)</h3>
          <p class="text-xs text-slate-400 mb-4">Systolic vs Diastolic relative standard indexes</p>
          {renderBpTrendChart()}
        </div>

        {/* History Records List */}
        <div class="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm" id="vitals_history_card">
          <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
            <div>
              <h3 class="font-bold text-slate-900">Telemetry History Logs</h3>
              <p class="text-xs text-slate-400">Audit logs synced offline and online</p>
            </div>
            
            <input
              type="text"
              placeholder="Search by date/nodes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              class="px-3 py-1.5 border border-slate-200 rounded-xl text-xs w-full sm:w-48 focus:outline-blue-500"
            />
          </div>

          <div class="space-y-4 max-h-[360px] overflow-y-auto pr-1">
            {filteredVitals.map((rec) => {
              const bpStatus = rec.bpSystolic && rec.bpDiastolic ? getBpStatus(rec.bpSystolic, rec.bpDiastolic) : null;
              const sugarStatus = rec.bloodSugarFasting || rec.bloodSugarPostMeal ? getSugarStatus(rec.bloodSugarFasting, rec.bloodSugarPostMeal) : null;

              return (
                <div key={rec.id} class="p-4 border border-slate-100 rounded-2xl hover:bg-slate-50 transition" id={`vital_card_${rec.id}`}>
                  <div class="flex justify-between items-start mb-2">
                    <div>
                      <span class="text-xs font-bold text-slate-900 uppercase">{rec.date}</span>
                      <span class="text-[10px] text-slate-400 ml-2">
                        {new Date(rec.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    
                    <div class="flex items-center gap-2">
                      {!rec.isSynced && (
                        <span class="px-1.5 py-0.5 rounded text-[8px] font-extrabold bg-blue-50 text-blue-600 border border-blue-100 uppercase tracking-widest leading-none">
                          Local / SQLite
                        </span>
                      )}
                      <button
                        onClick={() => handleDelete(rec.id)}
                        class="p-1 hover:text-red-500 rounded-lg transition"
                        title="Delete log"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <div class="grid grid-cols-4 gap-2 mb-2">
                    {rec.bpSystolic && rec.bpDiastolic && (
                      <div class="p-2 bg-slate-50 rounded-xl">
                        <div class="text-[9px] font-bold text-slate-400 uppercase">Blood Pres.</div>
                        <div class="text-sm font-extrabold text-slate-800">{rec.bpSystolic}/{rec.bpDiastolic}</div>
                        <div class="text-[8px] text-slate-400">mmHg</div>
                      </div>
                    )}
                    {(rec.bloodSugarFasting || rec.bloodSugarPostMeal) && (
                      <div class="p-2 bg-slate-50 rounded-xl">
                        <div class="text-[9px] font-bold text-slate-400 uppercase">Sugar</div>
                        <div class="text-sm font-extrabold text-slate-800">
                          {rec.bloodSugarFasting ? `${rec.bloodSugarFasting} (F)` : `${rec.bloodSugarPostMeal} (P)`}
                        </div>
                        <div class="text-[8px] text-slate-400">mg/dL</div>
                      </div>
                    )}
                    {rec.heartRate && (
                      <div class="p-2 bg-slate-50 rounded-xl">
                        <div class="text-[9px] font-bold text-slate-400 uppercase">Heart Rate</div>
                        <div class="text-sm font-extrabold text-slate-800 flex items-center gap-1">
                          <Heart size={10} class="text-red-500 animate-pulse" />
                          {rec.heartRate}
                        </div>
                        <div class="text-[8px] text-slate-400">BPM</div>
                      </div>
                    )}
                    {rec.spo2 && (
                      <div class="p-2 bg-slate-50 rounded-xl">
                        <div class="text-[9px] font-bold text-slate-400 uppercase">Oxygen Sat.</div>
                        <div class="text-sm font-extrabold text-slate-800 flex items-center gap-1">
                          <Activity size={10} class="text-green-500" />
                          {rec.spo2}%
                        </div>
                        <div class="text-[8px] text-slate-400">SpO₂</div>
                      </div>
                    )}
                  </div>

                  {rec.notes && (
                    <div class="text-xs bg-amber-50/50 p-2 border border-amber-100/50 rounded-xl text-slate-600 font-medium italic mt-2">
                      💡 {rec.notes}
                    </div>
                  )}

                  {/* Badges indicators for diagnosis */}
                  <div class="flex flex-wrap gap-1.5 mt-2">
                    {bpStatus && (
                      <span class={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${bpStatus.bg}`}>
                        BP: {bpStatus.label}
                      </span>
                    )}
                    {sugarStatus && (
                      <span class={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${sugarStatus.bg}`}>
                        {sugarStatus.label}
                      </span>
                    )}
                    {rec.bodyTemperature && (
                      <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-purple-50 text-purple-700 border border-purple-100 flex items-center gap-1">
                        <Thermometer size={8} /> {rec.bodyTemperature}°C
                      </span>
                    )}
                    {rec.exerciseMinutes ? (
                      <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center gap-1">
                        <Dumbbell size={8} /> Worked out {rec.exerciseMinutes} min
                      </span>
                    ) : null}
                    {rec.waterIntake ? (
                      <span class="px-2 py-0.5 rounded-full text-[9px] font-bold bg-sky-50 text-sky-700 border border-sky-100 flex items-center gap-1">
                        <Droplet size={8} /> Drank {rec.waterIntake} ml
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}

            {filteredVitals.length === 0 && (
              <div class="p-8 text-center text-slate-400 text-sm">
                No matching records found. Let's record some above!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
