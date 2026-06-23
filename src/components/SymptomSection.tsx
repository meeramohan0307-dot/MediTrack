import React, { useState } from 'react';
import { DbManager } from '../lib/db';
import { SymptomRecord } from '../types';
import { Plus, Trash2, Calendar, ClipboardList } from 'lucide-react';

interface SymptomSectionProps {
  symptoms: SymptomRecord[];
  onRefresh: () => void;
}

export default function SymptomSection({ symptoms, onRefresh }: SymptomSectionProps) {
  const [name, setName] = useState('');
  const [severity, setSeverity] = useState(3);
  const [bodyPart, setBodyPart] = useState('Head');
  const [duration, setDuration] = useState('1 hour');
  const [painLevel, setPainLevel] = useState(3);
  const [description, setDescription] = useState('');
  const [mood, setMood] = useState('Normal');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    DbManager.addSymptom({
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
      name: name.trim(),
      severity,
      bodyPart,
      duration,
      painLevel,
      description: description.trim(),
      mood
    });

    onRefresh();
    // reset form fields
    setName('');
    setDescription('');
    setSeverity(3);
    setPainLevel(3);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to discard this symptom diary entry?')) {
      DbManager.deleteSymptom(id);
      onRefresh();
    }
  };

  const getSeverityBadge = (level: number) => {
    if (level <= 3) return 'bg-green-50 text-green-700 border-green-100';
    if (level <= 7) return 'bg-amber-50 text-amber-700 border-amber-100';
    return 'bg-red-50 text-red-700 border-red-100';
  };

  return (
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8" id="symptom_root_container">
      {/* Logger Form */}
      <div class="col-span-1 lg:col-span-5 bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm" id="symptom_logger_form">
        <div class="flex items-center gap-3 mb-6">
          <div class="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600">
            <ClipboardList size={20} />
          </div>
          <div>
            <h2 class="text-lg font-bold text-slate-900">Symptom Diary / Log</h2>
            <p class="text-xs text-slate-400">Record discomfort for oncology/cardiac diagnostics</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} class="space-y-4">
          <div>
            <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Discomfort Name / Location</label>
            <input
              type="text"
              required
              placeholder="e.g. Sharp chest pressure, Dizziness"
              value={name}
              onChange={(e) => setName(e.target.value)}
              class="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs focus:outline-blue-500 font-medium"
            />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Affected Area</label>
              <select
                value={bodyPart}
                onChange={(e) => setBodyPart(e.target.value)}
                class="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs focus:outline-blue-500 font-medium"
              >
                <option value="Head">Head / Mind 🧠</option>
                <option value="Chest">Chest / Heart 🫁</option>
                <option value="Abdomen">Abdomen / Stomach 🤰</option>
                <option value="Back">Back / Spine 🦴</option>
                <option value="Limps">Limbs / Joint 🦾</option>
                <option value="General">Entire Body / Fatiguing 💤</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Discomfort Duration</label>
              <input
                type="text"
                placeholder="e.g. 20 minutes, Intermittent"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                class="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs focus:outline-blue-500 font-medium"
              />
            </div>
          </div>

          <div>
            <div class="flex justify-between text-xs font-bold text-slate-500 uppercase mb-1">
              <span>Severity Rating</span>
              <span class="text-orange-600">{severity}/10</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={severity}
              onChange={(e) => setSeverity(parseInt(e.target.value))}
              class="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-orange-500 animate-pulse"
            />
          </div>

          <div>
            <div class="flex justify-between text-xs font-bold text-slate-500 uppercase mb-1">
              <span>Pain Threshold level</span>
              <span class="text-indigo-600">{painLevel}/10</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={painLevel}
              onChange={(e) => setPainLevel(parseInt(e.target.value))}
              class="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Concurrent Mood State</label>
              <select
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                class="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs focus:outline-blue-500 font-medium"
              >
                <option value="Tense">Tense 😰</option>
                <option value="Fatigued">Fatigued / Sleepy 🥱</option>
                <option value="Normal">Stable 😐</option>
                <option value="Cheerful">Cheerful / Calm 🙂</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-500 uppercase mb-1">Detailed Description & Triggers</label>
            <textarea
              required
              placeholder="Felt sudden pressure behind chest whilst climbing stairs. Sat down and took diagnostic measurements immediately..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              class="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs focus:outline-blue-500 font-medium"
            />
          </div>

          <button
            type="submit"
            class="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
          >
            <Plus size={16} /> Save Symptom Entry
          </button>
        </form>
      </div>

      {/* Symptoms Timeline List */}
      <div class="col-span-1 lg:col-span-7 bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm" id="symptoms_timeline">
        <h3 class="font-bold text-slate-900">Discomfort Timeline Diary</h3>
        <p class="text-xs text-slate-400 mb-6">Historical index of recorded pain/symptoms of diagnostic relevance</p>

        <div class="relative pl-6 border-l border-slate-100 space-y-6 max-h-[500px] overflow-y-auto pr-1">
          {symptoms.map((sym) => (
            <div key={sym.id} class="relative" id={`sym_timeline_card_${sym.id}`}>
              {/* Dot indicator */}
              <span class="absolute -left-[31px] top-1 w-2.5 h-2.5 rounded-full bg-orange-500 ring-4 ring-white"></span>
              
              <div class="p-4 border border-slate-100 rounded-2xl hover:bg-slate-50 transition">
                <div class="flex justify-between items-start mb-2">
                  <div>
                    <h4 class="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                      {sym.name}
                      <span class={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${getSeverityBadge(sym.severity)}`}>
                        Sev: {sym.severity}/10
                      </span>
                    </h4>
                    <p class="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                      <Calendar size={10} /> {sym.date} @ {sym.time} • Body Part: {sym.bodyPart}
                    </p>
                  </div>

                  <button
                    onClick={() => handleDelete(sym.id)}
                    class="p-1 text-slate-300 hover:text-red-500 transition"
                    title="Discard symptom"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                <p class="text-xs text-slate-600 font-medium">{sym.description}</p>
                
                <div class="flex gap-4 mt-3 pt-2.5 border-t border-slate-50 text-[10px] text-slate-500">
                  <span>⏰ Duration: <strong class="text-slate-700">{sym.duration}</strong></span>
                  <span>⚡ Pain level: <strong class="text-slate-700">{sym.painLevel}/10</strong></span>
                  <span>🧠 Mood: <strong class="text-slate-700">{sym.mood}</strong></span>
                </div>
              </div>
            </div>
          ))}

          {symptoms.length === 0 && (
            <div class="text-center text-slate-400 text-sm py-12">
              Discomfort diary is clear. Touchwood!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
