import React from 'react';
import {
  Activity,
  Users,
  Calendar,
  Bed,
  Stethoscope,
  FlaskConical,
  Pill,
  Droplet,
  Truck,
  Scissors,
  Receipt,
  ShoppingBag,
  Wrench,
  UserCheck,
  BrainCircuit,
  Building2,
  ShieldAlert,
  ChevronRight
} from 'lucide-react';
import { ActiveTab } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  collapsed?: boolean;
  setCollapsed?: (collapsed: boolean) => void;
  userRole?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuSections = [
    {
      title: 'OPERATIONAL COMMAND',
      items: [
        { id: 'command-center' as ActiveTab, label: 'Command Center', icon: Activity, badge: 'Live' },
        { id: 'ai-operations' as ActiveTab, label: 'AI Operations & Triage', icon: BrainCircuit, badge: 'Gemini' },
        { id: 'emergency-fleet' as ActiveTab, label: 'Emergency & Fleet', icon: Truck, alertCount: 2 },
      ]
    },
    {
      title: 'CLINICAL SERVICES',
      items: [
        { id: 'doctor-studio' as ActiveTab, label: 'Doctor OPD Studio', icon: Stethoscope },
        { id: 'patient-360' as ActiveTab, label: 'Patient 360 Dossier', icon: Users },
        { id: 'bed-matrix' as ActiveTab, label: 'IPD & Bed Matrix', icon: Bed },
        { id: 'ot-surgical' as ActiveTab, label: 'OT & Surgeries', icon: Scissors },
        { id: 'lab-diagnostics' as ActiveTab, label: 'Diagnostic Lab (LIS)', icon: FlaskConical },
        { id: 'pharmacy-inventory' as ActiveTab, label: 'Pharmacy & Stock', icon: Pill, alertCount: 1 },
        { id: 'blood-bank' as ActiveTab, label: 'Blood Bank Hub', icon: Droplet },
      ]
    },
    {
      title: 'ENTERPRISE & ADMIN',
      items: [
        { id: 'revenue-billing' as ActiveTab, label: 'Revenue & TPA Claims', icon: Receipt },
        { id: 'procurement-supply' as ActiveTab, label: 'Procurement & POs', icon: ShoppingBag },
        { id: 'biomedical-assets' as ActiveTab, label: 'Biomedical Assets', icon: Wrench },
        { id: 'hr-staffing' as ActiveTab, label: 'HR, Staff & Payroll', icon: UserCheck },
      ]
    }
  ];

  return (
    <aside id="main_sidebar" className="w-64 bg-slate-900 text-slate-200 flex flex-col shrink-0 border-r border-slate-800 select-none h-screen sticky top-0">
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-900/30">
          <Activity className="w-6 h-6 text-white" />
        </div>
        <div>
          <div className="font-bold text-base tracking-tight text-white flex items-center gap-1.5">
            MediClues<span className="text-cyan-400 font-extrabold">+</span>
          </div>
          <div className="text-[11px] text-slate-400 font-medium">Enterprise Python ERP</div>
        </div>
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 custom-scrollbar">
        {menuSections.map((section, idx) => (
          <div key={idx} className="space-y-1">
            <div className="px-3 text-[10px] font-semibold text-slate-400 tracking-wider uppercase mb-2">
              {section.title}
            </div>
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav_${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-cyan-600/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-cyan-950 text-cyan-400 border border-cyan-800/60">
                      {item.badge}
                    </span>
                  )}
                  {item.alertCount && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                      {item.alertCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer System Status */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/60">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
          <span className="flex items-center gap-1.5 text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Python Core Engine
          </span>
          <span className="text-[10px] font-mono text-emerald-400">v2.0.0</span>
        </div>
        <div className="text-[10px] text-slate-400 truncate">
          Active Node: <span className="text-slate-300">SQLite + Python 3.10</span>
        </div>
      </div>
    </aside>
  );
};
