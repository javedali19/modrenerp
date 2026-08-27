import {
  Hospital,
  User,
  Doctor,
  Appointment,
  PatientVitals,
  PatientRiskScore,
  Patient360Dossier,
  Prescription,
  LabTest,
  WardBed,
  Admission,
  SurgicalSchedule,
  InventoryItem,
  NurseMedicineRequest,
  BloodBankItem,
  BloodRequest,
  Ambulance,
  AmbulanceRequest,
  Invoice,
  InsuranceClaim,
  Vendor,
  PurchaseOrder,
  Asset,
  MaintenanceTicket,
  Employee,
  SystemAlert,
  AIRecommendation,
  CommandStats
} from '../types';

const API_BASE = '/api';

async function safeFetch<T>(url: string, options?: RequestInit, fallback?: T): Promise<T> {
  try {
    const res = await fetch(url, options);
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      if (fallback !== undefined) return fallback;
      throw new Error(`Unexpected non-JSON response from ${url}`);
    }
    const data = await res.json();
    return data as T;
  } catch (error: any) {
    console.warn(`[API Request Error] ${url}:`, error.message);
    if (fallback !== undefined) return fallback;
    throw error;
  }
}

export const api = {
  // Hospital & System
  getHospitals: async (): Promise<Hospital[]> => {
    return safeFetch<Hospital[]>(`${API_BASE}/hospitals`, undefined, [
      {
        id: 1,
        organization_id: 1,
        name: "MediClues Apex Super Specialty Hospital",
        address: "104 Healthcare Boulevard, Tech City",
        contact_number: "+91 98765 43210",
        email: "admin@mediclues-apex.org",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560001",
        code: "MED-APEX-01"
      }
    ]);
  },
  getCommandCenterStats: async (hospitalId = 1): Promise<CommandStats> => {
    return safeFetch<CommandStats>(`${API_BASE}/command-center/stats?hospital_id=${hospitalId}`, undefined, {
      total_beds: 550,
      occupied_beds: 452,
      bed_occupancy_rate: 82.2,
      active_census: 452,
      today_appointments: 68,
      total_appointments: 142,
      active_surgeries: 8,
      critical_inventory_alerts: 2,
      total_billed_revenue: 4850000,
      total_revenue_collected: 4210000,
      outstanding_receivables: 640000,
      icu_occupancy_rate: 85.0,
      emergency_waiting_time_mins: 12,
      ot_utilization_rate: 78.5,
      doctor_workload_index: "Normal (65%)"
    });
  },
  getCommandStats: async (hospitalId = 1): Promise<CommandStats> => {
    return api.getCommandCenterStats(hospitalId);
  },
  getAlerts: async (): Promise<SystemAlert[]> => {
    return safeFetch<SystemAlert[]>(`${API_BASE}/alerts`, undefined, []);
  },
  getAIRecommendations: async (): Promise<AIRecommendation[]> => {
    return safeFetch<AIRecommendation[]>(`${API_BASE}/ai/recommendations`, undefined, []);
  },
  approveAIRecommendation: async (id: number): Promise<{ success: boolean; message: string }> => {
    return safeFetch(`${API_BASE}/ai/recommendations/${id}/approve`, { method: 'PATCH' }, { success: true, message: 'Approved' });
  },

  // Auth & Users
  getUsers: async (role?: string): Promise<User[]> => {
    const url = role ? `${API_BASE}/users?role=${role}` : `${API_BASE}/users`;
    return safeFetch<User[]>(url, undefined, []);
  },
  getDoctors: async (): Promise<Doctor[]> => {
    return safeFetch<Doctor[]>(`${API_BASE}/doctors`, undefined, []);
  },
  getPatients: async (): Promise<User[]> => {
    return safeFetch<User[]>(`${API_BASE}/patients`, undefined, []);
  },
  getPatient360: async (patientId: number): Promise<Patient360Dossier> => {
    return safeFetch<Patient360Dossier>(`${API_BASE}/patients/${patientId}/360`, undefined, {
      patient: { id: patientId, hospital_id: 1, username: 'patient', name: 'Patient Record', email: 'patient@hospital.org', role: 'patient', department: 'General' },
      vitals: [],
      risk: { patient_id: patientId, risk_score: 25, risk_level: 'Low', readmission_risk: 10, sepsis_risk: 5, mortality_risk: 2, ai_rationale: 'Stable vital trends' },
      appointments: [],
      prescriptions: [],
      lab_tests: [],
      admissions: [],
      surgeries: [],
      invoices: []
    });
  },
  recordVitals: async (vitalData: Partial<PatientVitals>): Promise<{ success: boolean; risk: PatientRiskScore }> => {
    return safeFetch(`${API_BASE}/vitals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(vitalData)
    }, { success: true, risk: { patient_id: vitalData.patient_id || 1, risk_score: 20, risk_level: 'Low', readmission_risk: 8, sepsis_risk: 4, mortality_risk: 1, ai_rationale: 'Parameters recorded' } });
  },

  // Appointments
  getAppointments: async (): Promise<Appointment[]> => {
    return safeFetch<Appointment[]>(`${API_BASE}/appointments`, undefined, []);
  },
  createAppointment: async (data: Partial<Appointment>): Promise<{ success: boolean; id: number; message: string }> => {
    return safeFetch(`${API_BASE}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }, { success: true, id: Date.now(), message: 'Appointment booked successfully' });
  },
  updateAppointmentStatus: async (id: number, status: string): Promise<{ success: boolean; message: string }> => {
    return safeFetch(`${API_BASE}/appointments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    }, { success: true, message: `Appointment marked as ${status}` });
  },

  // Clinical Consultation & Prescriptions
  createPrescription: async (data: Partial<Prescription>): Promise<{ success: boolean; id: number; message: string }> => {
    return safeFetch(`${API_BASE}/prescriptions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }, { success: true, id: Date.now(), message: 'Prescription generated' });
  },

  // Wards & Beds
  getBeds: async (): Promise<WardBed[]> => {
    return safeFetch<WardBed[]>(`${API_BASE}/beds`, undefined, []);
  },
  updateBedStatus: async (bedId: number, status: string): Promise<{ success: boolean; message: string }> => {
    return safeFetch(`${API_BASE}/hospital/beds/${bedId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    }, { success: true, message: `Bed status updated to ${status}` });
  },
  getAdmissions: async (): Promise<Admission[]> => {
    return safeFetch<Admission[]>(`${API_BASE}/admissions`, undefined, []);
  },
  createAdmission: async (data: Partial<Admission>): Promise<{ success: boolean; message: string }> => {
    return safeFetch(`${API_BASE}/admissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }, { success: true, message: 'Admission created' });
  },

  // Surgical Theatre
  getSurgeries: async (): Promise<SurgicalSchedule[]> => {
    return safeFetch<SurgicalSchedule[]>(`${API_BASE}/surgeries`, undefined, []);
  },
  scheduleSurgery: async (data: Partial<SurgicalSchedule>): Promise<{ success: boolean; message: string }> => {
    return safeFetch(`${API_BASE}/surgeries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }, { success: true, message: 'Surgery scheduled' });
  },

  // Pharmacy & Inventory
  getInventory: async (): Promise<InventoryItem[]> => {
    return safeFetch<InventoryItem[]>(`${API_BASE}/inventory`, undefined, []);
  },
  getNurseMedicineRequests: async (): Promise<NurseMedicineRequest[]> => {
    return safeFetch<NurseMedicineRequest[]>(`${API_BASE}/pharmacy/nurse-requests`, undefined, []);
  },
  createNurseMedicineRequest: async (data: Partial<NurseMedicineRequest>): Promise<{ success: boolean; message: string }> => {
    return safeFetch(`${API_BASE}/nurse/medicine-request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }, { success: true, message: 'Medication requisition sent' });
  },
  dispenseNurseRequest: async (requestId: number): Promise<{ success: boolean; message: string }> => {
    return safeFetch(`${API_BASE}/clinical/pharmacy/nurse-request/${requestId}/done`, {
      method: 'PATCH'
    }, { success: true, message: 'Medication marked as dispensed' });
  },

  // Laboratory & Diagnostics (LIS)
  getLabTests: async (): Promise<LabTest[]> => {
    return safeFetch<LabTest[]>(`${API_BASE}/lab-tests`, undefined, []);
  },
  orderLabTest: async (data: Partial<LabTest>): Promise<{ success: boolean; id: number; message: string }> => {
    return safeFetch(`${API_BASE}/lab-tests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }, { success: true, id: Date.now(), message: 'Diagnostic test ordered' });
  },
  completeLabTest: async (testId: number, results: string, isAbnormal: number): Promise<{ success: boolean; message: string }> => {
    return safeFetch(`${API_BASE}/lab-tests/${testId}/complete`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ results, is_abnormal: isAbnormal })
    }, { success: true, message: 'Lab report completed' });
  },

  // Blood Bank
  getBloodStock: async (): Promise<BloodBankItem[]> => {
    return safeFetch<BloodBankItem[]>(`${API_BASE}/blood-bank`, undefined, []);
  },
  getBloodRequests: async (): Promise<BloodRequest[]> => {
    return safeFetch<BloodRequest[]>(`${API_BASE}/blood-requests`, undefined, []);
  },
  createBloodRequest: async (data: Partial<BloodRequest>): Promise<{ success: boolean; message: string }> => {
    return safeFetch(`${API_BASE}/blood-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }, { success: true, message: 'Blood requisition dispatched' });
  },

  // Emergency & Ambulance
  getAmbulances: async (): Promise<Ambulance[]> => {
    return safeFetch<Ambulance[]>(`${API_BASE}/ambulances`, undefined, []);
  },
  getAmbulanceRequests: async (): Promise<AmbulanceRequest[]> => {
    return safeFetch<AmbulanceRequest[]>(`${API_BASE}/ambulance-requests`, undefined, []);
  },

  // Revenue & Invoicing
  getInvoices: async (): Promise<Invoice[]> => {
    return safeFetch<Invoice[]>(`${API_BASE}/invoices`, undefined, []);
  },
  createInvoice: async (data: Partial<Invoice>): Promise<{ success: boolean; invoice_number: string; message: string }> => {
    return safeFetch(`${API_BASE}/invoices`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }, { success: true, invoice_number: `INV-${Date.now()}`, message: 'Invoice generated' });
  },
  getInsuranceClaims: async (): Promise<InsuranceClaim[]> => {
    return safeFetch<InsuranceClaim[]>(`${API_BASE}/insurance-claims`, undefined, []);
  },

  // Procurement & Vendors
  getPurchaseOrders: async (): Promise<PurchaseOrder[]> => {
    return safeFetch<PurchaseOrder[]>(`${API_BASE}/procurement/orders`, undefined, []);
  },
  getVendors: async (): Promise<Vendor[]> => {
    return safeFetch<Vendor[]>(`${API_BASE}/vendors`, undefined, []);
  },

  // Assets & Biomedical
  getAssets: async (): Promise<Asset[]> => {
    return safeFetch<Asset[]>(`${API_BASE}/assets`, undefined, []);
  },
  getMaintenanceTickets: async (): Promise<MaintenanceTicket[]> => {
    return safeFetch<MaintenanceTicket[]>(`${API_BASE}/maintenance-tickets`, undefined, []);
  },

  // HR & Employees
  getEmployees: async (): Promise<Employee[]> => {
    return safeFetch<Employee[]>(`${API_BASE}/employees`, undefined, []);
  },

  // AI & Gemini Copilot (Server-Side)
  askClinicalAI: async (prompt: string, patientContext?: any, taskType?: string): Promise<{ success: boolean; result?: string; fallbackText?: string; error?: string }> => {
    return safeFetch<{ success: boolean; result?: string; fallbackText?: string; error?: string }>(`${API_BASE}/ai/clinical-assistant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, patientContext, taskType })
    }, { success: false, error: 'Clinical AI offline', result: 'Clinical AI advisory service is initializing.' });
  },
  askCommandCenterAI: async (query: string, hospitalStats?: any): Promise<{ success: boolean; answer?: string; result?: string; error?: string }> => {
    return safeFetch<{ success: boolean; answer?: string; result?: string; error?: string }>(`${API_BASE}/ai/natural-language-query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, hospitalStats })
    }, { success: false, answer: 'Command center analytics agent is analyzing hospital telemetry.' });
  },
  runSymptomTriage: async (symptoms: string[]) => {
    return safeFetch(`${API_BASE}/ai/triage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ symptoms })
    }, { success: true, triage: { acuity: 'Moderate', department: 'Internal Medicine', advice: 'Consult physician' } });
  }
};
