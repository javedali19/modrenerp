import React, { useState, useEffect } from 'react';
import {
  Scissors,
  Calendar,
  Clock,
  CheckSquare,
  Square,
  ShieldCheck,
  Plus,
  User,
  HeartPulse
} from 'lucide-react';
import { SurgicalSchedule, User as UserType } from '../types';
import { api } from '../services/api';

export const OperatingTheatreWorkspace: React.FC = () => {
  const [surgeries, setSurgeries] = useState<SurgicalSchedule[]>([]);
  const [patients, setPatients] = useState<UserType[]>([]);
  const [selectedSurgery, setSelectedSurgery] = useState<SurgicalSchedule | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    patient_id: 11,
    surgery_name: 'Laparoscopic Cholecystectomy',
    theatre_number: 'OT-2 (General Laparoscopy)',
    lead_surgeon_name: 'Dr. Srimanjunadh',
    anesthesiologist_name: 'Dr. Kevin Miller',
    surgery_date: '2026-08-26',
    start_time: '10:00 AM',
    end_time: '12:00 PM'
  });

  const loadData = async () => {
    try {
      const [surgs, pts] = await Promise.all([
        api.getSurgeries(),
        api.getPatients()
      ]);
      setSurgeries(surgs);
      if (surgs.length > 0 && !selectedSurgery) setSelectedSurgery(surgs[0]);
      setPatients(pts);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleChecklist = (key: string) => {
    if (!selectedSurgery) return;
    const current = selectedSurgery.pre_op_checklist || {};
    const updated = { ...current, [key]: !current[key] };
    setSelectedSurgery({ ...selectedSurgery, pre_op_checklist: updated });
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const selPatient = patients.find(p => p.id === scheduleForm.patient_id);
    try {
      await api.scheduleSurgery({
        hospital_id: 1,
        patient_id: scheduleForm.patient_id,
        patient_name: selPatient?.name || 'Patient',
        surgery_name: scheduleForm.surgery_name,
        theatre_number: scheduleForm.theatre_number,
        lead_surgeon_name: scheduleForm.lead_surgeon_name,
        anesthesiologist_name: scheduleForm.anesthesiologist_name,
        surgery_date: scheduleForm.surgery_date,
        start_time: scheduleForm.start_time,
        end_time: scheduleForm.end_time,
        pre_op_checklist: {
          patient_identity_confirmed: true,
          surgical_site_marked: true,
          anesthesia_safety_check_complete: true,
          pulse_oximeter_functioning: true
        }
      });
      setShowScheduleModal(false);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const checklistItems = [
    { key: 'patient_identity_confirmed', label: 'Patient Identity, Site, & Procedure Confirmed' },
    { key: 'surgical_site_marked', label: 'Surgical Site Marked / Not Applicable' },
    { key: 'anesthesia_safety_check_complete', label: 'Anesthesia Safety Check Completed' },
    { key: 'pulse_oximeter_functioning', label: 'Pulse Oximeter on Patient and Functioning' },
    { key: 'known_allergies_reviewed', label: 'Known Allergies Reviewed with Anesthesiologist' },
    { key: 'airway_risk_assessed', label: 'Difficult Airway / Aspiration Risk Evaluated' },
    { key: 'blood_loss_risk_prepared', label: 'Risk of >500ml Blood Loss Assessed (2 Units Cross-matched)' },
    { key: 'antibiotic_prophylaxis_given', label: 'Antibiotic Prophylaxis Administered within 60 mins' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Scissors className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
              Surgical Services
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight mt-1">
            Operating Theatre (OT) & Surgical Suites
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Surgical theater scheduling, WHO Surgical Safety Checklists, and multidisciplinary perioperative coordination.
          </p>
        </div>

        <button
          onClick={() => setShowScheduleModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-md shadow-cyan-900/30"
        >
          <Plus className="w-4 h-4" />
          <span>Book Surgical Theater</span>
        </button>
      </div>

      {/* Grid: Left List, Right WHO Checklist Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Surgeries Schedule List */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md flex flex-col">
          <h3 className="text-sm font-bold text-slate-100 mb-4 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-cyan-400" />
            Scheduled Surgical Procedures
          </h3>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[600px] pr-1">
            {surgeries.map((surg) => {
              const isSelected = selectedSurgery?.id === surg.id;
              return (
                <div
                  key={surg.id}
                  onClick={() => setSelectedSurgery(surg)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-cyan-950/30 border-cyan-500 text-slate-100 shadow-md'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-cyan-400">{surg.theatre_number}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
                      {surg.status}
                    </span>
                  </div>

                  <div className="text-sm font-bold text-white mt-1.5">{surg.surgery_name}</div>
                  <div className="text-xs text-slate-400 mt-0.5">Patient: {surg.patient_name}</div>

                  <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-3">
                    <span>Surgeon: <strong className="text-slate-300">{surg.lead_surgeon_name}</strong></span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono mt-1">
                    {surg.surgery_date} • {surg.start_time} - {surg.end_time}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: WHO Surgical Safety Checklist (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {selectedSurgery ? (
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div>
                  <span className="text-xs font-mono text-cyan-400 font-bold uppercase">
                    {selectedSurgery.theatre_number}
                  </span>
                  <h2 className="text-xl font-bold text-white mt-0.5">{selectedSurgery.surgery_name}</h2>
                  <div className="text-xs text-slate-400 mt-1">
                    Patient: <strong className="text-slate-200">{selectedSurgery.patient_name}</strong> • Anesthesiologist: {selectedSurgery.anesthesiologist_name}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400 font-mono">{selectedSurgery.surgery_date}</div>
                  <div className="text-xs text-cyan-400 font-bold mt-0.5">{selectedSurgery.start_time} - {selectedSurgery.end_time}</div>
                </div>
              </div>

              {/* WHO Checklist Card */}
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    WHO Surgical Safety Protocol (Pre-Op / Time-Out / Sign-Out)
                  </h3>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                    NABH / JCI Compliant
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {checklistItems.map((item) => {
                    const isChecked = !!selectedSurgery.pre_op_checklist?.[item.key];
                    return (
                      <div
                        key={item.key}
                        onClick={() => handleToggleChecklist(item.key)}
                        className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-colors ${
                          isChecked
                            ? 'bg-emerald-950/20 border-emerald-800/40 text-emerald-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400'
                        }`}
                      >
                        {isChecked ? (
                          <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-600 shrink-0" />
                        )}
                        <span className="text-xs font-medium">{item.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-400 text-sm bg-slate-900 rounded-2xl border border-slate-800">
              Select a surgical procedure to view and verify the WHO checklist.
            </div>
          )}
        </div>
      </div>

      {/* Book Surgery Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Scissors className="w-5 h-5 text-cyan-400" />
              Book Surgical Suite (OT)
            </h3>

            <form onSubmit={handleScheduleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Patient</label>
                <select
                  value={scheduleForm.patient_id}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, patient_id: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.phone})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Surgery Procedure Name</label>
                <input
                  type="text"
                  value={scheduleForm.surgery_name}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, surgery_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Surgical Suite (Theatre)</label>
                <select
                  value={scheduleForm.theatre_number}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, theatre_number: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                >
                  <option value="OT-1 (Orthopedic Suite)">OT-1 (Orthopedic Suite)</option>
                  <option value="OT-2 (General Laparoscopy)">OT-2 (General Laparoscopy)</option>
                  <option value="OT-3 (Cath Lab / Interventional)">OT-3 (Cath Lab / Interventional)</option>
                  <option value="Hybrid OT-4 (Neuro / Cardiac)">Hybrid OT-4 (Neuro / Cardiac)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Lead Surgeon</label>
                  <input
                    type="text"
                    value={scheduleForm.lead_surgeon_name}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, lead_surgeon_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Anesthesiologist</label>
                  <input
                    type="text"
                    value={scheduleForm.anesthesiologist_name}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, anesthesiologist_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-md"
                >
                  Confirm Surgery Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
