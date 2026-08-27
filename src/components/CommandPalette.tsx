import React, { useState, useEffect } from 'react';
import {
  Search,
  Users,
  Stethoscope,
  Bed,
  Pill,
  FlaskConical,
  Scissors,
  Receipt,
  Truck,
  Droplet,
  BrainCircuit,
  X
} from 'lucide-react';
import { ActiveTab } from '../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTab: (tab: ActiveTab) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose, onSelectTab }) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Trigger open from parent
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const quickNavItems: { id: ActiveTab; label: string; icon: any; category: string }[] = [
    { id: 'command-center', label: 'Hospital Executive Command Center', icon: BrainCircuit, category: 'Navigation' },
    { id: 'patient-360', label: 'Patient 360 Workspace & EHR', icon: Users, category: 'Clinical' },
    { id: 'doctor-studio', label: 'Doctor OPD Consultation Desk & Rx', icon: Stethoscope, category: 'Clinical' },
    { id: 'bed-matrix', label: 'IPD Ward & Bed Matrix', icon: Bed, category: 'Inpatient' },
    { id: 'ot-surgical', label: 'Operating Theatre (OT) Suites & WHO Checklist', icon: Scissors, category: 'Surgical' },
    { id: 'pharmacy-inventory', label: 'Pharmacy & Drug Inventory Dispensing', icon: Pill, category: 'Supply Chain' },
    { id: 'lab-diagnostics', label: 'Laboratory Diagnostics (LIS) & Pathology', icon: FlaskConical, category: 'Diagnostic' },
    { id: 'emergency-fleet', label: 'Emergency Dispatch & Ambulance Telemetry', icon: Truck, category: 'Emergency' },
    { id: 'blood-bank', label: 'Blood Bank & STAT Cross-Match', icon: Droplet, category: 'Transfusion' },
    { id: 'revenue-billing', label: 'Revenue Cycle, Billing & TPA Claims', icon: Receipt, category: 'Finance' },
    { id: 'ai-operations', label: 'AI Operations & Gemini Clinical Copilot', icon: BrainCircuit, category: 'AI Intelligence' },
  ];

  const filtered = quickNavItems.filter(item =>
    item.label.toLowerCase().includes(query.toLowerCase()) ||
    item.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-start justify-center pt-24 p-4">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Input Bar */}
        <div className="p-4 border-b border-slate-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-cyan-400 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Type a command, patient, department, or module..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="p-2 max-h-80 overflow-y-auto space-y-1">
          {filtered.length > 0 ? (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    onClose();
                  }}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-800 cursor-pointer text-xs text-slate-300 hover:text-white transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-950 flex items-center justify-center border border-slate-800 text-cyan-400">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-semibold text-white">{item.label}</div>
                      <div className="text-[10px] text-slate-500">{item.category}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                    Jump to ↵
                  </span>
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center text-xs text-slate-500">
              No matching modules or actions found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
