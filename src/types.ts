export interface User {
  id: number;
  hospital_id: number;
  username: string;
  name: string;
  email: string;
  role: 'super_admin' | 'hospital_admin' | 'doctor' | 'nurse' | 'lab' | 'pharmacy' | 'patient';
  department?: string;
  specialization?: string;
  phone?: string;
  gender?: string;
  dob?: string;
  blood_group?: string;
  created_at?: string;
}

export interface Hospital {
  id: number;
  organization_id: number;
  name: string;
  address: string;
  contact_number: string;
  email: string;
  city: string;
  state: string;
  pincode: string;
  code: string;
}

export interface Doctor {
  id: number;
  user_id?: number;
  hospital_id: number;
  name: string;
  specialization: string;
  experience_years: number;
  qualification: string;
  consultation_fee: number;
  available_days: string;
  available_time: string;
  rating: number;
}

export interface Appointment {
  id: number;
  hospital_id: number;
  patient_id: number;
  patient_name: string;
  doctor_id: number;
  doctor_name: string;
  department: string;
  appointment_date: string;
  appointment_time: string;
  status: 'Pending' | 'Confirmed' | 'In-Progress' | 'Completed' | 'Cancelled';
  symptoms: string;
  priority: 'Normal' | 'Urgent' | 'Emergency';
  queue_number: number;
  consultation_fee: number;
  payment_status: 'Unpaid' | 'Paid';
  created_at?: string;
}

export interface PatientVitals {
  id?: number;
  patient_id: number;
  blood_pressure: string;
  heart_rate: number;
  respiratory_rate: number;
  temperature: number;
  sp_o2: number;
  blood_sugar: number;
  recorded_by?: string;
  notes?: string;
  recorded_at?: string;
}

export interface PatientRiskScore {
  patient_id: number;
  risk_score: number;
  risk_level: 'Low' | 'Moderate' | 'High' | 'Critical';
  readmission_risk: number;
  sepsis_risk: number;
  mortality_risk: number;
  ai_rationale: string;
}

export interface MedicineItem {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

export interface Prescription {
  id: number;
  hospital_id: number;
  appointment_id?: number;
  patient_id: number;
  patient_name: string;
  doctor_id: number;
  doctor_name: string;
  diagnosis: string;
  clinical_notes: string;
  medicines: MedicineItem[];
  status: 'Prescribed' | 'Dispensed' | 'Completed';
  prescribed_at: string;
}

export interface LabTest {
  id: number;
  hospital_id: number;
  patient_id: number;
  patient_name: string;
  doctor_id: number;
  doctor_name: string;
  test_name: string;
  category: string;
  status: 'Pending' | 'Sample Collected' | 'In Analysis' | 'Completed';
  urgency: 'Routine' | 'Urgent' | 'STAT';
  sample_type: string;
  results?: string;
  normal_range?: string;
  unit?: string;
  is_abnormal?: number;
  technician_notes?: string;
  report_url?: string;
  ordered_at: string;
  completed_at?: string;
}

export interface WardBed {
  id: number;
  hospital_id: number;
  ward_name: string;
  ward_type: 'General' | 'Semi-Private' | 'Private' | 'ICU' | 'HDU' | 'Emergency';
  bed_number: string;
  floor: string;
  status: 'Available' | 'Occupied' | 'Cleaning' | 'Maintenance';
  patient_id?: number;
  patient_name?: string;
  daily_charge: number;
  admitted_at?: string;
}

export interface Admission {
  id: number;
  hospital_id: number;
  patient_id: number;
  patient_name: string;
  doctor_id?: number;
  doctor_name?: string;
  ward_bed_id?: number;
  bed_number?: string;
  ward_type?: string;
  reason?: string;
  admission_type: 'Emergency' | 'Elective' | 'Transfer';
  status: 'Admitted' | 'Discharged' | 'Transferred';
  admitted_at: string;
  discharge_summary?: string;
  discharged_at?: string;
}

export interface SurgicalSchedule {
  id: number;
  hospital_id: number;
  patient_id: number;
  patient_name: string;
  surgery_name: string;
  theatre_number: string;
  lead_surgeon_id?: number;
  lead_surgeon_name: string;
  anesthesiologist_name: string;
  surgery_date: string;
  start_time: string;
  end_time: string;
  status: 'Scheduled' | 'In-Progress' | 'Completed' | 'Cancelled';
  pre_op_checklist: Record<string, boolean>;
  post_op_notes?: string;
}

export interface InventoryItem {
  id: number;
  hospital_id: number;
  item_code: string;
  name: string;
  category: string;
  quantity: number;
  min_threshold: number;
  unit_price: number;
  batch_number: string;
  expiry_date: string;
  manufacturer: string;
  location: string;
  status: 'In Stock' | 'Low Stock' | 'Critical' | 'Expired';
}

export interface NurseMedicineRequest {
  id: number;
  hospital_id: number;
  patient_id: number;
  patient_name: string;
  ward_bed: string;
  medicine_name: string;
  dosage: string;
  urgency: 'Standard' | 'STAT' | 'Emergency';
  status: 'Pending' | 'Dispensed' | 'Administered';
  nurse_name: string;
  created_at: string;
}

export interface BloodBankItem {
  id: number;
  hospital_id: number;
  blood_group: string;
  units_available: number;
  min_threshold: number;
  last_updated: string;
}

export interface BloodRequest {
  id: number;
  hospital_id: number;
  patient_id: number;
  patient_name: string;
  blood_group: string;
  units_required: number;
  urgency: 'Routine' | 'Urgent' | 'STAT Emergency';
  status: 'Pending' | 'Cross-Matched' | 'Issued' | 'Completed';
  requested_by: string;
  created_at: string;
}

export interface Ambulance {
  id: number;
  hospital_id: number;
  vehicle_number: string;
  model: string;
  driver_name: string;
  driver_phone: string;
  paramedic_name: string;
  status: 'Available' | 'On-Call' | 'Maintenance';
  current_location: string;
}

export interface AmbulanceRequest {
  id: number;
  hospital_id: number;
  caller_name: string;
  caller_phone: string;
  pickup_address: string;
  patient_condition: string;
  urgency: 'Emergency' | 'Critical' | 'Transfer';
  ambulance_id?: number;
  status: 'Dispatched' | 'On-Route' | 'Patient Picked' | 'Arrived at Hospital' | 'Completed';
  requested_at: string;
}

export interface InvoiceItem {
  description: string;
  amount: number;
}

export interface Invoice {
  id: number;
  hospital_id: number;
  invoice_number: string;
  patient_id: number;
  patient_name: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total_amount: number;
  paid_amount: number;
  balance_due: number;
  payment_status: 'Unpaid' | 'Partially Paid' | 'Paid';
  payment_method: string;
  created_at: string;
}

export interface InsuranceClaim {
  id: number;
  hospital_id: number;
  claim_number: string;
  patient_id: number;
  patient_name: string;
  invoice_id?: number;
  tpa_provider: string;
  policy_number: string;
  pre_auth_amount: number;
  claimed_amount: number;
  approved_amount: number;
  status: 'Pre-Auth' | 'Submitted' | 'Under Review' | 'Approved' | 'Settled' | 'Rejected';
  settlement_date?: string;
  created_at: string;
}

export interface Vendor {
  id: number;
  hospital_id: number;
  name: string;
  category: string;
  contact_person: string;
  phone: string;
  email: string;
  rating: number;
  payment_terms: string;
}

export interface PurchaseOrder {
  id: number;
  hospital_id: number;
  po_number: string;
  vendor_id: number;
  vendor_name: string;
  items?: string;
  total_amount: number;
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'Dispatched' | 'Received' | 'Closed';
  delivery_date: string;
  created_at: string;
}

export interface Asset {
  id: number;
  hospital_id: number;
  asset_tag: string;
  name: string;
  department: string;
  serial_number: string;
  purchase_date: string;
  purchase_cost: number;
  warranty_expiry: string;
  status: 'Operational' | 'In Maintenance' | 'Calibration Required' | 'Decommissioned';
  next_maintenance_date: string;
}

export interface MaintenanceTicket {
  id: number;
  hospital_id: number;
  ticket_number: string;
  asset_id: number;
  asset_name: string;
  department: string;
  issue_description: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  assigned_technician: string;
  reported_by: string;
  created_at: string;
}

export interface Employee {
  id: number;
  hospital_id: number;
  employee_code: string;
  name: string;
  role: string;
  department: string;
  designation: string;
  email: string;
  phone: string;
  join_date: string;
  monthly_salary: number;
  status: string;
}

export interface SystemAlert {
  id: number;
  hospital_id: number;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical' | 'emergency';
  module: string;
  is_read: number;
  action_required: number;
  action_taken: number;
  created_at: string;
}

export interface AIRecommendation {
  id: number;
  hospital_id: number;
  category: string;
  title: string;
  description: string;
  impact_level: 'High' | 'Medium' | 'Low';
  suggested_action: string;
  action_payload?: string;
  status: 'Pending Approval' | 'Approved' | 'Dismissed' | 'Executed';
  confidence_score: number;
  created_at: string;
}

export interface CommandStats {
  total_beds: number;
  occupied_beds: number;
  bed_occupancy_rate: number;
  active_census: number;
  today_appointments: number;
  total_appointments: number;
  active_surgeries: number;
  critical_inventory_alerts: number;
  total_billed_revenue: number;
  total_revenue_collected: number;
  outstanding_receivables: number;
  icu_occupancy_rate: number;
  emergency_waiting_time_mins: number;
  ot_utilization_rate: number;
  doctor_workload_index: string;
}

export interface Patient360Dossier {
  patient: User;
  risk: PatientRiskScore;
  vitals: PatientVitals[];
  appointments: Appointment[];
  prescriptions: Prescription[];
  lab_tests: LabTest[];
  admissions: Admission[];
  surgeries: SurgicalSchedule[];
  invoices: Invoice[];
}

export type ActiveTab =
  | 'command-center'
  | 'patient-360'
  | 'doctor-studio'
  | 'bed-matrix'
  | 'ot-surgical'
  | 'pharmacy-inventory'
  | 'lab-diagnostics'
  | 'emergency-fleet'
  | 'blood-bank'
  | 'revenue-billing'
  | 'procurement-supply'
  | 'hr-staffing'
  | 'biomedical-assets'
  | 'ai-operations';

