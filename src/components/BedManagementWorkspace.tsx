import React, { useState, useEffect } from 'react';
import { Bed, Plus, CheckCircle2, User, RefreshCw, Layers, ArrowRightLeft, LogOut } from 'lucide-react';
import { WardBed, Admission, User as UserType } from '../types';
import { api } from '../services/api';

export const BedManagementWorkspace: React.FC = () => {
  const [beds, setBeds] = useState<WardBed[]>([]);
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [patients, setPatients] = useState<UserType[]>([]);
  const [selectedWard, setSelectedWard] = useState<string>('All');
  const [showAdmitModal, setShowAdmitModal] = useState(false);
  const [admitForm, setAdmitForm] = useState({
    patient_id: 9,
    doctor_name: 'Dr. Rajesh Sharma',
    ward_bed_id: 3,
    reason: 'Cardiac Monitoring & Stent Post-Op Care',
    admission_type: 'Elective' as const
  });

  const loadData = async () => {
    try {
      const [bedsData, admData, ptsData] = await Promise.all([
        api.getBeds(),
        api.getAdmissions(),
        api.getPatients()
      ]);
      setBeds(bedsData);
      setAdmissions(admData);
      setPatients(ptsData);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleBedStatusChange = async (bedId: number, status: string) => {
    try {
      await api.updateBedStatus(bedId, status);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAdmitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const selPatient = patients.find(p => p.id === admitForm.patient_id);
    const selBed = beds.find(b => b.id === admitForm.ward_bed_id);

    try {
      await api.createAdmission({
        hospital_id: 1,
        patient_id: admitForm.patient_id,
        patient_name: selPatient?.name || 'Patient',
        doctor_name: admitForm.doctor_name,
        ward_bed_id: admitForm.ward_bed_id,
        bed_number: selBed?.bed_number || 'GEN-101',
        ward_type: selBed?.ward_type || 'General',
        reason: admitForm.reason,
        admission_type: admitForm.admission_type
      });
      setShowAdmitModal(false);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const wardTypes = ['All', 'ICU', 'General', 'Emergency', 'Private'];
  const filteredBeds = selectedWard === 'All' ? beds : beds.filter(b => b.ward_type === selectedWard);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Bed className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
              Inpatient Department (IPD)
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight mt-1">
            Ward & Bed Management Matrix
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time census, automated ICU admission requests, bed cleaning turnarounds, and discharge pipelines.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAdmitModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-md shadow-cyan-900/30"
          >
            <Plus className="w-4 h-4" />
            <span>Admit Patient to Bed</span>
          </button>
        </div>
      </div>

      {/* Ward Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto">
        {wardTypes.map((wt) => (
          <button
            key={wt}
            onClick={() => setSelectedWard(wt)}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
              selectedWard === wt
                ? 'bg-cyan-600 text-white border-cyan-500 shadow-md'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border-slate-800'
            }`}
          >
            {wt} Wards
          </button>
        ))}
      </div>

      {/* Visual Bed Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredBeds.map((bed) => {
          const isOccupied = bed.status === 'Occupied';
          const isCleaning = bed.status === 'Cleaning';
          const isMaint = bed.status === 'Maintenance';
          const isAvailable = bed.status === 'Available';

          return (
            <div
              key={bed.id}
              className={`p-4 rounded-2xl border transition-all ${
                isOccupied
                  ? 'bg-rose-950/20 border-rose-800/40 text-rose-300'
                  : isCleaning
                  ? 'bg-amber-950/20 border-amber-800/40 text-amber-300'
                  : isMaint
                  ? 'bg-slate-800/40 border-slate-700 text-slate-400'
                  : 'bg-emerald-950/20 border-emerald-800/40 text-emerald-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">{bed.bed_number}</span>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-slate-900/80">
                  {bed.ward_type}
                </span>
              </div>

              <div className="mt-3">
                <div className="text-xs text-slate-400">{bed.ward_name} ({bed.floor})</div>
                <div className="text-sm font-bold text-white mt-1 truncate">
                  {isOccupied ? bed.patient_name || 'Inpatient' : bed.status}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Daily Tariff: ₹{bed.daily_charge.toLocaleString()}
                </div>
              </div>

              <div className="mt-4 pt-2.5 border-t border-slate-800/60 flex items-center justify-between gap-1">
                <button
                  onClick={() => handleBedStatusChange(bed.id, 'Available')}
                  className={`text-[10px] px-2 py-1 rounded-lg ${isAvailable ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-800 text-slate-400 hover:text-slate-200'}`}
                >
                  Available
                </button>
                <button
                  onClick={() => handleBedStatusChange(bed.id, 'Cleaning')}
                  className={`text-[10px] px-2 py-1 rounded-lg ${isCleaning ? 'bg-amber-600 text-white font-bold' : 'bg-slate-800 text-slate-400 hover:text-slate-200'}`}
                >
                  Cleaning
                </button>
                <button
                  onClick={() => handleBedStatusChange(bed.id, 'Occupied')}
                  className={`text-[10px] px-2 py-1 rounded-lg ${isOccupied ? 'bg-rose-600 text-white font-bold' : 'bg-slate-800 text-slate-400 hover:text-slate-200'}`}
                >
                  Occupied
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Inpatient Admissions Registry Table */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          Active Inpatient Admissions Registry
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <th className="pb-3">Patient</th>
                <th className="pb-3">Bed Allocation</th>
                <th className="pb-3">Attending Doctor</th>
                <th className="pb-3">Admission Reason</th>
                <th className="pb-3">Type</th>
                <th className="pb-3">Admitted At</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {admissions.map((adm) => (
                <tr key={adm.id} className="text-slate-200 hover:bg-slate-850">
                  <td className="py-3 font-bold text-cyan-300">{adm.patient_name}</td>
                  <td className="py-3">Bed #{adm.bed_number} ({adm.ward_type})</td>
                  <td className="py-3">{adm.doctor_name || 'Dr. Rajesh Sharma'}</td>
                  <td className="py-3 text-slate-300">{adm.reason}</td>
                  <td className="py-3 font-mono text-[10px]">{adm.admission_type}</td>
                  <td className="py-3 text-slate-400 text-[11px]">{adm.admitted_at}</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-bold text-[10px]">
                      {adm.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Admit Patient Modal */}
      {showAdmitModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Bed className="w-5 h-5 text-cyan-400" />
              Admit Patient to Ward Bed
            </h3>

            <form onSubmit={handleAdmitSubmit} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Select Patient</label>
                <select
                  value={admitForm.patient_id}
                  onChange={(e) => setAdmitForm({ ...admitForm, patient_id: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.email})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Select Available Bed</label>
                <select
                  value={admitForm.ward_bed_id}
                  onChange={(e) => setAdmitForm({ ...admitForm, ward_bed_id: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                >
                  {beds.filter(b => b.status === 'Available').map((b) => (
                    <option key={b.id} value={b.id}>{b.bed_number} - {b.ward_name} ({b.ward_type})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Attending Doctor</label>
                <input
                  type="text"
                  value={admitForm.doctor_name}
                  onChange={(e) => setAdmitForm({ ...admitForm, doctor_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Reason for Admission</label>
                <textarea
                  value={admitForm.reason}
                  onChange={(e) => setAdmitForm({ ...admitForm, reason: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdmitModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-md"
                >
                  Confirm Bed Allocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
