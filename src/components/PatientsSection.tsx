import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  User, 
  Phone, 
  Mail, 
  FileText, 
  ShieldCheck, 
  Activity, 
  Droplet, 
  Calendar, 
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Stethoscope
} from 'lucide-react';
import { UserProfile } from '../types';

// Mock Patient Directory
const MOCK_PATIENTS: (UserProfile & { dob: string; insurance: string; lastVisit: string })[] = [
  {
    id: 'usr_1',
    name: 'Sarah Jenkins',
    age: 42,
    gender: 'Female',
    bloodGroup: 'A-positive (A+)',
    height: 165,
    weight: 68,
    medicalConditions: ['Hypertension', 'Type 2 Diabetes'],
    allergies: ['Penicillin', 'Peanuts'],
    emergencyName: 'Mark Jenkins',
    emergencyPhone: '+1 (555) 765-4321',
    emergencyEmail: 'mark.jenkins@example.com',
    phoneNumber: '+1 (555) 123-4567',
    email: 'sarah.jenkins@example.com',
    medicalHistory: 'Diagnosed with Hypertension in 2021. Managed via Lisinopril. Diagnosed with Type 2 Diabetes in 2023. Restless sleep occasionally.',
    familyHistory: 'Maternal side: Diabetes. Paternal side: Cardiovascular disease (Myocardial Infarction at age 58).',
    currentMedications: ['Metformin 500mg', 'Lisinopril 10mg'],
    dob: '1984-03-12',
    insurance: 'Blue Cross Standard #BC42901',
    lastVisit: '2026-06-09'
  },
  {
    id: 'pat_2',
    name: 'John Doe',
    age: 55,
    gender: 'Male',
    bloodGroup: 'O-positive (O+)',
    height: 180,
    weight: 85,
    medicalConditions: ['Asthma', 'Hypercholesterolemia'],
    allergies: ['Sulfa drugs'],
    emergencyName: 'Jane Doe',
    emergencyPhone: '+1 (555) 987-6543',
    emergencyEmail: 'jane.doe@example.com',
    phoneNumber: '+1 (555) 321-7654',
    email: 'john.doe@example.com',
    medicalHistory: 'Mild persistent asthma since childhood, managed with Albuterol PRN. Diagnosed with high cholesterol in 2022.',
    familyHistory: 'Father: Hypertension, Stroke. Mother: Osteoporosis.',
    currentMedications: ['Atorvastatin 20mg', 'Albuterol Inhaler'],
    dob: '1971-08-24',
    insurance: 'Aetna Premium #AE88219',
    lastVisit: '2026-05-18'
  },
  {
    id: 'pat_3',
    name: 'Mary Smith',
    age: 29,
    gender: 'Female',
    bloodGroup: 'B-negative (B-)',
    height: 160,
    weight: 52,
    medicalConditions: ['Migraine'],
    allergies: ['Amoxicillin', 'Pollen'],
    emergencyName: 'Thomas Smith',
    emergencyPhone: '+1 (555) 445-5566',
    emergencyEmail: 't.smith@example.com',
    phoneNumber: '+1 (555) 888-9999',
    email: 'mary.smith@example.com',
    medicalHistory: 'Chronic hormonal migraines. Otherwise healthy with ideal athletic cardiovascular diagnostics.',
    familyHistory: 'Mother: Thyroid issues, Chronic migraines.',
    currentMedications: ['Sumatriptan 50mg PRN'],
    dob: '1997-11-05',
    insurance: 'Cigna Care #CI11928',
    lastVisit: '2026-06-12'
  },
  {
    id: 'pat_4',
    name: 'Robert Jones',
    age: 64,
    gender: 'Male',
    bloodGroup: 'AB-positive (AB+)',
    height: 175,
    weight: 91,
    medicalConditions: ['Coronary Artery Disease', 'Osteoarthritis'],
    allergies: ['Shellfish'],
    emergencyName: 'Linda Jones',
    emergencyPhone: '+1 (555) 223-4455',
    emergencyEmail: 'linda.jones@example.com',
    phoneNumber: '+1 (555) 777-6666',
    email: 'robert.jones@example.com',
    medicalHistory: 'Angioplasty and stent placement in 2020. Severe knee osteoarthritis on both articulation sides.',
    familyHistory: 'CAD prevalent in paternal line. High diabetes incidence maternal side.',
    currentMedications: ['Clopidogrel 75mg', 'Metoprolol 50mg', 'Naproxen 500mg'],
    dob: '1962-05-18',
    insurance: 'UnitedHealth Gold #UH90512',
    lastVisit: '2026-04-30'
  },
  {
    id: 'pat_5',
    name: 'Emily Davis',
    age: 38,
    gender: 'Female',
    bloodGroup: 'A-negative (A-)',
    height: 168,
    weight: 63,
    medicalConditions: ['Hypothyroidism'],
    allergies: ['Latex'],
    emergencyName: 'Gary Davis',
    emergencyPhone: '+1 (555) 112-2233',
    emergencyEmail: 'gary.d@example.com',
    phoneNumber: '+1 (555) 999-5555',
    email: 'emily.davis@example.com',
    medicalHistory: 'Diagnosed with Hashimoto\'s thyroiditis in 2019. Stable thyroid profiles on daily hormone replacement.',
    familyHistory: 'Maternal Grandmother: Rheumatoid Arthritis.',
    currentMedications: ['Levothyroxine 75mcg'],
    dob: '1988-01-30',
    insurance: 'Blue Shield Basic #BS55112',
    lastVisit: '2026-06-03'
  },
  {
    id: 'pat_6',
    name: 'Michael Brown',
    age: 48,
    gender: 'Male',
    bloodGroup: 'O-negative (O-)',
    height: 182,
    weight: 94,
    medicalConditions: ['Hypertension', 'Chronic Gout'],
    allergies: ['Aspirin'],
    emergencyName: 'Sarah Brown',
    emergencyPhone: '+1 (555) 883-9911',
    emergencyEmail: 'sbrown@example.com',
    phoneNumber: '+1 (555) 234-9081',
    email: 'michael.brown@example.com',
    medicalHistory: 'Hypertension diagnosed in 2023. Gout attacks managed via diet restriction and Allopurinol tablets.',
    familyHistory: 'Paternal Grandmother: Gout & Severe Chronic Kidney Disease.',
    currentMedications: ['Lisinopril 5mg', 'Allopurinol 100mg'],
    dob: '1978-07-15',
    insurance: 'Humana Bronze #HU22019',
    lastVisit: '2026-05-25'
  }
];

export default function PatientsSection() {
  const [search, setSearch] = useState('');
  const [filterGender, setFilterGender] = useState('all');
  const [filterBloodGroup, setFilterBloodGroup] = useState('all');
  const [filterCondition, setFilterCondition] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedPatient, setSelectedPatient] = useState<(UserProfile & { dob: string; insurance: string; lastVisit: string }) | null>(MOCK_PATIENTS[0]);

  const itemsPerPage = 3;

  // Extract unique blood groups and conditions for filters
  const allBloodGroups = Array.from(new Set(MOCK_PATIENTS.map(p => p.bloodGroup)));
  const allConditions = Array.from(new Set(MOCK_PATIENTS.flatMap(p => p.medicalConditions)));

  // Filter & Search Logic
  const filteredPatients = MOCK_PATIENTS.filter(patient => {
    const matchesSearch = patient.name.toLowerCase().includes(search.toLowerCase()) || 
                          patient.email.toLowerCase().includes(search.toLowerCase()) ||
                          patient.id.toLowerCase().includes(search.toLowerCase());
    
    const matchesGender = filterGender === 'all' || patient.gender === filterGender;
    const matchesBlood = filterBloodGroup === 'all' || patient.bloodGroup === filterBloodGroup;
    const matchesCondition = filterCondition === 'all' || patient.medicalConditions.includes(filterCondition);

    return matchesSearch && matchesGender && matchesBlood && matchesCondition;
  });

  // Pagination Logic
  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage);
  const displayedPatients = filteredPatients.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const calculateBMI = (weight: number, heightCm: number) => {
    const heightInM = heightCm / 100;
    return (weight / (heightInM * heightInM)).toFixed(1);
  };

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-amber-600 bg-amber-50 border-amber-200' };
    if (bmi < 25.0) return { label: 'Healthy Weight', color: 'text-green-600 bg-green-50 border-green-200' };
    if (bmi < 30.0) return { label: 'Overweight', color: 'text-amber-600 bg-amber-50 border-amber-300' };
    return { label: 'Obese Class', color: 'text-red-600 bg-red-50 border-red-300' };
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 select-none" id="patients_module_root">
      {/* Directory Left Panel */}
      <div className="xl:col-span-5 bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm flex flex-col min-h-[500px]" id="patients_directory_panel">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
            <User size={20} />
          </div>
          <div>
            <h2 className="text-base font-black text-slate-800">Clinical Patient Directory</h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Authorized EHR Patient Index</p>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative mb-4">
          <input
            type="text"
            placeholder="Search by name, email, or Patient ID..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-600 focus:bg-white transition font-medium"
            id="patient_search_input"
          />
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>

        {/* Filters Panel */}
        <div className="grid grid-cols-3 gap-2 mb-4 text-[10px]">
          <div>
            <label className="block text-[8px] font-extrabold uppercase tracking-widest text-slate-400 mb-1">Gender</label>
            <select
              value={filterGender}
              onChange={(e) => {
                setFilterGender(e.target.value);
                setPage(1);
              }}
              className="w-full px-2 py-1.5 border border-slate-200 bg-slate-50/50 rounded-lg text-slate-700 font-bold focus:outline-none focus:border-blue-500"
              id="filter_gender_select"
            >
              <option value="all">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>

          <div>
            <label className="block text-[8px] font-extrabold uppercase tracking-widest text-slate-400 mb-1">Blood Group</label>
            <select
              value={filterBloodGroup}
              onChange={(e) => {
                setFilterBloodGroup(e.target.value);
                setPage(1);
              }}
              className="w-full px-2 py-1.5 border border-slate-200 bg-slate-50/50 rounded-lg text-slate-700 font-bold focus:outline-none focus:border-blue-500"
              id="filter_blood_select"
            >
              <option value="all">All Groups</option>
              {allBloodGroups.map(bg => (
                <option key={bg} value={bg}>{bg.split(' ')[0]}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[8px] font-extrabold uppercase tracking-widest text-slate-400 mb-1">Diagnosis</label>
            <select
              value={filterCondition}
              onChange={(e) => {
                setFilterCondition(e.target.value);
                setPage(1);
              }}
              className="w-full px-2 py-1.5 border border-slate-200 bg-slate-50/50 rounded-lg text-slate-700 font-bold focus:outline-none focus:border-blue-500 overflow-ellipsis"
              id="filter_condition_select"
            >
              <option value="all">All Diagnosis</option>
              {allConditions.map(cond => (
                <option key={cond} value={cond}>{cond}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Directory List */}
        <div className="flex-1 space-y-2.5 overflow-y-auto" id="patients_scroll_list">
          {displayedPatients.map(p => {
            const isSelected = selectedPatient?.id === p.id;
            return (
              <div
                key={p.id}
                onClick={() => setSelectedPatient(p)}
                className={`p-3.5 border rounded-2xl cursor-pointer transition flex items-center justify-between text-left ${isSelected ? 'border-blue-600 bg-blue-50/20 shadow-sm' : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50/50'}`}
                id={`patient_item_${p.id}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-[13px] ${p.gender === 'Female' ? 'bg-pink-100 text-pink-700' : 'bg-blue-100 text-blue-700'}`}>
                    {p.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-800">{p.name}</h4>
                    <p className="text-[10px] text-slate-400 font-bold mt-0.5">{p.gender} • Age {p.age} • {p.bloodGroup.split(' ')[0]}</p>
                  </div>
                </div>

                <div className="text-right shrink-0 flex items-center gap-1.5">
                  <span className="text-[9px] text-slate-400 font-bold">Details</span>
                  <ArrowRight size={10} className={`${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                </div>
              </div>
            );
          })}

          {filteredPatients.length === 0 && (
            <div className="py-12 text-center text-slate-400 italic text-xs">
              No registered patients match your clinical query parameter.
            </div>
          )}
        </div>

        {/* Pagination Safeguards */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-4 text-xs font-bold" id="pagination_controls">
            <span className="text-[10px] text-slate-400">Page {page} of {totalPages} ({filteredPatients.length} Patients)</span>
            <div className="flex gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="p-1 px-2.5 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40 select-none cursor-pointer hover:bg-slate-50"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                disabled={page === totalPages}
                onClick={() => setPage(p => p + 1)}
                className="p-1 px-2.5 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40 select-none cursor-pointer hover:bg-slate-50"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Right Display */}
      <div className="xl:col-span-7" id="patient_details_panel">
        {selectedPatient ? (
          <div className="bg-white rounded-[24px] border border-slate-100 shadow-sm overflow-hidden flex flex-col h-full text-left">
            {/* Header branding info */}
            <div className={`p-6 border-b border-slate-100 ${selectedPatient.gender === 'Female' ? 'bg-pink-50/10' : 'bg-blue-50/10'}`}>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl shadow-inner ${selectedPatient.gender === 'Female' ? 'bg-pink-100 text-pink-700 border border-pink-200/50' : 'bg-blue-100 text-blue-700 border border-blue-200/50'}`}>
                    {selectedPatient.name.split(' ').map(n=>n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-800">{selectedPatient.name}</h3>
                    <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mt-0.5">EHR Patient Token: {selectedPatient.id}</p>
                    <div className="flex items-center gap-1.5 mt-1.5 text-[10px] text-slate-500 font-bold bg-white px-2 py-0.5 border border-slate-100 rounded-md w-fit">
                      <Calendar size={11} className="text-slate-400" /> DoB: {selectedPatient.dob} ({selectedPatient.age} years)
                    </div>
                  </div>
                </div>

                <div className="bg-blue-600 text-white text-[9px] font-black px-3 py-1.5 rounded-xl uppercase flex items-center gap-1 shadow-sm">
                  <ShieldCheck size={11} /> HIPAA Protected File
                </div>
              </div>
            </div>

            {/* Health parameters grid */}
            <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50/30 border-b border-slate-100">
              <div className="p-3.5 bg-white border border-slate-100 rounded-2xl">
                <span className="text-[8px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1">
                  <Droplet size={10} className="text-red-500" /> Blood Type
                </span>
                <p className="text-sm font-black text-slate-800 mt-1">{selectedPatient.bloodGroup.split(' ')[0]}</p>
              </div>

              <div className="p-3.5 bg-white border border-slate-100 rounded-2xl">
                <span className="text-[8px] font-extrabold uppercase tracking-widest text-slate-400">Biological Height</span>
                <p className="text-sm font-black text-slate-800 mt-1">{selectedPatient.height} cm</p>
              </div>

              <div className="p-3.5 bg-white border border-slate-100 rounded-2xl">
                <span className="text-[8px] font-extrabold uppercase tracking-widest text-slate-400">Biological Weight</span>
                <p className="text-sm font-black text-slate-800 mt-1">{selectedPatient.weight} kg</p>
              </div>

              <div className="p-3.5 bg-white border border-slate-100 rounded-2xl">
                <span className="text-[8px] font-extrabold uppercase tracking-widest text-slate-400">Dynamic BMI Ratio</span>
                <div className="flex items-baseline gap-1.5 select-none">
                  <p className="text-sm font-black text-slate-800 mt-1">{calculateBMI(selectedPatient.weight, selectedPatient.height)}</p>
                  <span className={`text-[8px] font-extrabold px-1 rounded uppercase ${getBMICategory(parseFloat(calculateBMI(selectedPatient.weight, selectedPatient.height))).color}`}>
                    {getBMICategory(parseFloat(calculateBMI(selectedPatient.weight, selectedPatient.height))).label}
                  </span>
                </div>
              </div>
            </div>

            {/* Details tabs / content */}
            <div className="p-6 space-y-5 flex-1 overflow-y-auto">
              {/* Medical Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-4 rounded-2xl border border-red-100/70 bg-red-50/5/10 space-y-2.5">
                  <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-red-700 flex items-center gap-1">
                    <AlertTriangle size={12} /> Diagnosed Chronic Conditions
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPatient.medicalConditions.map(cond => (
                      <span key={cond} className="px-2 py-0.5 bg-red-50 text-red-700 border border-red-100 font-bold text-[9px] rounded-md">
                        {cond}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-amber-100/70 bg-amber-50/5 space-y-2.5">
                  <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700 flex items-center gap-1">
                    <Sparkles size={12} className="text-amber-500" /> Active Immunological Allergies
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPatient.allergies.map(all => (
                      <span key={all} className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-100 font-bold text-[9px] rounded-md">
                        {all}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Patient Case Narrative Sheet */}
              <div className="space-y-2">
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1">
                  <FileText size={11} /> EHR Clinical History Narrative
                </span>
                <p className="text-xs text-slate-600 leading-relaxed bg-[#F8FAFC] p-4 rounded-2xl border border-slate-100 font-medium">
                  {selectedPatient.medicalHistory}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Family History */}
                <div className="space-y-1.5">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400">Heritable Family History</span>
                  <p className="text-[11px] text-slate-600 leading-relaxed bg-[#F8FAFC] p-3.5 rounded-xl border border-slate-100 font-medium h-24 overflow-y-auto">
                    {selectedPatient.familyHistory}
                  </p>
                </div>

                {/* Medications List */}
                <div className="space-y-1.5">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400">Current active pharmacological regimes</span>
                  <div className="bg-[#F8FAFC] p-3.5 rounded-xl border border-slate-100 h-24 overflow-y-auto space-y-1">
                    {selectedPatient.currentMedications.map((m, i) => (
                      <p key={i} className="text-[11px] text-slate-700 font-bold flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-blue-500"></span> {m}
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              {/* Administrative Contacts & Insurance */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-slate-100">
                <div className="space-y-2 text-xs font-bold text-slate-500">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1">
                    👥 Emergency Dispatch Relay Contact
                  </span>
                  <div className="space-y-1 pl-1 text-[11px]">
                    <div className="flex items-center gap-1.5 text-slate-800">
                      <span className="text-slate-400">Name:</span> <p>{selectedPatient.emergencyName}</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Phone size={10} className="text-slate-400" /> <p>{selectedPatient.emergencyPhone}</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Mail size={10} className="text-slate-400" /> <p>{selectedPatient.emergencyEmail}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-xs font-semibold text-slate-500">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1">
                    💼 EHR Billing & Insurance Information
                  </span>
                  <div className="bg-[#F8FAFC] p-3 rounded-xl border border-slate-100 space-y-2">
                    <div className="flex justify-between items-center text-[10px] font-bold">
                      <span className="text-slate-400">Provider Plan:</span>
                      <span className="text-slate-800 font-black">{selectedPatient.insurance}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] font-bold">
                      <span className="text-slate-400">Latest Session:</span>
                      <span className="text-slate-800 font-bold">{selectedPatient.lastVisit}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full bg-slate-50 border border-dashed border-slate-200 rounded-[24px] flex flex-col items-center justify-center p-8 text-center text-slate-400 gap-2">
            <User size={36} className="text-slate-300 stroke-[1.5]" />
            <p className="text-xs font-bold">Select a clinical profile from the EHR Directory to pull diagnostic data.</p>
          </div>
        )}
      </div>
    </div>
  );
}
