import React, { useState, useEffect } from 'react';
import {
  Stethoscope,
  Users,
  Calendar,
  Clock,
  Sparkles,
  Plus,
  Trash2,
  Send,
  FileText,
  FlaskConical,
  Bed,
  CheckCircle2,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { Appointment, Doctor, User, MedicineItem } from '../types';
import { api } from '../services/api';

export const DoctorWorkspace: React.FC = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState<number | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedAppt, setSelectedAppt] = useState<Appointment | null>(null);
  const [patients, setPatients] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  // Digital Prescription Form
  const [diagnosis, setDiagnosis] = useState('');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [medicines, setMedicines] = useState<MedicineItem[]>([
    { name: 'Atorvastatin 20mg', dosage: '1 Tab', frequency: 'Once daily at night', duration: '30 Days', instructions: 'After food' }
  ]);

  // AI Copilot State
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);

  // Success Notification
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [docs, appts, pts] = await Promise.all([
        api.getDoctors(),
        api.getAppointments(),
        api.getPatients()
      ]);
      setDoctors(docs);
      if (docs.length > 0) setSelectedDoctorId(docs[0].id);
      setAppointments(appts);
      if (appts.length > 0) setSelectedAppt(appts[0]);
      setPatients(pts);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const handleAddMedicine = () => {
    setMedicines([
      ...medicines,
      { name: '', dosage: '1 Tab', frequency: 'Twice daily', duration: '5 Days', instructions: 'After meals' }
    ]);
  };

  const handleRemoveMedicine = (index: number) => {
    setMedicines(medicines.filter((_, idx) => idx !== index));
  };

  const handleMedicineChange = (index: number, field: keyof MedicineItem, val: string) => {
    const updated = [...medicines];
    updated[index][field] = val;
    setMedicines(updated);
  };

  const handleGenerateAISoapNote = async () => {
    if (!selectedAppt) return;
    setAiLoading(true);
    setAiResult(null);
    try {
      const res = await api.askClinicalAI(
        aiPrompt || `Generate comprehensive SOAP note and differential diagnosis for symptoms: ${selectedAppt.symptoms}`,
        {
          patient_name: selectedAppt.patient_name,
          symptoms: selectedAppt.symptoms,
          department: selectedAppt.department
        },
        'SOAP Clinical Note Generation'
      );
      setAiResult(res.result || res.fallbackText);
      if (res.result) {
        setClinicalNotes(res.result);
      }
    } catch (err: any) {
      setAiResult(`Error: ${err.message}`);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSavePrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppt) return;

    try {
      await api.createPrescription({
        hospital_id: selectedAppt.hospital_id,
        appointment_id: selectedAppt.id,
        patient_id: selectedAppt.patient_id,
        patient_name: selectedAppt.patient_name,
        doctor_id: selectedAppt.doctor_id,
        doctor_name: selectedAppt.doctor_name,
        diagnosis,
        clinical_notes: clinicalNotes,
        medicines: medicines.filter(m => m.name.trim() !== '')
      });

      // Update appointment status to Completed
      await api.updateAppointmentStatus(selectedAppt.id, 'Completed');

      setSuccessMsg(`Prescription registered & dispatched to Central Pharmacy for ${selectedAppt.patient_name}!`);
      setTimeout(() => setSuccessMsg(null), 4000);

      // Refresh appointments
      const updatedAppts = await api.getAppointments();
      setAppointments(updatedAppts);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
              OPD & Clinical Consultation Desk
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight mt-1">
            Doctor Consultation Studio
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time appointment queue, Gemini clinical notes generator, electronic prescription & order requisitions.
          </p>
        </div>

        {/* Doctor Switcher */}
        <div className="flex items-center gap-2">
          <select
            value={selectedDoctorId || ''}
            onChange={(e) => setSelectedDoctorId(parseInt(e.target.value))}
            className="px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-white focus:outline-none focus:border-cyan-500"
          >
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.specialization})
              </option>
            ))}
          </select>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {successMsg}
        </div>
      )}

      {/* Main Workspace Split: Left Queue, Right Consultation Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Appointment Queue */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-400" />
              Today's Patient Queue
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800">
              {appointments.length} Scheduled
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[600px] pr-1">
            {appointments.map((apt) => {
              const isSelected = selectedAppt?.id === apt.id;
              const isUrgent = apt.priority === 'Urgent';
              return (
                <div
                  key={apt.id}
                  onClick={() => {
                    setSelectedAppt(apt);
                    setDiagnosis(apt.symptoms ? `Presumed condition based on: ${apt.symptoms}` : '');
                  }}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-cyan-950/30 border-cyan-500 text-slate-100 shadow-md'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="font-bold text-white flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center text-[10px] font-mono">
                        {apt.queue_number}
                      </span>
                      {apt.patient_name}
                    </div>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        isUrgent
                          ? 'bg-rose-950 text-rose-400 border border-rose-800'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {apt.priority}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-400 mt-1 truncate">
                    {apt.symptoms || 'General follow-up'}
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                    <span>{apt.appointment_time}</span>
                    <span className="font-bold text-cyan-400 uppercase">{apt.status}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Digital Consultation & Prescription Pad (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {selectedAppt ? (
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-6">
              {/* Active Consultation Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div>
                  <div className="text-xs text-cyan-400 font-mono uppercase font-bold">Active Consultation</div>
                  <h2 className="text-xl font-bold text-white mt-0.5">
                    {selectedAppt.patient_name}
                  </h2>
                  <div className="text-xs text-slate-400 mt-1">
                    Chief Complaint: <strong className="text-slate-200">{selectedAppt.symptoms || 'Routine checkup'}</strong>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400 font-mono">Token #{selectedAppt.queue_number}</div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 inline-block mt-1">
                    {selectedAppt.department}
                  </span>
                </div>
              </div>

              {/* Gemini AI Clinical Copilot Box */}
              <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
                    <span className="text-xs font-bold text-cyan-300">
                      Gemini 3.7 Flash Clinical Copilot
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleGenerateAISoapNote}
                    disabled={aiLoading}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold disabled:opacity-50 transition-colors"
                  >
                    {aiLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>Draft SOAP Notes</span>
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Custom clinical instruction or query (optional)..."
                    className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                {aiResult && (
                  <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-xs text-slate-300 whitespace-pre-line leading-relaxed max-h-48 overflow-y-auto">
                    {aiResult}
                  </div>
                )}
              </div>

              {/* Prescription Form */}
              <form onSubmit={handleSavePrescription} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Primary Clinical Diagnosis & ICD-10
                  </label>
                  <input
                    type="text"
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    placeholder="e.g. Acute Coronary Syndrome (I24.9) / Essential Hypertension (I10)"
                    required
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Clinical Findings & Subjective Notes (SOAP)
                  </label>
                  <textarea
                    value={clinicalNotes}
                    onChange={(e) => setClinicalNotes(e.target.value)}
                    placeholder="Subjective complaints, objective vital signs, assessment rationale, and patient education plan..."
                    rows={3}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                {/* Medicines List */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Prescribed Drug Formulations & Dosing
                    </label>
                    <button
                      type="button"
                      onClick={handleAddMedicine}
                      className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Drug
                    </button>
                  </div>

                  <div className="space-y-2">
                    {medicines.map((med, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 grid grid-cols-12 gap-2 items-center">
                        <div className="col-span-4">
                          <input
                            type="text"
                            placeholder="Medicine Name"
                            value={med.name}
                            onChange={(e) => handleMedicineChange(idx, 'name', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white"
                          />
                        </div>
                        <div className="col-span-2">
                          <input
                            type="text"
                            placeholder="Dosage"
                            value={med.dosage}
                            onChange={(e) => handleMedicineChange(idx, 'dosage', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white"
                          />
                        </div>
                        <div className="col-span-2">
                          <input
                            type="text"
                            placeholder="Freq"
                            value={med.frequency}
                            onChange={(e) => handleMedicineChange(idx, 'frequency', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white"
                          />
                        </div>
                        <div className="col-span-2">
                          <input
                            type="text"
                            placeholder="Duration"
                            value={med.duration}
                            onChange={(e) => handleMedicineChange(idx, 'duration', e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white"
                          />
                        </div>
                        <div className="col-span-2 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleRemoveMedicine(idx)}
                            className="p-1.5 rounded-lg bg-rose-950/40 text-rose-400 hover:bg-rose-900/60"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Submit & Dispatch */}
                <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-cyan-900/30 transition-all"
                  >
                    <Send className="w-4 h-4" />
                    <span>Finalize Consultation & Dispatch Rx</span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-400 text-sm bg-slate-900 rounded-2xl border border-slate-800">
              Select a patient from the queue on the left to start consultation.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
