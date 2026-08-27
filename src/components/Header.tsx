import React, { useState } from 'react';
import {
  Building2,
  Search,
  Bell,
  Sparkles,
  ChevronDown,
  UserCircle2,
  Shield,
  Clock,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { Hospital, User } from '../types';

interface HeaderProps {
  hospitals?: Hospital[];
  selectedHospitalId?: number;
  setSelectedHospitalId?: (id: number) => void;
  selectedHospital?: Hospital | null;
  onSelectHospital?: (h: Hospital) => void;
  currentUser?: User;
  onSwitchUser?: (role: string) => void;
  onOpenCommand?: () => void;
  onOpenCommandPalette?: () => void;
  onNavigateToAI?: () => void;
  stats?: any;
  unreadAlertsCount?: number;
}

const defaultUser: User = {
  id: 1,
  hospital_id: 1,
  username: 'admin',
  name: 'Dr. Alexander Wright',
  email: 'cmo@apexhealth.org',
  role: 'super_admin'
};

export const Header: React.FC<HeaderProps> = ({
  hospitals = [],
  selectedHospitalId = 1,
  setSelectedHospitalId,
  selectedHospital,
  onSelectHospital,
  currentUser = defaultUser,
  onSwitchUser,
  onOpenCommand,
  onOpenCommandPalette,
  onNavigateToAI,
  stats,
  unreadAlertsCount = 0
}) => {
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showHospitalDropdown, setShowHospitalDropdown] = useState(false);

  const activeHospital = selectedHospital || hospitals.find(h => h.id === selectedHospitalId) || {
    id: 1,
    name: 'Apex Super Specialty Hospital',
    code: 'MED-APEX-01',
    city: 'Bengaluru',
    state: 'Karnataka',
    country: 'India',
    address: '14 Healthcare Blvd',
    phone: '+91 80 4455 6677',
    email: 'contact@apexhealth.org',
    bed_capacity: 550,
    active_beds: 492
  };

  const handleOpenCommand = () => {
    if (onOpenCommandPalette) onOpenCommandPalette();
    else if (onOpenCommand) onOpenCommand();
  };

  const user = currentUser || defaultUser;
  const userName = user?.name || 'Administrator';
  const userInitial = userName.charAt(0) || 'A';
  const userRole = user?.role || 'super_admin';

  const demoRoles = [
    { role: 'super_admin', label: 'Dr. Alexander Wright', subtitle: 'Chief Medical Officer / Super Admin' },
    { role: 'hospital_admin', label: 'Sarah Jenkins', subtitle: 'Hospital Operations Administrator' },
    { role: 'doctor', label: 'Dr. Rajesh Sharma', subtitle: 'Senior Interventional Cardiologist' },
    { role: 'nurse', label: 'Nurse Emily Watson', subtitle: 'Head ICU Nurse' },
    { role: 'lab', label: 'David Chen', subtitle: 'Senior Lab Biochemist' },
    { role: 'pharmacy', label: 'Ananya Reddy', subtitle: 'Chief Pharmacist' },
    { role: 'patient', label: 'John Doe', subtitle: 'Inpatient (Cardiology)' }
  ];

  return (
    <header id="main_header" className="h-16 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-6 flex items-center justify-between sticky top-0 z-30 select-none">
      {/* Left: Hospital / Branch Switcher */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <button
            id="hospital_selector_btn"
            onClick={() => setShowHospitalDropdown(!showHospitalDropdown)}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 text-xs font-medium text-slate-200 transition-colors"
          >
            <Building2 className="w-4 h-4 text-cyan-400" />
            <div className="text-left">
              <div className="font-semibold text-slate-100 truncate max-w-[200px]">
                {activeHospital.name}
              </div>
              <div className="text-[10px] text-slate-400 font-mono">
                {activeHospital.code} • {activeHospital.city}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-1" />
          </button>

          {showHospitalDropdown && (
            <div className="absolute left-0 mt-2 w-72 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1 z-50">
              <div className="px-3 py-2 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-700/60">
                Hospital Network Branches
              </div>
              {hospitals.length > 0 ? (
                hospitals.map((h) => (
                  <button
                    key={h.id}
                    onClick={() => {
                      if (onSelectHospital) onSelectHospital(h);
                      if (setSelectedHospitalId) setSelectedHospitalId(h.id);
                      setShowHospitalDropdown(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-700/50 ${
                      activeHospital.id === h.id ? 'bg-cyan-900/30 text-cyan-300 font-semibold' : 'text-slate-200'
                    }`}
                  >
                    <div>
                      <div>{h.name}</div>
                      <div className="text-[10px] text-slate-400">{h.code} • {h.city}</div>
                    </div>
                    {activeHospital.id === h.id && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
                  </button>
                ))
              ) : (
                <div className="px-3 py-2 text-xs text-slate-400">Apex Super Specialty Hospital (HQ)</div>
              )}
            </div>
          )}
        </div>

        {/* Global Search / Command Bar */}
        <button
          id="global_search_trigger"
          onClick={handleOpenCommand}
          className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-950/60 border border-slate-800 hover:border-slate-700 text-xs text-slate-400 hover:text-slate-200 transition-all w-64"
        >
          <Search className="w-3.5 h-3.5 text-slate-500" />
          <span>Search patient, doctor, bed, ICD-10...</span>
          <kbd className="ml-auto text-[10px] font-mono bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded border border-slate-700">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right: AI Copilot Badge + Alerts + Role Switcher */}
      <div className="flex items-center gap-3">
        {/* Gemini AI Status Badge */}
        <button
          onClick={onNavigateToAI}
          className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-cyan-950/60 to-blue-950/60 border border-cyan-500/30 text-xs text-cyan-300 hover:border-cyan-400/60 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span className="font-semibold text-[11px]">Gemini 3.7 Flash Copilot Active</span>
        </button>

        {/* Notifications / Alerts */}
        <div className="relative">
          <button
            id="notifications_btn"
            className="relative p-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-300 transition-colors border border-slate-700/60"
          >
            <Bell className="w-4 h-4" />
            {unreadAlertsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-bounce">
                {unreadAlertsCount}
              </span>
            )}
          </button>
        </div>

        {/* Role Switcher Dropdown */}
        <div className="relative">
          <button
            id="role_switcher_btn"
            onClick={() => setShowRoleDropdown(!showRoleDropdown)}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 text-xs text-slate-200 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-cyan-600/30 text-cyan-400 flex items-center justify-center font-bold text-xs border border-cyan-500/40">
              {userInitial}
            </div>
            <div className="text-left hidden sm:block">
              <div className="font-semibold text-slate-100 leading-tight">{userName}</div>
              <div className="text-[10px] text-cyan-400 uppercase tracking-wider font-mono">
                {userRole.replace('_', ' ')}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showRoleDropdown && (
            <div className="absolute right-0 mt-2 w-72 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1 z-50">
              <div className="px-3 py-2 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-700/60 flex items-center justify-between">
                <span>Switch Enterprise Role</span>
                <Shield className="w-3 h-3 text-cyan-400" />
              </div>
              <div className="max-h-72 overflow-y-auto">
                {demoRoles.map((r) => (
                  <button
                    key={r.role}
                    onClick={() => {
                      if (onSwitchUser) onSwitchUser(r.role);
                      setShowRoleDropdown(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-700/50 ${
                      userRole === r.role ? 'bg-cyan-900/30 text-cyan-300 font-semibold' : 'text-slate-200'
                    }`}
                  >
                    <div>
                      <div className="font-medium">{r.label}</div>
                      <div className="text-[10px] text-slate-400">{r.subtitle}</div>
                    </div>
                    {userRole === r.role && <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
