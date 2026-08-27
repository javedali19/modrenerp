import React, { useState, useEffect } from 'react';
import { UserCheck, Clock, DollarSign, Plus, CheckCircle2, Shield } from 'lucide-react';
import { Employee } from '../types';
import { api } from '../services/api';

export const HRStaffingWorkspace: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);

  const loadData = async () => {
    try {
      const emps = await api.getEmployees();
      setEmployees(emps);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const defaultEmployees = [
    { code: 'EMP-001', name: 'Dr. Alexander Wright', role: 'Chief Medical Officer', dept: 'Executive', salary: 350000, status: 'Active' },
    { code: 'EMP-002', name: 'Dr. Rajesh Sharma', role: 'Sr. Cardiologist', dept: 'Cardiology', salary: 280000, status: 'Active' },
    { code: 'EMP-003', name: 'Dr. Priya Sundaram', role: 'Consultant Neurologist', dept: 'Neurology', salary: 250000, status: 'Active' },
    { code: 'EMP-004', name: 'Dr. Srimanjunadh', role: 'Chief Orthopedic Surgeon', dept: 'Orthopedics', salary: 290000, status: 'Active' },
    { code: 'EMP-005', name: 'Nurse Emily Watson', role: 'Head ICU Nurse', dept: 'Critical Care', salary: 75000, status: 'Active' },
    { code: 'EMP-006', name: 'David Chen', role: 'Sr. Lab Biochemist', dept: 'Pathology', salary: 65000, status: 'Active' },
    { code: 'EMP-007', name: 'Ananya Reddy', role: 'Chief Pharmacist', dept: 'Central Pharmacy', salary: 70000, status: 'Active' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
              Human Capital & Credentialing
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight mt-1">
            HR, Medical Staffing & Shift Rostering
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Physician credentialing, nurse-to-patient ratio monitoring, daily biometric attendance, and automated payroll.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800 text-xs font-bold font-mono">
            Staff Strength: {defaultEmployees.length} Active
          </span>
        </div>
      </div>

      {/* Staff Directory Table */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <Shield className="w-4 h-4 text-cyan-400" />
          Clinical & Administrative Staff Registry
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <th className="pb-3">Employee Code</th>
                <th className="pb-3">Name</th>
                <th className="pb-3">Role / Designation</th>
                <th className="pb-3">Department</th>
                <th className="pb-3">Monthly Compensation</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {defaultEmployees.map((emp, i) => (
                <tr key={i} className="text-slate-200 hover:bg-slate-850">
                  <td className="py-3 font-mono font-bold text-cyan-400">{emp.code}</td>
                  <td className="py-3 font-bold text-white">{emp.name}</td>
                  <td className="py-3">{emp.role}</td>
                  <td className="py-3 text-slate-300">{emp.dept}</td>
                  <td className="py-3 font-mono font-bold">₹{emp.salary.toLocaleString()}</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold text-[10px]">
                      {emp.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
