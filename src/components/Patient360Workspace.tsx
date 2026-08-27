import React, { useState, useEffect } from 'react';
import {
  Users,
  HeartPulse,
  Activity,
  FileText,
  FlaskConical,
  Scissors,
  Receipt,
  AlertTriangle,
  Plus,
  Calendar,
  CheckCircle2,
  Phone,
  Droplet,
  ShieldAlert,
  Send,
  Bed
} from 'lucide-react';
import { User, Patient360Dossier, PatientVitals } from '../types';
import { api } from '../services/api';

export const Patient360Workspace: React.FC = () => {
  const [patients, setPatients] = useState<User[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);
  const [dossier, setDossier] = useState<Patient360Dossier | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'timeline' | 'vitals' | 'labs' | 'prescriptions' | 'admissions' | 'billing'>('timeline');

  // New Vital Record Modal
  const [showVitalModal, setShowVitalModal] = useState(false);
  const [vitalForm, setVitalForm] = useState({
    blood_pressure: '125/82 mmHg',
    heart_rate: 76,
    sp_o2: 98,
    blood_sugar: 110,
    temperature: 98.6,
    respiratory_rate: 16,
    notes: ''
  });

  const loadPatients = async () => {
    try {
      const data = await api.getPatients();
      setPatients(data);
      if (data.length > 0 && !selectedPatientId) {
        setSelectedPatientId(data[0].id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const loadDossier = async (patientId: number) => {
    setLoading(true);
    try {
      const data = await api.getPatient360(patientId);
      setDossier(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    if (selectedPatientId) {
      loadDossier(selectedPatientId);
    }
  }, [selectedPatientId]);

  const handleSaveVitals = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId) return;
    try {
      await api.recordVitals({
        patient_id: selectedPatientId,
        ...vitalForm,
        recorded_by: 'Staff Nurse'
      });
      setShowVitalModal(false);
      loadDossier(selectedPatientId);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Patient Switcher */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
              Longitudinal Clinical Record
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight mt-1">
            Patient 360 Unified Dossier
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Holistic diagnostic timeline, biometric risk scores, prescriptions, and financial ledgers.
          </p>
        </div>

        {/* Patient Selector Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {patients.map((p) => {
            const isSelected = p.id === selectedPatientId;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedPatientId(p.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                  isSelected
                    ? 'bg-cyan-600 text-white border-cyan-500 shadow-md shadow-cyan-900/30'
                    : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      </div>

      {loading || !dossier ? (
        <div className="p-12 text-center text-slate-400 text-sm">
          Loading Patient 360 Dossier from Python Core Engine...
        </div>
      ) : (
        <>
          {/* Patient Overview Summary Card */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Demographic Info */}
            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-cyan-950 text-cyan-400 border border-cyan-800/60 flex items-center justify-center font-bold text-xl">
                  {dossier?.patient?.name ? dossier.patient.name.charAt(0) : 'P'}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    {dossier?.patient?.name || 'Patient'}
                    <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 font-mono border border-cyan-800">
                      PID-{(dossier?.patient?.id || 1).toString().padStart(4, '0')}
                    </span>
                  </h2>
                  <div className="text-xs text-slate-400 flex items-center gap-3 mt-1">
                    <span>{dossier?.patient?.gender || 'Male'} • DOB: {dossier?.patient?.dob || '1990-01-01'}</span>
                    <span>Blood: <strong className="text-rose-400 font-bold">{dossier?.patient?.blood_group || 'O+'}</strong></span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-slate-400 pt-2 border-t border-slate-800">
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-500" />
                  <span>{dossier.patient.phone || '+91 98888 12345'}</span>
                </div>
                <div className="truncate">
                  <span>Email: {dossier.patient.email}</span>
                </div>
              </div>
            </div>

            {/* Python Clinical Risk Score Engine Box */}
            <div className="md:col-span-2 p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" />
                  Python Clinical Risk Engine
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-bold uppercase ${
                    dossier.risk.risk_level === 'Critical'
                      ? 'bg-rose-950 text-rose-400 border border-rose-800'
                      : dossier.risk.risk_level === 'High'
                      ? 'bg-amber-950 text-amber-400 border border-amber-800'
                      : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  }`}
                >
                  {dossier.risk.risk_level} Risk ({dossier.risk.risk_score}%)
                </span>
              </div>

              {/* Multi-Factor Risk Breakdown */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs py-1">
                <div className="p-2 rounded-lg bg-slate-900">
                  <div className="text-[10px] text-slate-400 uppercase">Readmission</div>
                  <div className="text-sm font-bold text-amber-400 mt-0.5">{dossier.risk.readmission_risk}%</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-900">
                  <div className="text-[10px] text-slate-400 uppercase">Sepsis Index</div>
                  <div className="text-sm font-bold text-cyan-400 mt-0.5">{dossier.risk.sepsis_risk}%</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-900">
                  <div className="text-[10px] text-slate-400 uppercase">Mortality Risk</div>
                  <div className="text-sm font-bold text-rose-400 mt-0.5">{dossier.risk.mortality_risk}%</div>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 leading-tight">
                <strong>AI Rationale:</strong> {dossier.risk.ai_rationale}
              </p>
            </div>
          </div>

          {/* Quick Clinical Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-900 border border-slate-800">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowVitalModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/40 text-xs font-semibold transition-colors"
              >
                <HeartPulse className="w-3.5 h-3.5" />
                Record Vitals
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
              {[
                { id: 'timeline', label: 'Timeline', icon: Activity },
                { id: 'vitals', label: `Vitals (${dossier.vitals.length})`, icon: HeartPulse },
                { id: 'prescriptions', label: `Prescriptions (${dossier.prescriptions.length})`, icon: FileText },
                { id: 'labs', label: `Lab Orders (${dossier.lab_tests.length})`, icon: FlaskConical },
                { id: 'admissions', label: `Admissions & Surgeries (${dossier.admissions.length + dossier.surgeries.length})`, icon: Bed },
                { id: 'billing', label: `Invoices (${dossier.invoices.length})`, icon: Receipt },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeSubTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveSubTab(tab.id as any)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-slate-800 text-cyan-300 shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sub-Tab Contents */}
          {activeSubTab === 'timeline' && (
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                Longitudinal Care Timeline
              </h3>

              <div className="space-y-4 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
                {/* Appointments in timeline */}
                {dossier.appointments.map((apt) => (
                  <div key={`apt-${apt.id}`} className="relative pl-8 flex items-start justify-between">
                    <div className="absolute left-2 top-1.5 w-3.5 h-3.5 rounded-full bg-cyan-500 ring-4 ring-slate-900"></div>
                    <div>
                      <div className="text-xs font-bold text-slate-200">
                        OPD Consultation • {apt.department} ({apt.doctor_name})
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Symptoms: {apt.symptoms || 'Routine follow-up'}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-1 font-mono">
                        Date: {apt.appointment_date} {apt.appointment_time} • Status: {apt.status}
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
                      {apt.priority}
                    </span>
                  </div>
                ))}

                {/* Prescriptions in timeline */}
                {dossier.prescriptions.map((rx) => (
                  <div key={`rx-${rx.id}`} className="relative pl-8 flex items-start justify-between">
                    <div className="absolute left-2 top-1.5 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-4 ring-slate-900"></div>
                    <div>
                      <div className="text-xs font-bold text-emerald-300">
                        Prescription Issued • Diagnosis: {rx.diagnosis}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Notes: {rx.clinical_notes}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-1 font-mono">
                        Prescribed by: {rx.doctor_name} • {rx.prescribed_at}
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                      {rx.status}
                    </span>
                  </div>
                ))}

                {/* Lab tests in timeline */}
                {dossier.lab_tests.map((lab) => (
                  <div key={`lab-${lab.id}`} className="relative pl-8 flex items-start justify-between">
                    <div className="absolute left-2 top-1.5 w-3.5 h-3.5 rounded-full bg-amber-500 ring-4 ring-slate-900"></div>
                    <div>
                      <div className="text-xs font-bold text-amber-300">
                        Diagnostic Order • {lab.test_name} ({lab.category})
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Results: {lab.results || 'Pending final analysis'}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-1 font-mono">
                        Ordered at: {lab.ordered_at} • Urgency: {lab.urgency}
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800">
                      {lab.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSubTab === 'vitals' && (
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-rose-400" />
                  Biometric Vitals History
                </h3>
                <button
                  onClick={() => setShowVitalModal(true)}
                  className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
                >
                  + Add Vitals
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dossier.vitals.map((v) => (
                  <div key={v.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="text-[10px] text-slate-400 font-mono flex items-center justify-between">
                      <span>{v.recorded_at}</span>
                      <span>By: {v.recorded_by}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-slate-500">Blood Pressure:</span>
                        <div className="font-bold text-white text-sm">{v.blood_pressure}</div>
                      </div>
                      <div>
                        <span className="text-slate-500">Heart Rate:</span>
                        <div className="font-bold text-cyan-400 text-sm">{v.heart_rate} BPM</div>
                      </div>
                      <div>
                        <span className="text-slate-500">SpO2 (Oxygen):</span>
                        <div className="font-bold text-emerald-400 text-sm">{v.sp_o2}%</div>
                      </div>
                      <div>
                        <span className="text-slate-500">Blood Sugar:</span>
                        <div className="font-bold text-amber-400 text-sm">{v.blood_sugar} mg/dL</div>
                      </div>
                    </div>
                    {v.notes && (
                      <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800">
                        {v.notes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSubTab === 'prescriptions' && (
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" />
                Electronic Prescriptions & Drug Formulations
              </h3>

              <div className="space-y-4">
                {dossier.prescriptions.map((rx) => (
                  <div key={rx.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-bold text-white">Diagnosis: {rx.diagnosis}</div>
                        <div className="text-xs text-slate-400">Doctor: {rx.doctor_name} • {rx.prescribed_at}</div>
                      </div>
                      <span className="text-xs px-2.5 py-1 rounded bg-emerald-950 text-emerald-400 font-bold border border-emerald-800">
                        {rx.status}
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400">
                            <th className="pb-2">Medicine</th>
                            <th className="pb-2">Dosage</th>
                            <th className="pb-2">Frequency</th>
                            <th className="pb-2">Duration</th>
                            <th className="pb-2">Instructions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-850">
                          {Array.isArray(rx.medicines) && rx.medicines.map((med, idx) => (
                            <tr key={idx} className="text-slate-200">
                              <td className="py-2 font-bold text-cyan-300">{med.name}</td>
                              <td className="py-2">{med.dosage}</td>
                              <td className="py-2">{med.frequency}</td>
                              <td className="py-2">{med.duration}</td>
                              <td className="py-2 text-slate-400">{med.instructions || 'As advised'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSubTab === 'labs' && (
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-amber-400" />
                Laboratory Diagnostics & Biomarkers (LIS)
              </h3>

              <div className="space-y-3">
                {dossier.lab_tests.map((test) => (
                  <div key={test.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-start justify-between">
                    <div>
                      <div className="text-sm font-bold text-white">{test.test_name}</div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        Category: {test.category} • Sample: {test.sample_type} • Urgency: {test.urgency}
                      </div>
                      <div className="text-xs text-slate-300 mt-2 p-2.5 rounded bg-slate-900 border border-slate-800">
                        <strong>Results / Findings:</strong> {test.results || 'Pending Lab Processing'}
                      </div>
                    </div>
                    <div className="text-right space-y-2">
                      <span className="text-xs px-2.5 py-1 rounded bg-amber-950 text-amber-400 font-bold border border-amber-800 inline-block">
                        {test.status}
                      </span>
                      {test.is_abnormal === 1 && (
                        <div className="text-[11px] font-bold text-rose-400">
                          ⚠️ Abnormal Biomarker
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSubTab === 'admissions' && (
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Bed className="w-4 h-4 text-cyan-400" />
                Inpatient Admissions & Surgical Procedures
              </h3>

              <div className="space-y-3">
                {dossier.admissions.map((adm) => (
                  <div key={adm.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-bold text-white">Bed #{adm.bed_number} ({adm.ward_type})</div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        Doctor: {adm.doctor_name} • Reason: {adm.reason}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono mt-1">
                        Admitted at: {adm.admitted_at}
                      </div>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded bg-cyan-950 text-cyan-400 font-bold border border-cyan-800">
                      {adm.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSubTab === 'billing' && (
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-400" />
                Patient Financial Invoices & Ledgers
              </h3>

              <div className="space-y-4">
                {dossier.invoices.map((inv) => (
                  <div key={inv.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-bold text-white">{inv.invoice_number}</div>
                        <div className="text-xs text-slate-400">{inv.created_at} • Method: {inv.payment_method}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-base font-extrabold text-white">₹{inv.total_amount.toLocaleString()}</div>
                        <span className="text-xs px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold border border-emerald-800">
                          {inv.payment_status}
                        </span>
                      </div>
                    </div>

                    <div className="border-t border-slate-800 pt-2 text-xs space-y-1">
                      {Array.isArray(inv.items) && inv.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-slate-300">
                          <span>{item.description}</span>
                          <span>₹{item.amount}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Record Vitals Modal */}
      {showVitalModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <HeartPulse className="w-5 h-5 text-rose-400" />
              Record Biometric Vitals
            </h3>

            <form onSubmit={handleSaveVitals} className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Blood Pressure</label>
                  <input
                    type="text"
                    value={vitalForm.blood_pressure}
                    onChange={(e) => setVitalForm({ ...vitalForm, blood_pressure: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Heart Rate (BPM)</label>
                  <input
                    type="number"
                    value={vitalForm.heart_rate}
                    onChange={(e) => setVitalForm({ ...vitalForm, heart_rate: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">SpO2 Oxygen (%)</label>
                  <input
                    type="number"
                    value={vitalForm.sp_o2}
                    onChange={(e) => setVitalForm({ ...vitalForm, sp_o2: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Blood Sugar (mg/dL)</label>
                  <input
                    type="number"
                    value={vitalForm.blood_sugar}
                    onChange={(e) => setVitalForm({ ...vitalForm, blood_sugar: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Clinical Notes</label>
                <textarea
                  value={vitalForm.notes}
                  onChange={(e) => setVitalForm({ ...vitalForm, notes: e.target.value })}
                  placeholder="Observation notes, symptom triggers, patient distress..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white h-20"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowVitalModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-md"
                >
                  Save & Recalculate Risk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
