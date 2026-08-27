import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { HospitalCommandCenter } from './components/HospitalCommandCenter';
import { Patient360Workspace } from './components/Patient360Workspace';
import { DoctorWorkspace } from './components/DoctorWorkspace';
import { BedManagementWorkspace } from './components/BedManagementWorkspace';
import { OperatingTheatreWorkspace } from './components/OperatingTheatreWorkspace';
import { PharmacyInventoryWorkspace } from './components/PharmacyInventoryWorkspace';
import { LabDiagnosticsWorkspace } from './components/LabDiagnosticsWorkspace';
import { EmergencyAmbulanceWorkspace } from './components/EmergencyAmbulanceWorkspace';
import { BloodBankWorkspace } from './components/BloodBankWorkspace';
import { RevenueBillingWorkspace } from './components/RevenueBillingWorkspace';
import { ProcurementSupplyWorkspace } from './components/ProcurementSupplyWorkspace';
import { HRStaffingWorkspace } from './components/HRStaffingWorkspace';
import { BiomedicalAssetsWorkspace } from './components/BiomedicalAssetsWorkspace';
import { AIActionCenterWorkspace } from './components/AIActionCenterWorkspace';
import { CommandPalette } from './components/CommandPalette';
import { ActiveTab, CommandStats, Hospital, User } from './types';
import { api } from './services/api';

const roleProfiles: Record<string, User> = {
  super_admin: {
    id: 1,
    hospital_id: 1,
    username: 'cmo_wright',
    name: 'Dr. Alexander Wright',
    email: 'cmo@apexhealth.org',
    role: 'super_admin',
    department: 'Executive Medical Board'
  },
  hospital_admin: {
    id: 2,
    hospital_id: 1,
    username: 'admin_jenkins',
    name: 'Sarah Jenkins',
    email: 'operations@apexhealth.org',
    role: 'hospital_admin',
    department: 'Hospital Administration'
  },
  doctor: {
    id: 3,
    hospital_id: 1,
    username: 'dr_sharma',
    name: 'Dr. Rajesh Sharma',
    email: 'dr.sharma@apexhealth.org',
    role: 'doctor',
    department: 'Cardiology',
    specialization: 'Senior Interventional Cardiologist'
  },
  nurse: {
    id: 4,
    hospital_id: 1,
    username: 'nurse_watson',
    name: 'Emily Watson, RN',
    email: 'e.watson@apexhealth.org',
    role: 'nurse',
    department: 'Intensive Care Unit (ICU)'
  },
  lab: {
    id: 5,
    hospital_id: 1,
    username: 'lab_chen',
    name: 'David Chen',
    email: 'd.chen@apexhealth.org',
    role: 'lab',
    department: 'Pathology & Biochemistry'
  },
  pharmacy: {
    id: 6,
    hospital_id: 1,
    username: 'pharm_reddy',
    name: 'Ananya Reddy, PharmD',
    email: 'a.reddy@apexhealth.org',
    role: 'pharmacy',
    department: 'Central Inpatient Pharmacy'
  },
  patient: {
    id: 7,
    hospital_id: 1,
    username: 'patient_doe',
    name: 'John Doe',
    email: 'john.doe@patientportal.org',
    role: 'patient',
    department: 'Cardiology Inpatient Ward'
  }
};

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('command-center');
  const [stats, setStats] = useState<CommandStats | null>(null);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [selectedHospitalId, setSelectedHospitalId] = useState<number>(1);
  const [currentUser, setCurrentUser] = useState<User>(roleProfiles.super_admin);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);

  const fetchGlobalStats = async () => {
    try {
      const [st, hosps] = await Promise.all([
        api.getCommandStats(),
        api.getHospitals()
      ]);
      setStats(st);
      setHospitals(hosps);
    } catch (e) {
      console.error('Failed to load global command stats', e);
    }
  };

  useEffect(() => {
    fetchGlobalStats();
    // Poll command stats periodically for real-time telemetry
    const interval = setInterval(fetchGlobalStats, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleSwitchUser = (role: string) => {
    if (roleProfiles[role]) {
      setCurrentUser(roleProfiles[role]);
      // Contextual tab routing on role switch
      if (role === 'doctor') setActiveTab('doctor-studio');
      else if (role === 'lab') setActiveTab('lab-diagnostics');
      else if (role === 'pharmacy') setActiveTab('pharmacy-inventory');
      else if (role === 'patient') setActiveTab('patient-360');
      else if (role === 'nurse') setActiveTab('bed-matrix');
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 font-sans antialiased overflow-hidden selection:bg-cyan-500 selection:text-white">
      {/* Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
      />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header Bar */}
        <Header
          stats={stats}
          hospitals={hospitals}
          selectedHospitalId={selectedHospitalId}
          setSelectedHospitalId={setSelectedHospitalId}
          currentUser={currentUser}
          onSwitchUser={handleSwitchUser}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onNavigateToAI={() => setActiveTab('ai-operations')}
        />

        {/* Scrollable View Container */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'command-center' && (
              <HospitalCommandCenter
                stats={stats}
                onNavigate={(tab) => setActiveTab(tab)}
              />
            )}

            {activeTab === 'patient-360' && <Patient360Workspace />}

            {activeTab === 'doctor-studio' && <DoctorWorkspace />}

            {activeTab === 'bed-matrix' && <BedManagementWorkspace />}

            {activeTab === 'ot-surgical' && <OperatingTheatreWorkspace />}

            {activeTab === 'pharmacy-inventory' && <PharmacyInventoryWorkspace />}

            {activeTab === 'lab-diagnostics' && <LabDiagnosticsWorkspace />}

            {activeTab === 'emergency-fleet' && <EmergencyAmbulanceWorkspace />}

            {activeTab === 'blood-bank' && <BloodBankWorkspace />}

            {activeTab === 'revenue-billing' && <RevenueBillingWorkspace />}

            {activeTab === 'procurement-supply' && <ProcurementSupplyWorkspace />}

            {activeTab === 'hr-staffing' && <HRStaffingWorkspace />}

            {activeTab === 'biomedical-assets' && <BiomedicalAssetsWorkspace />}

            {activeTab === 'ai-operations' && (
              <AIActionCenterWorkspace stats={stats} />
            )}
          </div>
        </main>
      </div>

      {/* Global Cmd+K Command Palette */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelectTab={(tab) => setActiveTab(tab)}
      />
    </div>
  );
}
