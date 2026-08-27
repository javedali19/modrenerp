import React, { useState, useEffect } from 'react';
import { Droplet, Plus, AlertTriangle, CheckCircle2, Clock, Users } from 'lucide-react';
import { BloodBankItem, BloodRequest, User as UserType } from '../types';
import { api } from '../services/api';

export const BloodBankWorkspace: React.FC = () => {
  const [stock, setStock] = useState<BloodBankItem[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [patients, setPatients] = useState<UserType[]>([]);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestForm, setRequestForm] = useState({
    patient_id: 11,
    blood_group: 'O+',
    units_required: 2,
    urgency: 'STAT Emergency' as const,
    requested_by: 'Dr. Rajesh Sharma'
  });

  const loadData = async () => {
    try {
      const [s, r, p] = await Promise.all([
        api.getBloodStock(),
        api.getBloodRequests(),
        api.getPatients()
      ]);
      setStock(s);
      setRequests(r);
      setPatients(p);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const selPatient = patients.find(p => p.id === requestForm.patient_id);
    try {
      await api.createBloodRequest({
        hospital_id: 1,
        patient_id: requestForm.patient_id,
        patient_name: selPatient?.name || 'Patient',
        blood_group: requestForm.blood_group,
        units_required: requestForm.units_required,
        urgency: requestForm.urgency,
        requested_by: requestForm.requested_by
      });
      setShowRequestModal(false);
      loadData();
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
            <Droplet className="w-4 h-4 text-rose-500" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-rose-400">
              Transfusion Medicine & Blood Bank
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight mt-1">
            Blood Bank Inventory & Cross-Matching
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time ABO/Rh blood stock levels, STAT cross-match requisitions, donor registries, and transfusion logs.
          </p>
        </div>

        <button
          onClick={() => setShowRequestModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-md shadow-rose-900/30"
        >
          <Plus className="w-4 h-4" />
          <span>New Blood Requisition</span>
        </button>
      </div>

      {/* ABO Blood Group Matrix Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {stock.map((item) => {
          const isLow = item.units_available <= item.min_threshold;
          return (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border text-center transition-all ${
                isLow
                  ? 'bg-rose-950/30 border-rose-800/60 text-rose-300'
                  : 'bg-slate-900 border-slate-800 text-slate-200'
              }`}
            >
              <div className="text-xl font-extrabold text-white">{item.blood_group}</div>
              <div className="text-2xl font-extrabold text-rose-400 mt-1">
                {item.units_available}
              </div>
              <div className="text-[10px] text-slate-400 uppercase mt-0.5">Units Available</div>
              {isLow && (
                <div className="mt-2 text-[9px] font-bold text-rose-400 bg-rose-950 px-1 py-0.5 rounded border border-rose-800">
                  Critical Low
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Blood Requisitions Table */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <Droplet className="w-4 h-4 text-rose-400" />
          Active Cross-Match & Transfusion Requisitions
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <th className="pb-3">Patient</th>
                <th className="pb-3">Blood Group</th>
                <th className="pb-3">Units Required</th>
                <th className="pb-3">Urgency</th>
                <th className="pb-3">Requested By</th>
                <th className="pb-3">Requested At</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {requests.map((req) => (
                <tr key={req.id} className="text-slate-200 hover:bg-slate-850">
                  <td className="py-3 font-bold text-white">{req.patient_name}</td>
                  <td className="py-3 font-bold text-rose-400">{req.blood_group}</td>
                  <td className="py-3 font-mono font-bold">{req.units_required} Units</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded bg-rose-950 text-rose-400 border border-rose-800 font-bold text-[10px]">
                      {req.urgency}
                    </span>
                  </td>
                  <td className="py-3 text-slate-300">{req.requested_by}</td>
                  <td className="py-3 text-slate-400 text-[11px]">{req.created_at}</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-bold text-[10px]">
                      {req.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Droplet className="w-5 h-5 text-rose-500" />
              Emergency Blood Requisition
            </h3>

            <form onSubmit={handleRequestSubmit} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Patient</label>
                <select
                  value={requestForm.patient_id}
                  onChange={(e) => setRequestForm({ ...requestForm, patient_id: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.blood_group})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Blood Group</label>
                  <select
                    value={requestForm.blood_group}
                    onChange={(e) => setRequestForm({ ...requestForm, blood_group: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                  >
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Units Required</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={requestForm.units_required}
                    onChange={(e) => setRequestForm({ ...requestForm, units_required: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Urgency</label>
                <select
                  value={requestForm.urgency}
                  onChange={(e) => setRequestForm({ ...requestForm, urgency: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                >
                  <option value="STAT Emergency">STAT Emergency (&lt; 15 mins)</option>
                  <option value="Urgent">Urgent (&lt; 1 Hour)</option>
                  <option value="Routine">Routine Elective</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-md"
                >
                  Submit Blood Requisition
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
