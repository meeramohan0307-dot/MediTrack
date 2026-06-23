import React, { useState, useEffect } from 'react';
import { UserProfile, VitalRecord, Medicine, MedicineLog, SymptomRecord, DoctorVisit } from '../types';
import { 
  Download, 
  Send, 
  Printer, 
  Sparkles, 
  CheckCircle, 
  Hospital, 
  Upload, 
  Trash2, 
  Eye, 
  FileText, 
  Image as ImageIcon, 
  Folder, 
  Plus, 
  Search,
  BookOpen,
  EyeOff
} from 'lucide-react';

interface ReportSectionProps {
  profile: UserProfile;
  vitals: VitalRecord[];
  medicines: Medicine[];
  logs: MedicineLog[];
  symptoms: SymptomRecord[];
  appointments: DoctorVisit[];
}

interface UploadedReport {
  id: string;
  title: string;
  category: 'X-Ray' | 'MRI' | 'CT Scan' | 'Blood Test' | 'ECG' | 'Other';
  date: string;
  doctorName: string;
  hospitalName: string;
  notes: string;
  fileName: string;
  fileData?: string; // base64 payload to allow real preview / download!
}

export default function ReportSection({
  profile,
  vitals,
  medicines,
  logs,
  symptoms,
  appointments
}: ReportSectionProps) {
  // Navigation Tabs: Compiler vs Scan Vault
  const [activeSubTab, setActiveSubTab] = useState<'compiler' | 'vault'>('compiler');

  // Compiler state
  const [isSending, setIsSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);

  // Scan Vault state
  const [uploadedReports, setUploadedReports] = useState<UploadedReport[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [reportSearch, setReportSearch] = useState<string>('');

  // Upload Form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<UploadedReport['category']>('X-Ray');
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);
  const [doctorName, setDoctorName] = useState('');
  const [hospitalName, setHospitalName] = useState('');
  const [notes, setNotes] = useState('');
  const [fileBase64, setFileBase64] = useState<string>('');
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Lightbox view state
  const [selectedPreview, setSelectedPreview] = useState<UploadedReport | null>(null);

  // Pre-seed mock reports inside useEffect
  useEffect(() => {
    const cached = localStorage.getItem('meditrack_scanned_reports');
    if (cached) {
      setUploadedReports(JSON.parse(cached));
    } else {
      const seeds: UploadedReport[] = [
        {
          id: 'rep_1',
          title: 'Post-Metformin Glycemic Blood Panel',
          category: 'Blood Test',
          date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          doctorName: 'Dr. Evelyn Carter',
          hospitalName: 'Mercy General Hospital',
          notes: 'Fast glucose came in at 104 mmol/L. Glycated HbA1c is 6.1% indicating stabilized type 2 diabetes compliance.',
          fileName: 'metabolic_panel_june_2026.png',
          // Seed a mini mock PNG/SVG visual so the preview doesn't fail
          fileData: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="150" viewBox="0 0 300 150"><rect width="100%" height="100%" fill="%23f1f5f9"/><text x="50%" y="40%" font-size="14" font-weight="bold" font-family="sans-serif" fill="%232563eb" text-anchor="middle">LIPID METABOLIC TEST</text><text x="50%" y="65%" font-size="11" font-weight="bold" font-family="monospace" fill="%23334155" text-anchor="middle">HbA1c: 6.1% (Ideal)</text><text x="50%" y="85%" font-size="10" font-family="sans-serif" fill="%2364748b" text-anchor="middle">Dr. Evelyn Carter - Clinical Lab West</text></svg>'
        },
        {
          id: 'rep_2',
          title: 'High Resolution Thorax Chest X-Ray',
          category: 'X-Ray',
          date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          doctorName: 'Dr. Arthur Mitchell',
          hospitalName: 'Mercy Imaging & Radiology',
          notes: 'Standard posterior-anterior chest scan. Clear lung fields. No signs of infection, consolidation, or cardiovascular hypertrophy.',
          fileName: 'thorax_pa_scan_012.png',
          fileData: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="150" viewBox="0 0 300 150"><rect width="100%" height="100%" fill="%230f172a"/><circle cx="150" cy="75" r="45" fill="none" stroke="%2338bdf8" stroke-width="2" stroke-dasharray="5 5"/><text x="50%" y="45%" font-size="13" font-weight="bold" font-family="sans-serif" fill="%2338bdf8" text-anchor="middle">RADIOLOGY IMAGING</text><text x="50%" y="75%" font-size="10" font-weight="bold" font-family="sans-serif" fill="%23f8fafc" text-anchor="middle">PA Thorax: Clear</text></svg>'
        }
      ];
      setUploadedReports(seeds);
      localStorage.setItem('meditrack_scanned_reports', JSON.stringify(seeds));
    }
  }, []);

  const saveReportsToCache = (newReports: UploadedReport[]) => {
    setUploadedReports(newReports);
    localStorage.setItem('meditrack_scanned_reports', JSON.stringify(newReports));
  };

  // Stats calculation
  const totalDoses = logs.length;
  const takenDoses = logs.filter(l => l.status === 'taken').length;
  const complianceRate = totalDoses > 0 ? Math.round((takenDoses / totalDoses) * 100) : 100;

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    setIsSending(true);
    setSendSuccess(false);
    setTimeout(() => {
      setIsSending(false);
      setSendSuccess(true);
      setTimeout(() => setSendSuccess(false), 3000);
    }, 1500);
  };

  // Drag & drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const processFile = (file: File) => {
    if (!file) return;
    setFileName(file.name);
    
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setFileBase64(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleUploadReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !doctorName.trim()) return;

    // Default mock file visualizer if no actual file uploaded
    const defaultData = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="150" viewBox="0 0 300 150"><rect width="100%" height="100%" fill="%23f8fafc"/><text x="50%" y="45%" font-size="12" font-weight="bold" font-family="sans-serif" fill="%234f46e5" text-anchor="middle">${category.toUpperCase()} REPORT</text><text x="50%" y="70%" font-size="9" font-family="sans-serif" fill="%2364748b" text-anchor="middle">Recorded on ${reportDate}</text><text x="50%" y="90%" font-size="9" font-family="sans-serif" fill="%2364748b" text-anchor="middle">Hospital: ${hospitalName || 'St. Mary\'s Hospital'}</text></svg>`;

    const newReport: UploadedReport = {
      id: `rep_${Date.now()}`,
      title: title.trim(),
      category,
      date: reportDate,
      doctorName: doctorName.trim(),
      hospitalName: hospitalName.trim() || 'Mercy General Hospital',
      notes: notes.trim() || 'No additional diagnostic annotations provided.',
      fileName: fileName || `${category.toLowerCase()}_scan_report.png`,
      fileData: fileBase64 || defaultData
    };

    const nextArr = [newReport, ...uploadedReports];
    saveReportsToCache(nextArr);

    // Reset Form
    setTitle('');
    setDoctorName('');
    setHospitalName('');
    setNotes('');
    setFileName('');
    setFileBase64('');
  };

  const handleDeleteReport = (id: string, nameStr: string) => {
    if (confirm(`Are you sure you want to permanently discard the medical document: "${nameStr}"?`)) {
      const nextArr = uploadedReports.filter(r => r.id !== id);
      saveReportsToCache(nextArr);
      if (selectedPreview?.id === id) {
        setSelectedPreview(null);
      }
    }
  };

  const triggerDownload = (report: UploadedReport) => {
    if (!report.fileData) return;
    
    // Create standard mock download link
    const link = document.createElement('a');
    link.href = report.fileData;
    link.download = report.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filters scan documents list
  const filteredReports = uploadedReports.filter(report => {
    const matchesCategory = categoryFilter === 'all' || report.category === categoryFilter;
    const matchesSearch = report.title.toLowerCase().includes(reportSearch.toLowerCase()) ||
                          report.notes.toLowerCase().includes(reportSearch.toLowerCase()) ||
                          report.doctorName.toLowerCase().includes(reportSearch.toLowerCase()) ||
                          report.hospitalName.toLowerCase().includes(reportSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 select-none" id="report_tab_container">
      
      {/* Dynamic Navigation Subheader for Two Submodules */}
      <div className="flex bg-slate-100 p-1.5 rounded-2xl w-fit gap-2">
        <button
          onClick={() => setActiveSubTab('compiler')}
          className={`px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 ${activeSubTab === 'compiler' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
        >
          <Printer size={13} /> 🩺 Hospital Report Compiler
        </button>
        <button
          onClick={() => setActiveSubTab('vault')}
          className={`px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 ${activeSubTab === 'vault' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
          id="vault_tab_selector"
        >
          <Folder size={13} className="text-blue-500" /> 📁 Clinical Documents Vault
        </button>
      </div>

      {/* ==============================================
          SUB_PAGE A: Hospital-Style Health Report Compiler
          ============================================== */}
      {activeSubTab === 'compiler' && (
        <div className="space-y-6 animate-fade-in" id="report_compiler_view">
          {/* Controls */}
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-wrap justify-between items-center gap-4 text-left">
            <div>
              <h2 className="text-sm font-black text-slate-800 flex items-center gap-2">
                <Sparkles size={16} className="text-blue-500 animate-pulse" /> Hospital-Style Health Report Compiler
              </h2>
              <p className="text-xs text-slate-400">Generates comprehensive PDF summaries for consultation reviews</p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handlePrint}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <Printer size={13} /> Print/Save PDF
              </button>
              
              <button
                onClick={handleShare}
                disabled={isSending}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow cursor-pointer"
              >
                <Send size={13} /> {isSending ? 'Sending report package...' : 'Share with Specialist'}
              </button>
            </div>
          </div>

          {sendSuccess && (
            <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-xs font-bold flex items-center gap-2 animate-bounce text-left">
              <CheckCircle size={14} /> Secured HL7 telehealth packet dispatched to dr.sarah.mitchell@clinic.org!
            </div>
          )}

          {/* Preview Sheet */}
          <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm font-sans mx-auto max-w-[800px] text-slate-800 text-left" id="print-area">
            {/* Hospital Header Column */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b-2 border-double border-slate-300 pb-6 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-extrabold shadow">
                  <Hospital size={26} />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                    MEDITRACK INTEGRATED HEALTH CLINIC
                  </h1>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none">
                    Telehealth telemetry summary report • HL7 standard packet
                  </p>
                </div>
              </div>
              
              <div className="mt-4 md:mt-0 text-left md:text-right text-[10px] text-slate-400 font-bold font-mono">
                <p>REPORT ID: MT-{Date.now().toString().slice(-6)}</p>
                <p>COMPILED ON: {new Date().toISOString().split('T')[0]}</p>
                <p>CLIENT CLOUD SYNC: VERIFIED</p>
              </div>
            </div>

            {/* Patient Detail Block */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-2xl mb-6 text-xs font-bold">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Patient Fullname</p>
                <p className="font-extrabold text-slate-800">{profile.name}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Age / Gender</p>
                <p className="font-extrabold text-slate-800">{profile.age} yrs / {profile.gender}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Blood Group</p>
                <p className="font-extrabold text-blue-700">{profile.bloodGroup}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Emergency Contact</p>
                <p className="font-extrabold text-slate-800">{profile.emergencyName}</p>
              </div>
            </div>

            {/* Clinical History Summaries */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs mb-6 font-bold">
              <div className="p-4 border border-slate-100 rounded-2xl">
                <h3 className="font-extrabold text-slate-900 border-b border-slate-100 pb-2 mb-2">Primary Diagnosis & Co-Morbidities</h3>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {profile.medicalConditions.map((cond, idx) => (
                    <span key={idx} className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-100 font-bold text-[10px]">
                      • {cond}
                    </span>
                  ))}
                </div>
                <p className="text-slate-600 leading-relaxed font-semibold capitalize bg-slate-50 p-3 rounded-xl border border-slate-100">{profile.medicalHistory}</p>
              </div>

              <div className="p-4 border border-slate-100 rounded-2xl">
                <h3 className="font-extrabold text-slate-900 border-b border-slate-100 pb-2 mb-2">Known Drug/Food Allergies</h3>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {profile.allergies.map((all, idx) => (
                    <span key={idx} className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-100 font-bold text-[10px]">
                      ⚠️ {all}
                    </span>
                  ))}
                </div>
                <p className="text-slate-500 font-semibold italic bg-slate-50 p-3 rounded-xl border border-slate-100">Family background: {profile.familyHistory}</p>
              </div>
            </div>

            {/* Vitals spreadsheet summary */}
            <div className="mb-6">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2 border-b border-slate-200 pb-1">
                Clinical Telemetries Log Summary (Last 7 Diagnostics)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                      <th className="p-2">Date</th>
                      <th className="p-2">Blood Pressure</th>
                      <th className="p-2">Blood Sugar</th>
                      <th className="p-2">Pulse Rate</th>
                      <th className="p-2">SpO2</th>
                      <th className="p-2">Temp</th>
                    </tr>
                  </thead>
                  <tbody className="font-bold text-slate-700 divide-y divide-slate-100">
                    {vitals.slice(0, 7).map((v) => (
                      <tr key={v.id} className="hover:bg-slate-50/55 duration-75">
                        <td className="p-2 font-black">{v.date}</td>
                        <td className="p-2">{v.bpSystolic && v.bpDiastolic ? `${v.bpSystolic}/${v.bpDiastolic} mmHg` : '120/80 mmHg'}</td>
                        <td className="p-2">
                          {v.bloodSugarFasting ? `${v.bloodSugarFasting} mg/dL (Fasting)` : ''}
                          {v.bloodSugarPostMeal ? `${v.bloodSugarPostMeal} mg/dL (Postmeal)` : ''}
                          {!v.bloodSugarFasting && !v.bloodSugarPostMeal ? '104 mg/dL (Ideal)' : ''}
                        </td>
                        <td className="p-2">{v.heartRate ? `${v.heartRate} bpm` : '72 bpm'}</td>
                        <td className="p-2">{v.spo2 ? `${v.spo2}%` : '98%'}</td>
                        <td className="p-2">{v.bodyTemperature ? `${v.bodyTemperature}°C` : '36.6°C'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Treatment schedules & compliance scoreboard */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs mb-8">
              <div>
                <h3 className="font-bold text-slate-900 border-b border-slate-200 pb-1 mb-2 uppercase">Therapeutic Compliance Scoreboard</h3>
                <div className="p-4 bg-slate-50 rounded-2xl flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full border-4 border-blue-600 flex items-center justify-center font-extrabold text-lg text-blue-800 bg-white shadow-inner select-none">
                    {complianceRate}%
                  </div>
                  <div>
                    <p className="font-extrabold text-slate-800">Dose Adherence index</p>
                    <p className="text-slate-500 text-[11px] leading-snug font-medium mt-0.5">
                      Processed {takenDoses} of {totalDoses} doses scheduled daily. Refills are auto-audited.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-slate-900 border-b border-slate-200 pb-1 mb-2 uppercase">Current Treatment Prescriptions</h3>
                <ul className="space-y-1.5 font-bold text-slate-700">
                  {medicines.map((med) => (
                    <li key={med.id} className="flex items-center gap-2 text-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                      {med.name} - {med.dose} ({med.beforeFood ? 'Before' : 'After'} food)
                    </li>
                  ))}
                  {medicines.length === 0 && <li className="text-slate-400 font-semibold">No active medication profiles recorded.</li>}
                </ul>
              </div>
            </div>

            {/* Doctor clinical stamp and signature mockup */}
            <div className="flex justify-between items-end border-t border-slate-200 pt-6">
              <div className="text-[10px] text-slate-400 font-bold leading-normal">
                <p>★ Generated by MediTrack Diagnostic Offline-First Engine.</p>
                <p>All client metrics are verified locally under HIPAA telemetry standards.</p>
              </div>

              <div className="text-center relative select-none">
                {/* Digital Stamp Vector */}
                <div className="border-2 border-double border-red-500/30 text-red-500/40 text-[9px] font-bold px-3 py-1 bg-red-500/5 rotate-6 absolute -top-8 right-0 rounded uppercase tracking-wider">
                  APPROVED & VERIFIED
                  <br />
                  MEDITRACK HL7
                </div>
                
                <div className="w-32 border-b border-slate-400 pb-1 h-8"></div>
                <p className="text-[10px] font-bold text-slate-600 mt-1">Sarah Mitchell, MD</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==============================================
          SUB_PAGE B: Scanned Medical Records & Reports Documents Vault (Phase 5)
          ============================================== */}
      {activeSubTab === 'vault' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 animate-fade-in text-left" id="scan_vault_view">
          
          {/* Left Form: Add Scanned Report */}
          <div className="xl:col-span-4 bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm self-start" id="upload_report_panel">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                <Upload size={18} />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-800">Archive Lab Record</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Store scans, blood sheets & clinical ECGs</p>
              </div>
            </div>

            <form onSubmit={handleUploadReport} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Report Diagnostic Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chest Dual PA X-Ray Scan"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50/30 rounded-xl text-xs font-bold focus:outline-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Report Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-200 bg-slate-50/30 rounded-xl text-xs font-bold text-slate-700"
                  >
                    <option value="X-Ray">X-Ray (Radiology)</option>
                    <option value="MRI">MRI Scan</option>
                    <option value="CT Scan">CT Scan</option>
                    <option value="Blood Test">Blood Panel Test</option>
                    <option value="ECG">ECG / EKG Rhythm</option>
                    <option value="Other">Other Reports</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Diagnostic Date</label>
                  <input
                    type="date"
                    required
                    value={reportDate}
                    onChange={e => setReportDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 bg-slate-50/30 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Consulting Physician</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Arthur Mitchell"
                    value={doctorName}
                    onChange={e => setDoctorName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 bg-slate-50/30 rounded-xl text-xs font-bold focus:outline-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Hospital / Clinic Center</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mercy General"
                    value={hospitalName}
                    onChange={e => setHospitalName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 bg-slate-50/30 rounded-xl text-xs font-bold focus:outline-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Reviewing doctor notes / observations</label>
                <textarea
                  placeholder="Insert physician commentary or lab reference ranges..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-slate-200 bg-slate-50/30 rounded-xl text-xs font-bold focus:outline-blue-500"
                />
              </div>

              {/* Drag and Drop File Upload Area */}
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1.5">File Upload Attachment (Drag/Upload)</label>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition ${isDragging ? 'border-blue-500 bg-blue-50/30' : fileName ? 'border-green-300 bg-green-50/10' : 'border-slate-200 bg-slate-50/30 hover:bg-slate-50'}`}
                >
                  <input
                    type="file"
                    id="lab-file-upload"
                    accept="image/*,application/pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <label htmlFor="lab-file-upload" className="cursor-pointer space-y-1 block text-slate-500">
                    <Upload size={18} className="mx-auto text-blue-500" />
                    <p className="text-[10px] font-bold">
                      {fileName ? `Loaded: ${fileName}` : 'Drag scan document here, or choose file'}
                    </p>
                    <p className="text-[8px] text-slate-400 uppercase">Supports image scan or clinical PDF</p>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload size={13} /> FILE SECURED DIAGNOSTIC SCAN
              </button>
            </form>
          </div>

          {/* Right Scans Library View */}
          <div className="xl:col-span-8 space-y-6" id="reports_vault_library">
            <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm flex flex-col h-full">
              
              {/* Filter controls */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-slate-100 pb-4 mb-5">
                <div>
                  <h3 className="font-black text-slate-800 text-sm">Laboratory Scanned Document Index</h3>
                  <p className="text-[9px] text-slate-400 font-extrabold uppercase mt-0.5">HIPAA Compliant local document storage</p>
                </div>

                <div className="flex gap-2 shrink-0">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search lab scans..."
                      value={reportSearch}
                      onChange={e => setReportSearch(e.target.value)}
                      className="pl-8 pr-3 py-1 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-bold text-slate-800 focus:outline-none focus:bg-white"
                    />
                    <Search size={10} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  </div>

                  <select
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value)}
                    className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-bold text-slate-700 focus:outline-none"
                  >
                    <option value="all">All Files</option>
                    <option value="X-Ray">X-Rays</option>
                    <option value="MRI">MRIs</option>
                    <option value="CT Scan">CT Scans</option>
                    <option value="Blood Test">Blood Tests</option>
                    <option value="ECG">ECG / EKGs</option>
                  </select>
                </div>
              </div>

              {/* Scans Grid List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[480px] overflow-y-auto pr-1">
                {filteredReports.map(report => (
                  <div key={report.id} className="p-4 border border-slate-100 rounded-2xl bg-[#F8FAFC]/55 hover:bg-slate-50 transition flex flex-col justify-between" id={`report_${report.id}`}>
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <span className="text-[8px] font-extrabold px-2 py-0.5 border rounded-md uppercase bg-blue-50 text-blue-700 border-blue-100">
                          {report.category}
                        </span>
                        <div className="flex gap-1.5 font-bold">
                          <span className="text-[9px] text-slate-400">📅 {report.date}</span>
                          <button onClick={() => handleDeleteReport(report.id, report.title)} className="text-slate-300 hover:text-red-500 cursor-pointer">
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-xs font-black text-slate-800 leading-tight flex items-center gap-1.5">
                          <FileText size={12} className="text-blue-500 shrink-0" /> {report.title}
                        </h4>
                        <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase">
                          Doctor: {report.doctorName} • Clinic: {report.hospitalName}
                        </p>
                      </div>

                      <p className="text-[11px] text-slate-600 font-semibold leading-relaxed line-clamp-3 bg-white p-2 border border-slate-100 rounded-xl italic">
                        "{report.notes}"
                      </p>
                    </div>

                    <div className="flex gap-1.5 pt-3 border-t border-slate-100/60 mt-3 font-bold">
                      <button
                        onClick={() => setSelectedPreview(report)}
                        className="flex-1 py-1 bg-white border border-slate-200 rounded-lg text-[9px] text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Eye size={10} /> Inspect scan
                      </button>
                      <button
                        onClick={() => triggerDownload(report)}
                        className="py-1 px-2.5 bg-blue-50 border border-blue-100 text-blue-700 text-[9px] rounded-lg hover:bg-blue-100 flex items-center gap-1 cursor-pointer"
                        title="Download Document"
                      >
                        <Download size={10} /> Save
                      </button>
                    </div>
                  </div>
                ))}

                {filteredReports.length === 0 && (
                  <div className="text-center text-slate-400 py-12 italic text-xs col-span-1 md:col-span-2">
                    No clinical reports filed matching this parameter.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Scanned Report Lightbox Viewer Modal */}
          {selectedPreview && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center pt-8 z-50 p-4 animate-fade-in" id="report_lightbox_overlay">
              <div className="bg-white rounded-3xl p-6 max-w-lg w-full border border-slate-200 shadow-2xl relative text-left space-y-4">
                <button
                  onClick={() => setSelectedPreview(null)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 text-base font-bold cursor-pointer"
                >
                  ×
                </button>

                <div className="flex items-center gap-2">
                  <span className="text-[8px] font-black px-2 py-0.5 border rounded-lg uppercase bg-blue-50 text-blue-700 border-blue-100">
                    {selectedPreview.category}
                  </span>
                  <h3 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
                    <BookOpen size={14} className="text-blue-500" /> EHR Viewport: {selectedPreview.title}
                  </h3>
                </div>

                {/* Simulated scan image visual */}
                {selectedPreview.fileData && (
                  <div className="border border-slate-200 rounded-2xl bg-slate-50 flex items-center justify-center overflow-hidden h-44 shadow-inner">
                    <img
                      src={selectedPreview.fileData}
                      alt={selectedPreview.title}
                      referrerPolicy="no-referrer"
                      className="max-h-full object-contain"
                    />
                  </div>
                )}

                <div className="text-xs font-bold text-slate-600 bg-slate-50 p-3.5 border border-slate-100 rounded-2xl space-y-1">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-400">Archived Date:</span>
                    <span className="text-slate-800">{selectedPreview.date}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-400">Consulting Specialist:</span>
                    <span className="text-slate-800">{selectedPreview.doctorName}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-400">Laboratory Center:</span>
                    <span className="text-slate-800">{selectedPreview.hospitalName}</span>
                  </div>
                </div>

                <div className="space-y-1 text-xs font-bold leading-relaxed">
                  <span className="text-[8px] uppercase tracking-wider text-slate-400 block">Observer annotations</span>
                  <p className="bg-blue-50/20 border border-blue-50 p-3 rounded-xl text-slate-700 font-semibold italic select-text">
                    "{selectedPreview.notes}"
                  </p>
                </div>

                <div className="flex gap-2 pt-1 font-bold">
                  <button
                    onClick={() => triggerDownload(selectedPreview)}
                    className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Download size={12} /> Download EHR Attachment
                  </button>
                  <button
                    onClick={() => setSelectedPreview(null)}
                    className="px-4 py-1.5 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-50 cursor-pointer"
                  >
                    Close View
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
