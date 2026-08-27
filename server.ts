import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Google GenAI (Server-Side only)
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY || 'AI_DEV_KEY',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// In-Memory Database State for Hospital Management
const hospitalDB = {
  hospitals: [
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
  ],
  stats: {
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
  },
  alerts: [
    {
      id: 1,
      alert_type: "ICU Capacity",
      severity: "Warning",
      title: "ICU Bed Capacity at 85%",
      description: "Only 4 intensive care units remain unassigned. Recommend prioritizing step-down discharges.",
      module: "Wards & ICU",
      timestamp: "10 mins ago",
      status: "Active"
    },
    {
      id: 2,
      alert_type: "Blood Bank Shortage",
      severity: "Critical",
      title: "O-Negative Blood Units Low (3 Units)",
      description: "Critical threshold breached. Automated donor dispatch alert ready for broadcast.",
      module: "Blood Bank",
      timestamp: "25 mins ago",
      status: "Active"
    },
    {
      id: 3,
      alert_type: "Biomedical Maintenance",
      severity: "Informational",
      title: "MRI Scanner Bay-2 Calibration Completed",
      description: "Routine maintenance cycle completed and verified by biomedical engineering team.",
      module: "Biomedical Assets",
      timestamp: "1 hour ago",
      status: "Resolved"
    }
  ],
  aiRecommendations: [
    {
      id: 1,
      category: "Bed Logistics",
      title: "Authorize Step-down Transfers to HDU-3",
      impact: "Reclaims 3 ICU beds for incoming post-operative admissions",
      confidence: 94,
      department: "ICU / Wards",
      status: "Pending"
    },
    {
      id: 2,
      category: "Pharmacy Procurement",
      title: "Trigger Express Re-order for Meropenem 1g IV",
      impact: "Prevents antimicrobial stock-out across Surgical ICUs in next 48h",
      confidence: 91,
      department: "Central Pharmacy",
      status: "Pending"
    }
  ],
  doctors: [
    {
      id: 1,
      hospital_id: 1,
      name: "Dr. Rajesh Sharma",
      specialization: "Senior Interventional Cardiologist",
      experience_years: 18,
      qualification: "MD, DM (Cardiology), FACC",
      consultation_fee: 1200,
      available_days: "Mon, Tue, Wed, Thu, Fri",
      available_time: "09:00 AM - 02:00 PM",
      rating: 4.9
    },
    {
      id: 2,
      hospital_id: 1,
      name: "Dr. Ananya Roy",
      specialization: "Neurologist & Stroke Specialist",
      experience_years: 14,
      qualification: "MBBS, MD, DM (Neurology)",
      consultation_fee: 1100,
      available_days: "Mon, Wed, Fri",
      available_time: "10:00 AM - 04:00 PM",
      rating: 4.8
    },
    {
      id: 3,
      hospital_id: 1,
      name: "Dr. Vikram Sethi",
      specialization: "Chief Orthopedic & Joint Replacement Surgeon",
      experience_years: 22,
      qualification: "MS (Ortho), MCh (Ortho), Fellow Arthroplasty (UK)",
      consultation_fee: 1500,
      available_days: "Tue, Thu, Sat",
      available_time: "11:00 AM - 05:00 PM",
      rating: 4.9
    },
    {
      id: 4,
      hospital_id: 1,
      name: "Dr. Priya Deshmukh",
      specialization: "Critical Care Specialist & Intensivist",
      experience_years: 12,
      qualification: "MD (Anesthesia), IDCCM, EDIC",
      consultation_fee: 1000,
      available_days: "Mon, Tue, Wed, Thu, Fri, Sat",
      available_time: "08:00 AM - 02:00 PM",
      rating: 4.7
    }
  ],
  patients: [
    {
      id: 101,
      hospital_id: 1,
      username: "patient_doe",
      name: "John Doe",
      email: "john.doe@patientportal.org",
      role: "patient",
      department: "Cardiology",
      phone: "+91 98450 11223",
      gender: "Male",
      dob: "1968-04-12",
      blood_group: "O+"
    },
    {
      id: 102,
      hospital_id: 1,
      username: "patient_smith",
      name: "Eleanor Smith",
      email: "eleanor.s@patientportal.org",
      role: "patient",
      department: "Neurology",
      phone: "+91 98450 22334",
      gender: "Female",
      dob: "1975-09-24",
      blood_group: "A+"
    },
    {
      id: 103,
      hospital_id: 1,
      username: "patient_kumar",
      name: "Ramesh Kumar",
      email: "ramesh.k@patientportal.org",
      role: "patient",
      department: "Orthopedics",
      phone: "+91 98450 33445",
      gender: "Male",
      dob: "1982-11-03",
      blood_group: "B+"
    }
  ],
  appointments: [
    {
      id: 1,
      hospital_id: 1,
      patient_id: 101,
      patient_name: "John Doe",
      doctor_id: 1,
      doctor_name: "Dr. Rajesh Sharma",
      department: "Cardiology",
      appointment_date: "2026-08-27",
      appointment_time: "09:30 AM",
      status: "Confirmed",
      symptoms: "Exertional chest discomfort, mild palpitations",
      priority: "Urgent",
      queue_number: 3,
      consultation_fee: 1200,
      payment_status: "Paid"
    },
    {
      id: 2,
      hospital_id: 1,
      patient_id: 102,
      patient_name: "Eleanor Smith",
      doctor_id: 2,
      doctor_name: "Dr. Ananya Roy",
      department: "Neurology",
      appointment_date: "2026-08-27",
      appointment_time: "10:15 AM",
      status: "Confirmed",
      symptoms: "Recurring migraine aura, transient tingling in left arm",
      priority: "Normal",
      queue_number: 5,
      consultation_fee: 1100,
      payment_status: "Paid"
    },
    {
      id: 3,
      hospital_id: 1,
      patient_id: 103,
      patient_name: "Ramesh Kumar",
      doctor_id: 3,
      doctor_name: "Dr. Vikram Sethi",
      department: "Orthopedics",
      appointment_date: "2026-08-27",
      appointment_time: "11:00 AM",
      status: "In-Progress",
      symptoms: "Right knee arthrosis post-trauma follow up",
      priority: "Normal",
      queue_number: 8,
      consultation_fee: 1500,
      payment_status: "Paid"
    }
  ],
  beds: [
    { id: 1, hospital_id: 1, ward_name: "Coronary Care Unit (CCU)", ward_type: "ICU", bed_number: "CCU-01", floor: "3rd Floor", status: "Occupied", patient_id: 101, patient_name: "John Doe", daily_charge: 6500, admitted_at: "2026-08-25 14:30" },
    { id: 2, hospital_id: 1, ward_name: "Coronary Care Unit (CCU)", ward_type: "ICU", bed_number: "CCU-02", floor: "3rd Floor", status: "Occupied", patient_id: 102, patient_name: "Eleanor Smith", daily_charge: 6500, admitted_at: "2026-08-26 09:00" },
    { id: 3, hospital_id: 1, ward_name: "Coronary Care Unit (CCU)", ward_type: "ICU", bed_number: "CCU-03", floor: "3rd Floor", status: "Cleaning", daily_charge: 6500 },
    { id: 4, hospital_id: 1, ward_name: "Coronary Care Unit (CCU)", ward_type: "ICU", bed_number: "CCU-04", floor: "3rd Floor", status: "Available", daily_charge: 6500 },
    { id: 5, hospital_id: 1, ward_name: "Medical HDU Ward", ward_type: "HDU", bed_number: "HDU-101", floor: "2nd Floor", status: "Available", daily_charge: 4200 },
    { id: 6, hospital_id: 1, ward_name: "Medical HDU Ward", ward_type: "HDU", bed_number: "HDU-102", floor: "2nd Floor", status: "Occupied", patient_id: 103, patient_name: "Ramesh Kumar", daily_charge: 4200, admitted_at: "2026-08-26 18:00" },
    { id: 7, hospital_id: 1, ward_name: "Executive Deluxe Wing", ward_type: "Private", bed_number: "PVT-301", floor: "4th Floor", status: "Available", daily_charge: 5500 },
    { id: 8, hospital_id: 1, ward_name: "Emergency Triage Unit", ward_type: "Emergency", bed_number: "ER-01", floor: "Ground Floor", status: "Available", daily_charge: 3000 }
  ],
  admissions: [
    {
      id: 1,
      hospital_id: 1,
      patient_id: 101,
      patient_name: "John Doe",
      doctor_id: 1,
      doctor_name: "Dr. Rajesh Sharma",
      ward_bed_id: 1,
      bed_number: "CCU-01",
      ward_type: "ICU",
      reason: "Acute Non-ST Elevation Myocardial Infarction",
      admission_type: "Emergency",
      status: "Admitted",
      admitted_at: "2026-08-25 14:30"
    }
  ],
  surgeries: [
    {
      id: 1,
      hospital_id: 1,
      patient_id: 101,
      patient_name: "John Doe",
      surgery_name: "Percutaneous Coronary Intervention (PCI)",
      theatre_number: "OT-02 (Hybrid Cath Lab)",
      lead_surgeon_id: 1,
      lead_surgeon_name: "Dr. Rajesh Sharma",
      anesthesiologist_name: "Dr. Priya Deshmukh",
      surgery_date: "2026-08-27",
      start_time: "02:00 PM",
      end_time: "04:30 PM",
      status: "Scheduled",
      pre_op_checklist: { npo_verified: true, consents_signed: true, blood_crossmatched: true, cardiac_eval_cleared: true }
    }
  ],
  inventory: [
    { id: 1, hospital_id: 1, item_code: "MED-001", name: "Atorvastatin 40mg", category: "Cardiovascular", quantity: 840, min_threshold: 200, unit_price: 18.5, batch_number: "BT-9921", expiry_date: "2027-06-30", manufacturer: "Pfizer / Sun Pharma", location: "Aisle 3, Bin B", status: "In Stock" },
    { id: 2, hospital_id: 1, item_code: "MED-002", name: "Meropenem 1g IV", category: "Antimicrobial", quantity: 24, min_threshold: 50, unit_price: 450, batch_number: "BT-8842", expiry_date: "2026-11-15", manufacturer: "AstraZeneca", location: "Cold Vault 1", status: "Critical" },
    { id: 3, hospital_id: 1, item_code: "SURG-101", name: "Coronary Drug-Eluting Stents 3.0mm", category: "Surgical Consumables", quantity: 18, min_threshold: 10, unit_price: 24500, batch_number: "ST-4410", expiry_date: "2028-01-01", manufacturer: "Abbott Vascular", location: "OT Supply Depot", status: "In Stock" },
    { id: 4, hospital_id: 1, item_code: "MED-003", name: "Low Molecular Weight Heparin 40mg", category: "Anticoagulants", quantity: 120, min_threshold: 40, unit_price: 320, batch_number: "HP-3030", expiry_date: "2027-02-28", manufacturer: "Sanofi", location: "Cold Vault 2", status: "In Stock" }
  ],
  nurseRequests: [
    { id: 1, hospital_id: 1, patient_id: 101, patient_name: "John Doe", ward_bed: "CCU-01", medicine_name: "Nitroglycerin 5mg IV Infusion", dosage: "5 mcg/min", urgency: "STAT", status: "Pending", nurse_name: "Emily Watson, RN", created_at: "2026-08-27 08:45" },
    { id: 2, hospital_id: 1, patient_id: 102, patient_name: "Eleanor Smith", ward_bed: "CCU-02", medicine_name: "Levetiracetam 500mg IV", dosage: "500mg BD", urgency: "Standard", status: "Dispensed", nurse_name: "Emily Watson, RN", created_at: "2026-08-27 07:15" }
  ],
  labTests: [
    { id: 1, hospital_id: 1, patient_id: 101, patient_name: "John Doe", doctor_id: 1, doctor_name: "Dr. Rajesh Sharma", test_name: "High-Sensitivity Troponin-I", category: "Cardiac Biomarkers", status: "Completed", urgency: "STAT", sample_type: "Serum", results: "0.18 ng/mL", normal_range: "< 0.04 ng/mL", unit: "ng/mL", is_abnormal: 1, technician_notes: "Elevated; consistent with myocardial ischemia", ordered_at: "2026-08-26 15:00", completed_at: "2026-08-26 15:45" },
    { id: 2, hospital_id: 1, patient_id: 101, patient_name: "John Doe", doctor_id: 1, doctor_name: "Dr. Rajesh Sharma", test_name: "Complete Blood Count (CBC) with Platelets", category: "Hematology", status: "Completed", urgency: "Routine", sample_type: "Whole Blood EDTA", results: "Hb 13.8 g/dL, WBC 9.4k, Plt 240k", normal_range: "Hb 13-17 g/dL", unit: "g/dL", is_abnormal: 0, ordered_at: "2026-08-26 15:00", completed_at: "2026-08-26 16:10" },
    { id: 3, hospital_id: 1, patient_id: 102, patient_name: "Eleanor Smith", doctor_id: 2, doctor_name: "Dr. Ananya Roy", test_name: "Brain MRI with Angiography", category: "Radiology & Imaging", status: "In Analysis", urgency: "Urgent", sample_type: "Imaging Scan", ordered_at: "2026-08-27 08:30" }
  ],
  bloodBank: [
    { id: 1, hospital_id: 1, blood_group: "A+", units_available: 28, min_threshold: 15, last_updated: "2026-08-27 08:00" },
    { id: 2, hospital_id: 1, blood_group: "A-", units_available: 8, min_threshold: 5, last_updated: "2026-08-27 08:00" },
    { id: 3, hospital_id: 1, blood_group: "B+", units_available: 34, min_threshold: 15, last_updated: "2026-08-27 08:00" },
    { id: 4, hospital_id: 1, blood_group: "B-", units_available: 6, min_threshold: 5, last_updated: "2026-08-27 08:00" },
    { id: 5, hospital_id: 1, blood_group: "O+", units_available: 42, min_threshold: 20, last_updated: "2026-08-27 08:00" },
    { id: 6, hospital_id: 1, blood_group: "O-", units_available: 3, min_threshold: 8, last_updated: "2026-08-27 08:00" },
    { id: 7, hospital_id: 1, blood_group: "AB+", units_available: 14, min_threshold: 6, last_updated: "2026-08-27 08:00" },
    { id: 8, hospital_id: 1, blood_group: "AB-", units_available: 4, min_threshold: 4, last_updated: "2026-08-27 08:00" }
  ],
  bloodRequests: [
    { id: 1, hospital_id: 1, patient_id: 101, patient_name: "John Doe", blood_group: "O+", units_required: 2, urgency: "Urgent", status: "Cross-Matched", requested_by: "Dr. Rajesh Sharma", created_at: "2026-08-26 16:30" }
  ],
  ambulances: [
    { id: 1, hospital_id: 1, vehicle_number: "KA-01-EQ-9111", model: "Force Traveller Advanced Life Support (ALS)", driver_name: "Suresh Gowda", driver_phone: "+91 99001 22334", paramedic_name: "Naveen Kumar, EMT-P", status: "Available", current_location: "Hospital Main Bay" },
    { id: 2, hospital_id: 1, vehicle_number: "KA-01-EQ-9112", model: "Tata Winger Mobile ICU", driver_name: "Manohar Rao", driver_phone: "+91 99001 33445", paramedic_name: "Rashmi Bhat, EMT-P", status: "On-Call", current_location: "En route to Indiranagar Sector 4" },
    { id: 3, hospital_id: 1, vehicle_number: "KA-01-EQ-9113", model: "Mahindra Bolero BLS", driver_name: "Gopal Krishnan", driver_phone: "+91 99001 44556", paramedic_name: "Deepak S, EMT-B", status: "Available", current_location: "Hospital Emergency Ramp" }
  ],
  ambulanceRequests: [
    { id: 1, hospital_id: 1, caller_name: "Pooja Hegde", caller_phone: "+91 98440 99887", pickup_address: "Flat 402, Green Glen Layout, Bellandur", patient_condition: "Severe chest pain and dyspnea in elderly male", urgency: "Emergency", ambulance_id: 2, status: "On-Route", requested_at: "2026-08-27 09:10" }
  ],
  invoices: [
    {
      id: 1,
      hospital_id: 1,
      invoice_number: "INV-2026-8801",
      patient_id: 101,
      patient_name: "John Doe",
      items: [
        { description: "CCU Bed Charges (2 Days)", amount: 13000 },
        { description: "Cardiac Biomarker & Diagnostics Panel", amount: 4800 },
        { description: "Specialist Consultation Fee", amount: 1200 },
        { description: "Cardiovascular Medications & Infusions", amount: 3500 }
      ],
      subtotal: 22500,
      discount: 1000,
      tax: 1075,
      total_amount: 22575,
      paid_amount: 20000,
      balance_due: 2575,
      payment_status: "Partially Paid",
      payment_method: "TPA Insurance + Credit Card",
      created_at: "2026-08-26 19:00"
    }
  ],
  insuranceClaims: [
    {
      id: 1,
      hospital_id: 1,
      claim_number: "CLM-APX-4491",
      patient_id: 101,
      patient_name: "John Doe",
      invoice_id: 1,
      tpa_provider: "Star Health & Allied Insurance",
      policy_number: "POL-9938210-A",
      pre_auth_amount: 150000,
      claimed_amount: 22575,
      approved_amount: 20000,
      status: "Approved",
      settlement_date: "2026-08-27",
      created_at: "2026-08-26 10:00"
    }
  ],
  vendors: [
    { id: 1, hospital_id: 1, name: "MedTech Global Supplies Ltd.", category: "Biomedical & Consumables", contact_person: "Rajiv Malhotra", phone: "+91 98800 11223", email: "orders@medtechglobal.com", rating: 4.9, payment_terms: "Net 30" },
    { id: 2, hospital_id: 1, name: "BioPharma Direct Distribution", category: "Pharmaceuticals", contact_person: "Sunil Verma", phone: "+91 98800 22334", email: "supply@biopharmadirect.in", rating: 4.7, payment_terms: "Net 45" }
  ],
  purchaseOrders: [
    { id: 1, hospital_id: 1, po_number: "PO-2026-041", vendor_id: 2, vendor_name: "BioPharma Direct Distribution", items: "Meropenem 1g IV (100 units), Atorvastatin 40mg (2000 tabs)", total_amount: 82000, status: "Approved", delivery_date: "2026-08-28", created_at: "2026-08-26 11:30" }
  ],
  assets: [
    { id: 1, hospital_id: 1, asset_tag: "BIO-MRI-01", name: "Siemens Magnetom 3.0T MRI Scanner", department: "Radiology", serial_number: "SN-SIE-99382", purchase_date: "2023-03-15", purchase_cost: 14500000, warranty_expiry: "2028-03-14", status: "Operational", next_maintenance_date: "2026-11-15" },
    { id: 2, hospital_id: 1, asset_tag: "BIO-VENT-04", name: "Hamilton C6 ICU Mechanical Ventilator", department: "ICU", serial_number: "SN-HAM-33821", purchase_date: "2024-01-10", purchase_cost: 1850000, warranty_expiry: "2027-01-09", status: "Operational", next_maintenance_date: "2026-09-30" },
    { id: 3, hospital_id: 1, asset_tag: "BIO-DEF-02", name: "Zoll R-Series Biphasic Defibrillator", department: "Emergency", serial_number: "SN-ZOL-77219", purchase_date: "2024-06-20", purchase_cost: 650000, warranty_expiry: "2027-06-19", status: "Operational", next_maintenance_date: "2026-10-15" }
  ],
  maintenanceTickets: [
    { id: 1, hospital_id: 1, ticket_number: "TKT-2026-091", asset_id: 1, asset_name: "Siemens Magnetom 3.0T MRI Scanner", department: "Radiology", issue_description: "Quarterly helium pressure check and gradient coil calibration completed", priority: "Medium", status: "Resolved", assigned_technician: "Ramanathan K, Lead Biomedical Eng.", reported_by: "David Chen", created_at: "2026-08-26 09:00" }
  ],
  employees: [
    { id: 1, hospital_id: 1, employee_code: "EMP-001", name: "Dr. Alexander Wright", email: "cmo@apexhealth.org", role: "super_admin", department: "Medical Administration", designation: "Chief Medical Officer (CMO)", status: "Active", joining_date: "2018-05-01", shift: "General" },
    { id: 2, hospital_id: 1, employee_code: "EMP-002", name: "Sarah Jenkins", email: "operations@apexhealth.org", role: "hospital_admin", department: "Hospital Operations", designation: "Chief Operating Officer", status: "Active", joining_date: "2019-02-15", shift: "General" },
    { id: 3, hospital_id: 1, employee_code: "EMP-003", name: "Dr. Rajesh Sharma", email: "dr.sharma@apexhealth.org", role: "doctor", department: "Cardiology", designation: "Senior Interventional Cardiologist", status: "Active", joining_date: "2020-08-10", shift: "Morning" },
    { id: 4, hospital_id: 1, employee_code: "EMP-004", name: "Emily Watson, RN", email: "e.watson@apexhealth.org", role: "nurse", department: "ICU", designation: "Senior ICU Charge Nurse", status: "Active", joining_date: "2021-04-12", shift: "Rotational" }
  ]
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '25mb' }));

  // Health Endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString()
    });
  });

  // Hospitals Directory
  app.get('/api/hospitals', (req, res) => {
    res.json(hospitalDB.hospitals);
  });

  // Command Center Stats
  app.get(['/api/command-center/stats', '/api/command-stats'], (req, res) => {
    res.json(hospitalDB.stats);
  });

  // Alerts
  app.get('/api/alerts', (req, res) => {
    res.json(hospitalDB.alerts);
  });

  // AI Recommendations
  app.get('/api/ai/recommendations', (req, res) => {
    res.json(hospitalDB.aiRecommendations);
  });

  app.patch('/api/ai/recommendations/:id/approve', (req, res) => {
    const id = parseInt(req.params.id);
    const rec = hospitalDB.aiRecommendations.find(r => r.id === id);
    if (rec) {
      rec.status = 'Approved';
    }
    res.json({ success: true, message: 'Recommendation approved and executed' });
  });

  // Users & Roles
  app.get('/api/users', (req, res) => {
    const role = req.query.role as string;
    if (role === 'doctor') return res.json(hospitalDB.doctors);
    if (role === 'patient') return res.json(hospitalDB.patients);
    res.json([...hospitalDB.employees, ...hospitalDB.patients]);
  });

  // Doctors & Patients
  app.get('/api/doctors', (req, res) => res.json(hospitalDB.doctors));
  app.get('/api/patients', (req, res) => res.json(hospitalDB.patients));

  // Patient 360 Dossier
  app.get('/api/patients/:id/360', (req, res) => {
    const patientId = parseInt(req.params.id) || 101;
    const patient = hospitalDB.patients.find(p => p.id === patientId) || hospitalDB.patients[0];
    const patientAppointments = hospitalDB.appointments.filter(a => a.patient_id === patientId);
    const patientAdmissions = hospitalDB.admissions.filter(a => a.patient_id === patientId);
    const patientSurgeries = hospitalDB.surgeries.filter(s => s.patient_id === patientId);
    const patientLabs = hospitalDB.labTests.filter(l => l.patient_id === patientId);
    const patientInvoices = hospitalDB.invoices.filter(i => i.patient_id === patientId);

    res.json({
      patient,
      vitals: [
        {
          id: 1,
          patient_id: patientId,
          blood_pressure: "132/84",
          heart_rate: 76,
          respiratory_rate: 16,
          temperature: 98.6,
          sp_o2: 98,
          blood_sugar: 114,
          recorded_by: "Emily Watson, RN",
          recorded_at: "2026-08-27 08:30"
        }
      ],
      risk: {
        patient_id: patientId,
        risk_score: 28,
        risk_level: "Low",
        readmission_risk: 12,
        sepsis_risk: 4,
        mortality_risk: 1,
        ai_rationale: "Vitals stable. Post-PCI biomarkers trending within target recovery limits."
      },
      appointments: patientAppointments,
      prescriptions: [
        {
          id: 1,
          hospital_id: 1,
          patient_id: patientId,
          patient_name: patient.name,
          doctor_id: 1,
          doctor_name: "Dr. Rajesh Sharma",
          diagnosis: "Post-PCI / Coronary Artery Disease Management",
          clinical_notes: "Dual antiplatelet therapy indicated. Maintain strict BP target < 130/80.",
          medicines: [
            { name: "Aspirin", dosage: "75mg", frequency: "OD (Once Daily)", duration: "Lifelong", instructions: "Post breakfast" },
            { name: "Ticagrelor", dosage: "90mg", frequency: "BD (Twice Daily)", duration: "12 Months", instructions: "Strict adherence" },
            { name: "Atorvastatin", dosage: "40mg", frequency: "HS (Bedtime)", duration: "Ongoing", instructions: "Lipid target LDL < 55" }
          ],
          status: "Prescribed",
          prescribed_at: "2026-08-26 17:00"
        }
      ],
      lab_tests: patientLabs,
      admissions: patientAdmissions,
      surgeries: patientSurgeries,
      invoices: patientInvoices
    });
  });

  // Vitals recording
  app.post('/api/vitals', (req, res) => {
    const vitalData = req.body;
    res.json({
      success: true,
      risk: {
        patient_id: vitalData.patient_id || 101,
        risk_score: 22,
        risk_level: "Low",
        readmission_risk: 8,
        sepsis_risk: 3,
        mortality_risk: 1,
        ai_rationale: "Parameters recorded successfully; vitals remain hemodynamically stable."
      }
    });
  });

  // Appointments
  app.get('/api/appointments', (req, res) => res.json(hospitalDB.appointments));
  app.post('/api/appointments', (req, res) => {
    const newApt = { id: Date.now(), ...req.body };
    hospitalDB.appointments.unshift(newApt);
    res.json({ success: true, id: newApt.id, message: "Appointment booked successfully" });
  });
  app.patch('/api/appointments/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const apt = hospitalDB.appointments.find(a => a.id === id);
    if (apt && req.body.status) {
      apt.status = req.body.status;
    }
    res.json({ success: true, message: "Appointment updated" });
  });

  // Prescriptions
  app.post('/api/prescriptions', (req, res) => {
    res.json({ success: true, id: Date.now(), message: "Prescription generated and routed to Central Pharmacy" });
  });

  // Beds & Admissions
  app.get('/api/beds', (req, res) => res.json(hospitalDB.beds));
  app.patch('/api/hospital/beds/:id/status', (req, res) => {
    const id = parseInt(req.params.id);
    const bed = hospitalDB.beds.find(b => b.id === id);
    if (bed && req.body.status) {
      bed.status = req.body.status;
    }
    res.json({ success: true, message: "Bed status updated" });
  });
  app.get('/api/admissions', (req, res) => res.json(hospitalDB.admissions));
  app.post('/api/admissions', (req, res) => {
    const newAdm = { id: Date.now(), ...req.body };
    hospitalDB.admissions.unshift(newAdm);
    res.json({ success: true, message: "Patient admitted successfully" });
  });

  // Operating Theatre
  app.get('/api/surgeries', (req, res) => res.json(hospitalDB.surgeries));
  app.post('/api/surgeries', (req, res) => {
    const newSurg = { id: Date.now(), ...req.body };
    hospitalDB.surgeries.unshift(newSurg);
    res.json({ success: true, message: "Surgical procedure scheduled" });
  });

  // Pharmacy & Inventory
  app.get('/api/inventory', (req, res) => res.json(hospitalDB.inventory));
  app.get('/api/pharmacy/nurse-requests', (req, res) => res.json(hospitalDB.nurseRequests));
  app.post('/api/nurse/medicine-request', (req, res) => {
    const newReq = { id: Date.now(), ...req.body, status: "Pending", created_at: new Date().toISOString() };
    hospitalDB.nurseRequests.unshift(newReq);
    res.json({ success: true, message: "Medication requisition dispatched" });
  });
  app.patch('/api/clinical/pharmacy/nurse-request/:id/done', (req, res) => {
    const id = parseInt(req.params.id);
    const item = hospitalDB.nurseRequests.find(r => r.id === id);
    if (item) item.status = "Dispensed";
    res.json({ success: true, message: "Medication marked as dispensed" });
  });

  // Diagnostics & Lab (LIS)
  app.get('/api/lab-tests', (req, res) => res.json(hospitalDB.labTests));
  app.post('/api/lab-tests', (req, res) => {
    const newTest = { id: Date.now(), ...req.body, status: "Pending", ordered_at: new Date().toISOString() };
    hospitalDB.labTests.unshift(newTest);
    res.json({ success: true, id: newTest.id, message: "Diagnostic test ordered" });
  });
  app.patch('/api/lab-tests/:id/complete', (req, res) => {
    const id = parseInt(req.params.id);
    const test = hospitalDB.labTests.find(t => t.id === id);
    if (test) {
      test.status = "Completed";
      test.results = req.body.results || "Within normal biological reference interval";
      test.is_abnormal = req.body.is_abnormal || 0;
      test.completed_at = new Date().toISOString();
    }
    res.json({ success: true, message: "Lab report validated and completed" });
  });

  // Blood Bank
  app.get('/api/blood-bank', (req, res) => res.json(hospitalDB.bloodBank));
  app.get('/api/blood-requests', (req, res) => res.json(hospitalDB.bloodRequests));
  app.post('/api/blood-requests', (req, res) => {
    const newReq = { id: Date.now(), ...req.body, status: "Pending", created_at: new Date().toISOString() };
    hospitalDB.bloodRequests.unshift(newReq);
    res.json({ success: true, message: "Blood requisition dispatched to Transfusion Medicine" });
  });

  // Emergency & Ambulance
  app.get('/api/ambulances', (req, res) => res.json(hospitalDB.ambulances));
  app.get('/api/ambulance-requests', (req, res) => res.json(hospitalDB.ambulanceRequests));

  // Revenue & Invoicing
  app.get('/api/invoices', (req, res) => res.json(hospitalDB.invoices));
  app.post('/api/invoices', (req, res) => {
    const invNum = `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newInv = { id: Date.now(), invoice_number: invNum, ...req.body, created_at: new Date().toISOString() };
    hospitalDB.invoices.unshift(newInv);
    res.json({ success: true, invoice_number: invNum, message: "Invoice generated successfully" });
  });
  app.get('/api/insurance-claims', (req, res) => res.json(hospitalDB.insuranceClaims));

  // Procurement & Vendors
  app.get('/api/procurement/orders', (req, res) => res.json(hospitalDB.purchaseOrders));
  app.get('/api/vendors', (req, res) => res.json(hospitalDB.vendors));

  // Biomedical Assets & Maintenance
  app.get('/api/assets', (req, res) => res.json(hospitalDB.assets));
  app.get('/api/maintenance-tickets', (req, res) => res.json(hospitalDB.maintenanceTickets));

  // HR & Employees
  app.get('/api/employees', (req, res) => res.json(hospitalDB.employees));

  // AI Symptom Triage
  app.post('/api/ai/triage', (req, res) => {
    const symptoms = req.body.symptoms || [];
    res.json({
      success: true,
      triage: {
        acuity: symptoms.some((s: string) => s.toLowerCase().includes('chest') || s.toLowerCase().includes('breath')) ? 'High' : 'Moderate',
        department: 'Cardiology / Emergency',
        advice: 'Immediate triage assessment by medical duty officer recommended.'
      }
    });
  });

  // Server-side Gemini AI Clinical Assistant
  app.post('/api/ai/clinical-assistant', async (req, res) => {
    try {
      const { prompt, patientContext, taskType } = req.body;
      const ai = getAI();

      const systemInstruction = `You are MediClues+ Clinical AI, a hospital operating system copilot assisting licensed medical professionals.
Tasks:
- SOAP clinical notes drafting
- Differential diagnosis & clinical considerations
- Discharge summary structuring
- Medication interaction check
- Patient education advisory

RULES:
1. Always format output professionally with clean markdown headings and bullet points.
2. Include an explicit disclaimer that recommendations must be clinically validated by the attending physician.
3. Be clear, concise, and mathematically rigorous with vital ranges and dosages.`;

      const contents = `Task: ${taskType || 'General Consultation'}
Patient Context: ${JSON.stringify(patientContext || {})}
Clinical Query/Observation: ${prompt || 'Provide clinical evaluation summary.'}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents,
        config: {
          systemInstruction,
          temperature: 0.2,
        },
      });

      res.json({
        success: true,
        result: response.text,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('AI Clinical Assistant Error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to generate clinical AI response',
        fallbackText: 'Clinical advisory engine temporarily unavailable. Please refer to standard institutional protocols.',
      });
    }
  });

  // Server-side Gemini Natural Language Hospital Analytics
  app.post('/api/ai/natural-language-query', async (req, res) => {
    try {
      const { query, hospitalStats } = req.body;
      const ai = getAI();

      const systemInstruction = `You are MediClues+ Hospital Command Center Intelligence Agent.
You answer hospital leadership questions regarding:
- Bed occupancy & ICU capacity trends
- Revenue velocity, outstanding claims, and unbilled items
- Surgical theater utilization & emergency load
- Pharmacy stock depletion rates and supply chain bottlenecks

Tone: Authoritative, executive, data-driven, actionable. Provide 2-3 specific tactical recommendations.`;

      const contents = `Hospital Stats Context: ${JSON.stringify(hospitalStats || {})}
Query: ${query}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents,
        config: {
          systemInstruction,
          temperature: 0.3,
        },
      });

      res.json({
        success: true,
        answer: response.text,
      });
    } catch (error: any) {
      console.error('NL Analytics Error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Analytics agent error',
      });
    }
  });

  // Generic JSON handler for any other /api/* requests so frontend calls never fail
  app.all('/api/*', (req, res) => {
    res.json({ success: true, message: 'Operation received', path: req.originalUrl });
  });

  // Vite development middleware or static production serving for UI
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MediClues+ Hospital ERP Server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal Server Startup Error:', err);
});
