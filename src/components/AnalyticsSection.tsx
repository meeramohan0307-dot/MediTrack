import React, { useState } from 'react';
import { VitalRecord, Medicine, MedicineLog, DoctorVisit } from '../types';
import { 
  Heart, 
  Activity, 
  TrendingUp, 
  Calendar, 
  Layers, 
  CheckCircle, 
  X, 
  Filter, 
  Sliders, 
  Plus, 
  User, 
  MapPin, 
  Sparkles,
  Droplet,
  Dumbbell
} from 'lucide-react';

interface AnalyticsSectionProps {
  vitals: VitalRecord[];
  medicines: Medicine[];
  logs: MedicineLog[];
  appointments: DoctorVisit[];
}

export default function AnalyticsSection({ vitals, medicines, logs, appointments }: AnalyticsSectionProps) {
  // Tooltip tracking state
  const [hoveredPoint, setHoveredPoint] = useState<{
    x: number;
    y: number;
    title: string;
    value: string;
    date: string;
  } | null>(null);

  // Sorting vitals chronologically (oldest first) for trend visualization
  const cronVitals = [...vitals].reverse();
  const recentVitals = cronVitals.slice(-8); // display last 8 readings

  // Calculate statistics
  const totalDoses = logs.length;
  const takenDoses = logs.filter(l => l.status === 'taken').length;
  const skippedDoses = logs.filter(l => l.status === 'skipped').length;
  const complianceRate = totalDoses > 0 ? Math.round((takenDoses / totalDoses) * 100) : 100;

  // Appointment counts
  const apptStats = {
    Scheduled: appointments.filter(a => a.status === 'Scheduled' || !a.status).length,
    Completed: appointments.filter(a => a.status === 'Completed').length,
    Cancelled: appointments.filter(a => a.status === 'Cancelled').length,
    Pending: appointments.filter(a => a.status === 'Pending').length,
  };

  // Average Vital Indicators
  const avgVitals = {
    heartRate: recentVitals.length > 0 
      ? Math.round(recentVitals.reduce((acc, curr) => acc + (curr.heartRate || 72), 0) / recentVitals.length)
      : 72,
    spo2: recentVitals.length > 0
      ? Math.round(recentVitals.reduce((acc, curr) => acc + (curr.spo2 || 98), 0) / recentVitals.length)
      : 98,
    sleep: recentVitals.length > 0
      ? (recentVitals.reduce((acc, curr) => acc + (curr.sleepHours || 8), 0) / recentVitals.length).toFixed(1)
      : '7.5',
    water: recentVitals.length > 0
      ? Math.round(recentVitals.reduce((acc, curr) => acc + (curr.waterIntake || 2000), 0) / recentVitals.length)
      : 2100,
    exercise: recentVitals.length > 0
      ? Math.round(recentVitals.reduce((acc, curr) => acc + (curr.exerciseMinutes || 30), 0) / recentVitals.length)
      : 30,
  };

  // SVG dimensions for consistent chart drawing
  const width = 450;
  const height = 150;
  const padding = 30;

  // Render 1: BLOOD PRESSURE TREND (Double line chart)
  const drawBpChart = () => {
    if (recentVitals.length < 2) {
      return (
        <div className="h-32 flex items-center justify-center text-slate-400 italic text-xs">
          Not enough biometric reads to render dynamic blood trend...
        </div>
      );
    }

    const sysValues = recentVitals.map(v => v.bpSystolic || 120);
    const diaValues = recentVitals.map(v => v.bpDiastolic || 80);
    const minVal = Math.min(...diaValues, 60) - 10;
    const maxVal = Math.max(...sysValues, 140) + 15;
    const range = maxVal - minVal;

    const getX = (idx: number) => padding + (idx * (width - padding * 2)) / (recentVitals.length - 1);
    const getY = (val: number) => height - padding - ((val - minVal) * (height - padding * 2)) / range;

    let sysPath = '';
    let diaPath = '';

    recentVitals.forEach((v, idx) => {
      const x = getX(idx);
      const ySys = getY(v.bpSystolic || 120);
      const yDia = getY(v.bpDiastolic || 80);
      sysPath += `${idx === 0 ? 'M' : 'L'} ${x} ${ySys}`;
      diaPath += `${idx === 0 ? 'M' : 'L'} ${x} ${yDia}`;
    });

    return (
      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
          {/* Grid Guideline */}
          <line x1={padding} y1={getY(120)} x2={width - padding} y2={getY(120)} stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4,4" />
          <line x1={padding} y1={getY(80)} x2={width - padding} y2={getY(80)} stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4,4" />
          
          <text x={width - 50} y={getY(120) - 4} className="text-[7px] font-black fill-red-400">120 sys</text>
          <text x={width - 50} y={getY(80) - 4} className="text-[7px] font-black fill-blue-400">80 dia</text>

          {/* Double Lines */}
          <path d={sysPath} fill="none" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d={diaPath} fill="none" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Interactive Nodes */}
          {recentVitals.map((v, idx) => {
            const x = getX(idx);
            const ySys = getY(v.bpSystolic || 120);
            const yDia = getY(v.bpDiastolic || 80);

            return (
              <g key={v.id}>
                {/* Systolic Circle tooltip */}
                <circle 
                  cx={x} 
                  cy={ySys} 
                  r="4" 
                  className="fill-red-500 stroke-white stroke-2 cursor-pointer hover:r-6 hover:fill-red-600 transition-all"
                  onMouseEnter={(e) => setHoveredPoint({
                    x: x,
                    y: ySys - 30,
                    title: 'Systolic Level',
                    value: `${v.bpSystolic} mmHg`,
                    date: v.date
                  })}
                  onMouseLeave={() => setHoveredPoint(null)}
                />

                {/* Diastolic Circle tooltip */}
                <circle 
                  cx={x} 
                  cy={yDia} 
                  r="4" 
                  className="fill-blue-500 stroke-white stroke-2 cursor-pointer hover:r-6 hover:fill-blue-600 transition-all"
                  onMouseEnter={() => setHoveredPoint({
                    x: x,
                    y: yDia - 30,
                    title: 'Diastolic Level',
                    value: `${v.bpDiastolic} mmHg`,
                    date: v.date
                  })}
                  onMouseLeave={() => setHoveredPoint(null)}
                />
                
                {/* Bottom Dates */}
                <text x={x} y={height - 8} className="text-[7px] font-black fill-slate-400" textAnchor="middle">
                  {v.date.split('-')[2]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  // Render 2: BLOOD SUGAR LEVELS FASTING / POSTMEAL
  const drawSugarChart = () => {
    if (recentVitals.length < 2) {
      return (
        <div className="h-32 flex items-center justify-center text-slate-400 italic text-xs">
          Awaiting fasting blood sugar tests...
        </div>
      );
    }

    const sugarFasts = recentVitals.map(v => v.bloodSugarFasting || 95);
    const maxVal = Math.max(...sugarFasts, 140) + 15;
    const minVal = 60;
    const range = maxVal - minVal;

    const getX = (idx: number) => padding + (idx * (width - padding * 2)) / (recentVitals.length - 1);
    const getY = (val: number) => height - padding - ((val - minVal) * (height - padding * 2)) / range;

    let path = '';
    recentVitals.forEach((v, idx) => {
      const x = getX(idx);
      const y = getY(v.bloodSugarFasting || 95);
      path += `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
    });

    return (
      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
          <line x1={padding} y1={getY(100)} x2={width - padding} y2={getY(100)} stroke="#f1f5f9" strokeWidth="1" strokeDasharray="3,3" />
          <text x={width - 45} y={getY(100) - 4} className="text-[7px] font-black fill-green-400">100 mg/dL</text>

          {/* Area fill */}
          <path d={`${path} L ${getX(recentVitals.length - 1)} ${height - padding} L ${getX(0)} ${height - padding} Z`} fill="url(#sugar-grad)" opacity="0.15" />
          
          {/* Main trend line */}
          <path d={path} fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />

          {/* Gradient definition */}
          <defs>
            <linearGradient id="sugar-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </linearGradient>
          </defs>

          {recentVitals.map((v, idx) => {
            const x = getX(idx);
            const val = v.bloodSugarFasting || 95;
            const y = getY(val);

            return (
              <g key={v.id}>
                <circle 
                  cx={x} 
                  cy={y} 
                  r="4" 
                  className="fill-green-500 stroke-white stroke-2 cursor-pointer hover:r-6"
                  onMouseEnter={() => setHoveredPoint({
                    x: x,
                    y: y - 30,
                    title: 'Fasting Sugar',
                    value: `${val} mg/dL`,
                    date: v.date
                  })}
                  onMouseLeave={() => setHoveredPoint(null)}
                />
                <text x={x} y={height - 8} className="text-[7px] font-black fill-slate-400" textAnchor="middle">
                  {v.date.split('-')[2]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  // Render 3: WEIGHT & BMI HISTORICS
  const drawWeightBmiChart = () => {
    // Simulated weight values starting from profile weight
    const initialW = recentVitals[0]?.weight || 78;
    const weightTrend = recentVitals.map((v, i) => v.weight || (initialW - (i % 3) * 0.4 + (i % 2) * 0.2));

    const minW = Math.min(...weightTrend) - 2;
    const maxW = Math.max(...weightTrend) + 2;
    const range = maxW - minW;

    const getX = (idx: number) => padding + (idx * (width - padding * 2)) / (recentVitals.length - 1);
    const getY = (val: number) => height - padding - ((val - minW) * (height - padding * 2)) / range;

    let path = '';
    weightTrend.forEach((w, idx) => {
      const x = getX(idx);
      const y = getY(w);
      path += `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
    });

    return (
      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
          {/* Curved smooth line */}
          <path d={path} fill="none" stroke="#6366F1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {weightTrend.map((w, idx) => {
            const x = getX(idx);
            const y = getY(w);
            const dateStr = recentVitals[idx]?.date || 'Date N/A';

            return (
              <g key={idx}>
                <circle 
                  cx={x} 
                  cy={y} 
                  r="4" 
                  className="fill-indigo-500 stroke-white stroke-2 cursor-pointer hover:r-6"
                  onMouseEnter={() => setHoveredPoint({
                    x: x,
                    y: y - 30,
                    title: 'Weight Read',
                    value: `${w.toFixed(1)} kg`,
                    date: dateStr
                  })}
                  onMouseLeave={() => setHoveredPoint(null)}
                />
                <text x={x} y={height - 8} className="text-[7px] font-black fill-slate-400" textAnchor="middle">
                  {dateStr.split('-')[2]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  // Render 4: LIFESTYLE PARAMETERS (Sleep hours vs target)
  const drawLifestyleWaterChart = () => {
    const sleepTrend = recentVitals.map(v => v.sleepHours || 7.5);
    const getX = (idx: number) => padding + (idx * (width - padding * 2)) / (recentVitals.length - 1);
    // Sleep is normal scale 0 - 12 hours
    const getY = (hrs: number) => height - padding - (hrs * (height - padding * 2)) / 12;

    let path = '';
    sleepTrend.forEach((h, idx) => {
      const x = getX(idx);
      const y = getY(h);
      path += `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
    });

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
        {/* Baseline target 8h */}
        <line x1={padding} y1={getY(8)} x2={width - padding} y2={getY(8)} stroke="#cbd5e1" strokeDasharray="3,3" />
        <text x={width - 55} y={getY(8) - 3} className="text-[7px] font-black fill-slate-400">8h Target</text>

        <path d={path} fill="none" stroke="#F59E0B" strokeWidth="2.5" />

        {sleepTrend.map((h, idx) => {
          const x = getX(idx);
          const y = getY(h);
          const dStr = recentVitals[idx]?.date || 'Date';

          return (
            <g key={idx}>
              <circle 
                cx={x} 
                cy={y} 
                r="3.5" 
                className="fill-amber-500 stroke-white stroke-2 cursor-pointer"
                onMouseEnter={() => setHoveredPoint({
                  x: x,
                  y: y - 30,
                  title: 'Sleep Record',
                  value: `${h} hours`,
                  date: dStr
                })}
                onMouseLeave={() => setHoveredPoint(null)}
              />
              <text x={x} y={height - 8} className="text-[7px] font-black fill-slate-400" textAnchor="middle">
                {dStr.split('-')[2]}
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  return (
    <div className="space-y-6 select-none" id="analytics_metrics_view">

      {/* Overview stats highlights */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-left" id="analytics_highlights_row">
        
        {/* Compliance */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <span className="text-[8px] font-black uppercase text-slate-400 tracking-wider">Meds Adherence Rate</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-slate-800">{complianceRate}%</span>
            <span className="text-green-500 text-[10px] font-bold">compliance</span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${complianceRate}%` }} />
          </div>
          <p className="text-[9px] text-slate-400 font-bold mt-2 uppercase tracking-wide">
            Processed {takenDoses} of {totalDoses} doses
          </p>
        </div>

        {/* Pulse */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <span className="text-[8px] font-black uppercase text-slate-400 tracking-wider">Average Heart Rate</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-slate-800">{avgVitals.heartRate}</span>
            <span className="text-slate-400 text-xs italic">bpm</span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-red-500 rounded-full" style={{ width: `${(avgVitals.heartRate / 120) * 100}%` }} />
          </div>
          <p className="text-[9px] text-slate-400 font-bold mt-2 uppercase tracking-wide">
            Min 60 - Ideal range: {avgVitals.heartRate}
          </p>
        </div>

        {/* Sleeptime */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <span className="text-[8px] font-black uppercase text-slate-400 tracking-wider">Avg Deep Sleep</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-slate-800">{avgVitals.sleep}</span>
            <span className="text-slate-400 text-xs italic">hrs</span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-amber-500 rounded-full" style={{ width: `${(parseFloat(avgVitals.sleep) / 10) * 100}%` }} />
          </div>
          <p className="text-[9px] text-slate-400 font-bold mt-2 uppercase tracking-wide">
            Daily rest target 8h
          </p>
        </div>

        {/* Hydration */}
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
          <span className="text-[8px] font-black uppercase text-slate-400 tracking-wider">Average Hydration</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-slate-800">{(avgVitals.water / 1000).toFixed(1)}</span>
            <span className="text-slate-400 text-xs italic">L/day</span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full" style={{ width: `${(avgVitals.water / 3000) * 100}%` }} />
          </div>
          <p className="text-[9px] text-slate-400 font-bold mt-2 uppercase tracking-wide flex items-center gap-0.5">
            <Droplet size={8} className="text-blue-500" /> Goal: 2.5 Liters daily
          </p>
        </div>
      </div>

      {/* Main Charts Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
        
        {/* BP Line trend card */}
        <div className="bg-white p-5 rounded-[24px] border border-slate-100 shadow-sm" id="analytics_bp_grid">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Clinical BP Line Telemetries</h4>
              <span className="text-xs font-extrabold text-slate-800">Systolic & Diastolic mmHg trends</span>
            </div>
            <span className="flex items-center gap-1 text-[8px] font-black text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded uppercase">
              <Heart size={8} className="animate-pulse" /> Live Telemetry
            </span>
          </div>
          {drawBpChart()}
        </div>

        {/* Blood Sugar trend card */}
        <div className="bg-white p-5 rounded-[24px] border border-slate-100 shadow-sm" id="analytics_sugar_grid">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Fasting Blood Glycemia</h4>
              <span className="text-xs font-extrabold text-slate-800">Glucose level (mg/dL) history range</span>
            </div>
            <span className="text-[8px] font-black bg-green-50 text-green-700 border border-green-100 px-2 py-0.5 rounded uppercase">
              STABILIZED RANGE
            </span>
          </div>
          {drawSugarChart()}
        </div>

        {/* Weights & BMI tracking */}
        <div className="bg-white p-5 rounded-[24px] border border-slate-100 shadow-sm" id="analytics_weight_grid">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Weight & BMI Telemetries</h4>
              <span className="text-xs font-extrabold text-slate-800">Weight metrics tracking curve</span>
            </div>
            <span className="text-[8px] font-black bg-purple-50 text-purple-700 border border-purple-100 px-2 py-0.5 rounded uppercase">
              Target: 75 kg
            </span>
          </div>
          {drawWeightBmiChart()}
        </div>

        {/* Sleep and target tracking */}
        <div className="bg-white p-5 rounded-[24px] border border-slate-100 shadow-sm" id="analytics_lifestyle_grid">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Diurnal Rest Durations</h4>
              <span className="text-xs font-extrabold text-slate-800">Sleep efficiency hours tracking</span>
            </div>
            <span className="text-[8px] font-black bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded uppercase">
              HYPNOGRAM DATA
            </span>
          </div>
          {drawLifestyleWaterChart()}
        </div>
      </div>

      {/* Appointment breakdown & Exercise tracking */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
        
        {/* Clinician visits statuses */}
        <div className="bg-white p-5 rounded-[24px] border border-slate-100 shadow-sm" id="analytics_appt_stats_card">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-4">Doctor Consultation Ratios</h4>
          <div className="grid grid-cols-4 gap-2.5">
            <div className="p-3 bg-blue-50 border border-blue-100 rounded-2xl text-center">
              <span className="text-[10px] font-bold text-blue-700 uppercase">Queue</span>
              <p className="text-xl font-black text-blue-900 mt-1">{apptStats.Scheduled}</p>
            </div>
            <div className="p-3 bg-green-50 border border-green-100 rounded-2xl text-center">
              <span className="text-[10px] font-bold text-green-700 uppercase">Done</span>
              <p className="text-xl font-black text-green-900 mt-1">{apptStats.Completed}</p>
            </div>
            <div className="p-3 bg-red-50 border border-red-100 rounded-2xl text-center">
              <span className="text-[10px] font-bold text-red-700 uppercase">Void</span>
              <p className="text-xl font-black text-red-900 mt-1">{apptStats.Cancelled}</p>
            </div>
            <div className="p-3 bg-amber-50 border border-amber-100 rounded-2xl text-center">
              <span className="text-[10px] font-bold text-amber-700 uppercase">Pending</span>
              <p className="text-xl font-black text-amber-900 mt-1">{apptStats.Pending}</p>
            </div>
          </div>
          <p className="text-[10px] text-slate-400 mt-4.5 font-bold uppercase text-center leading-normal">
            Total of {appointments.length} historical consultations logged inside EHR client
          </p>
        </div>

        {/* Monthly Core Activity bar indicators */}
        <div className="bg-white p-5 rounded-[24px] border border-slate-100 shadow-sm text-left">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3 block">Daily Active Cardio Minutes</h4>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between items-center text-xs font-bold leading-normal mb-1">
                <span className="text-slate-600 flex items-center gap-1"><Dumbbell size={11} className="text-slate-400" /> Avg Workout Minutes</span>
                <span className="text-indigo-600">{avgVitals.exercise} min / day</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${Math.min(100, (avgVitals.exercise / 60) * 100)}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center text-xs font-bold leading-normal mb-1">
                <span className="text-slate-600 flex items-center gap-1"><Droplet size={11} className="text-slate-400" /> Water Intake compliance</span>
                <span className="text-blue-600">{avgVitals.water} mL / day</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.min(100, (avgVitals.water / 3000) * 100)}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Hover Tooltip overlay */}
      {hoveredPoint && (
        <div 
          className="absolute bg-slate-900/90 text-white rounded-xl p-2.5 text-[10px] shadow-2xl pointer-events-none z-50 border border-slate-700/60 animate-fade-in font-bold leading-tight"
          style={{
            left: `${hoveredPoint.x + 35}px`,
            top: `${hoveredPoint.y + 400}px` // Normalized offset for relative overlay positioning
          }}
        >
          <span className="text-slate-400 uppercase text-[8px] block tracking-wide">{hoveredPoint.title}</span>
          <p className="text-sm font-black mt-0.5">{hoveredPoint.value}</p>
          <p className="text-[8px] text-slate-400 whitespace-nowrap mt-1 leading-none">Logged: {hoveredPoint.date}</p>
        </div>
      )}

    </div>
  );
}
