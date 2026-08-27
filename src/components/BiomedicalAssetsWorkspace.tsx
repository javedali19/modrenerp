import React, { useState, useEffect } from 'react';
import { Wrench, AlertTriangle, CheckCircle2, Clock, Plus, ShieldCheck } from 'lucide-react';
import { Asset, MaintenanceTicket } from '../types';
import { api } from '../services/api';

export const BiomedicalAssetsWorkspace: React.FC = () => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([]);

  const defaultAssets = [
    { tag: 'AST-MRI-01', name: 'Siemens Magnetom 3.0T MRI Scanner', dept: 'Radiology', cost: 12000000, nextMaint: '2026-11-15', status: 'Operational' },
    { tag: 'AST-CT-02', name: 'GE Revolution 256-Slice CT Scanner', dept: 'Radiology', cost: 8500000, nextMaint: '2026-09-30', status: 'Operational' },
    { tag: 'AST-CATH-01', name: 'Philips Azurion 7 Biplane Cath Lab', dept: 'Cardiology', cost: 15000000, nextMaint: '2026-10-10', status: 'Operational' },
    { tag: 'AST-VENT-04', name: 'Dräger Evita V800 ICU Ventilator', dept: 'ICU Alpha', cost: 1200000, nextMaint: '2026-09-01', status: 'Calibration Required' },
    { tag: 'AST-DEFIB-01', name: 'Zoll R-Series Biphasic Defibrillator', dept: 'Emergency ER', cost: 450000, nextMaint: '2026-12-01', status: 'Operational' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
              Biomedical Engineering & Facilities
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight mt-1">
            Biomedical Assets & Equipment Maintenance
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Heavy diagnostic asset registry, calibration schedules, preventative maintenance SLAs, and breakdown ticketing.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800 text-xs font-bold font-mono">
            5 Critical Assets Tracked
          </span>
        </div>
      </div>

      {/* Asset Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {defaultAssets.map((ast, i) => (
          <div key={i} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-cyan-400">{ast.tag}</span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  ast.status === 'Operational'
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                    : 'bg-amber-950 text-amber-400 border border-amber-800'
                }`}
              >
                {ast.status}
              </span>
            </div>

            <div className="text-sm font-bold text-white">{ast.name}</div>
            <div className="text-xs text-slate-400">Department: <strong className="text-slate-300">{ast.dept}</strong></div>

            <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-500">Asset Value: ₹{(ast.cost / 100000).toFixed(1)} Lakhs</span>
              <span className="text-cyan-300 font-mono text-[11px]">Due: {ast.nextMaint}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
