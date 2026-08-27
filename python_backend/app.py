"""
MediClues+ Python Clinical & Enterprise ERP Backend Engine
High-Performance SQLite Database, Business Logic, Risk Engine, and REST API.
"""

import json
import os
import sqlite3
import hashlib
import secrets
from datetime import datetime, timedelta
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

DB_FILE = os.path.join(os.path.dirname(__file__), "medclues.db")

def get_db():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    hash_bytes = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100000)
    return f"{salt}:{hash_bytes.hex()}"

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        if ":" in hashed_password:
            salt, hex_hash = hashed_password.split(":")
            ref_hash_bytes = hashlib.pbkdf2_hmac("sha256", plain_password.encode("utf-8"), salt.encode("utf-8"), 100000)
            return secrets.compare_digest(ref_hash_bytes.hex(), hex_hash)
        return False
    except Exception:
        return False

def init_database():
    conn = get_db()
    c = conn.cursor()

    c.executescript("""
    CREATE TABLE IF NOT EXISTS organizations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        slug TEXT UNIQUE,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS hospitals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        organization_id INTEGER DEFAULT 1,
        name TEXT NOT NULL,
        address TEXT,
        contact_number TEXT,
        email TEXT,
        city TEXT,
        state TEXT,
        pincode TEXT,
        code TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        username TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        email TEXT,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL,
        department TEXT,
        specialization TEXT,
        phone TEXT,
        gender TEXT,
        dob TEXT,
        blood_group TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS doctors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        hospital_id INTEGER DEFAULT 1,
        name TEXT NOT NULL,
        specialization TEXT NOT NULL,
        experience_years INTEGER DEFAULT 5,
        qualification TEXT,
        consultation_fee REAL DEFAULT 500.0,
        available_days TEXT DEFAULT 'Mon,Tue,Wed,Thu,Fri,Sat',
        available_time TEXT DEFAULT '09:00 - 17:00',
        rating REAL DEFAULT 4.8
    );

    CREATE TABLE IF NOT EXISTS appointments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        patient_id INTEGER,
        patient_name TEXT,
        doctor_id INTEGER,
        doctor_name TEXT,
        department TEXT,
        appointment_date TEXT,
        appointment_time TEXT,
        status TEXT DEFAULT 'Pending', -- Pending, Confirmed, In-Progress, Completed, Cancelled
        symptoms TEXT,
        priority TEXT DEFAULT 'Normal', -- Normal, Urgent, Emergency
        queue_number INTEGER,
        consultation_fee REAL DEFAULT 500.0,
        payment_status TEXT DEFAULT 'Unpaid',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS patient_vitals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id INTEGER,
        blood_pressure TEXT,
        heart_rate INTEGER,
        respiratory_rate INTEGER,
        temperature REAL,
        sp_o2 INTEGER,
        blood_sugar REAL,
        recorded_by TEXT,
        notes TEXT,
        recorded_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS patient_risk_scores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id INTEGER,
        hospital_id INTEGER DEFAULT 1,
        risk_score REAL DEFAULT 15.0,
        risk_level TEXT DEFAULT 'Low', -- Low, Moderate, High, Critical
        readmission_risk REAL DEFAULT 10.0,
        sepsis_risk REAL DEFAULT 5.0,
        mortality_risk REAL DEFAULT 2.0,
        ai_rationale TEXT,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS prescriptions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        appointment_id INTEGER,
        patient_id INTEGER,
        patient_name TEXT,
        doctor_id INTEGER,
        doctor_name TEXT,
        diagnosis TEXT,
        clinical_notes TEXT,
        medicines TEXT, -- JSON array of medicines
        status TEXT DEFAULT 'Prescribed', -- Prescribed, Dispensed, Completed
        prescribed_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS lab_tests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        patient_id INTEGER,
        patient_name TEXT,
        doctor_id INTEGER,
        doctor_name TEXT,
        test_name TEXT NOT NULL,
        category TEXT DEFAULT 'Hematology', -- Hematology, Biochemistry, Microbiology, Radiology, Pathology
        status TEXT DEFAULT 'Pending', -- Pending, Sample Collected, In Analysis, Completed
        urgency TEXT DEFAULT 'Routine', -- Routine, Urgent, STAT
        sample_type TEXT,
        results TEXT, -- JSON or text findings
        normal_range TEXT,
        unit TEXT,
        is_abnormal INTEGER DEFAULT 0,
        technician_notes TEXT,
        report_url TEXT,
        ordered_at TEXT DEFAULT CURRENT_TIMESTAMP,
        completed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS ward_beds (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        ward_name TEXT NOT NULL,
        ward_type TEXT NOT NULL, -- General, Semi-Private, Private, ICU, HDU, Emergency
        bed_number TEXT NOT NULL,
        floor TEXT DEFAULT '1st Floor',
        status TEXT DEFAULT 'Available', -- Available, Occupied, Cleaning, Maintenance
        patient_id INTEGER,
        patient_name TEXT,
        daily_charge REAL DEFAULT 1500.0,
        admitted_at TEXT
    );

    CREATE TABLE IF NOT EXISTS admissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        patient_id INTEGER NOT NULL,
        patient_name TEXT NOT NULL,
        doctor_id INTEGER,
        doctor_name TEXT,
        ward_bed_id INTEGER,
        bed_number TEXT,
        ward_type TEXT,
        reason TEXT,
        admission_type TEXT DEFAULT 'Emergency', -- Emergency, Elective, Transfer
        status TEXT DEFAULT 'Admitted', -- Admitted, Discharged, Transferred
        admitted_at TEXT DEFAULT CURRENT_TIMESTAMP,
        discharge_summary TEXT,
        discharged_at TEXT
    );

    CREATE TABLE IF NOT EXISTS surgical_schedules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        patient_id INTEGER NOT NULL,
        patient_name TEXT NOT NULL,
        surgery_name TEXT NOT NULL,
        theatre_number TEXT NOT NULL, -- OT-1, OT-2, OT-3, Hybrid OT
        lead_surgeon_id INTEGER,
        lead_surgeon_name TEXT,
        anesthesiologist_name TEXT,
        surgery_date TEXT,
        start_time TEXT,
        end_time TEXT,
        status TEXT DEFAULT 'Scheduled', -- Scheduled, In-Progress, Completed, Cancelled
        pre_op_checklist TEXT, -- JSON checklist
        post_op_notes TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS inventory_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        item_code TEXT UNIQUE,
        name TEXT NOT NULL,
        category TEXT NOT NULL, -- Medicine, Surgical, Diagnostic, PPE, Equipment
        quantity INTEGER DEFAULT 0,
        min_threshold INTEGER DEFAULT 20,
        unit_price REAL DEFAULT 0.0,
        batch_number TEXT,
        expiry_date TEXT,
        manufacturer TEXT,
        location TEXT DEFAULT 'Central Pharmacy',
        status TEXT DEFAULT 'In Stock',
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pharmacy_orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        patient_id INTEGER,
        patient_name TEXT,
        prescription_id INTEGER,
        items TEXT, -- JSON list of items & dosages
        total_amount REAL DEFAULT 0.0,
        status TEXT DEFAULT 'Pending', -- Pending, Dispensed, Delivered
        dispensed_by TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS nurse_medicine_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        patient_id INTEGER,
        patient_name TEXT,
        ward_bed TEXT,
        medicine_name TEXT,
        dosage TEXT,
        urgency TEXT DEFAULT 'Standard', -- Standard, STAT, Emergency
        status TEXT DEFAULT 'Pending', -- Pending, Dispensed, Administered
        nurse_name TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS blood_bank (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        blood_group TEXT NOT NULL, -- A+, A-, B+, B-, AB+, AB-, O+, O-
        units_available INTEGER DEFAULT 0,
        min_threshold INTEGER DEFAULT 10,
        last_updated TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS blood_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        patient_id INTEGER,
        patient_name TEXT,
        blood_group TEXT NOT NULL,
        units_required INTEGER DEFAULT 1,
        urgency TEXT DEFAULT 'Routine', -- Routine, Urgent, STAT Emergency
        status TEXT DEFAULT 'Pending', -- Pending, Cross-Matched, Issued, Completed
        requested_by TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS ambulances (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        vehicle_number TEXT NOT NULL,
        model TEXT DEFAULT 'Advanced Life Support (ALS)',
        driver_name TEXT,
        driver_phone TEXT,
        paramedic_name TEXT,
        status TEXT DEFAULT 'Available', -- Available, On-Call, Maintenance
        current_location TEXT DEFAULT 'Hospital Base Station',
        last_updated TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS ambulance_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        caller_name TEXT NOT NULL,
        caller_phone TEXT NOT NULL,
        pickup_address TEXT NOT NULL,
        patient_condition TEXT,
        urgency TEXT DEFAULT 'Emergency', -- Emergency, Critical, Transfer
        ambulance_id INTEGER,
        status TEXT DEFAULT 'Dispatched', -- Dispatched, On-Route, Patient Picked, Arrived at Hospital, Completed
        requested_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS invoices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        invoice_number TEXT UNIQUE,
        patient_id INTEGER NOT NULL,
        patient_name TEXT NOT NULL,
        admission_id INTEGER,
        items TEXT, -- JSON line items
        subtotal REAL DEFAULT 0.0,
        discount REAL DEFAULT 0.0,
        tax REAL DEFAULT 0.0,
        total_amount REAL DEFAULT 0.0,
        paid_amount REAL DEFAULT 0.0,
        balance_due REAL DEFAULT 0.0,
        payment_status TEXT DEFAULT 'Unpaid', -- Unpaid, Partially Paid, Paid
        payment_method TEXT DEFAULT 'Cash',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS insurance_claims (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        claim_number TEXT UNIQUE,
        patient_id INTEGER,
        patient_name TEXT,
        invoice_id INTEGER,
        tpa_provider TEXT, -- Star Health, Care Health, HDFC ERGO, Medi Assist
        policy_number TEXT,
        pre_auth_amount REAL DEFAULT 0.0,
        claimed_amount REAL DEFAULT 0.0,
        approved_amount REAL DEFAULT 0.0,
        status TEXT DEFAULT 'Submitted', -- Pre-Auth, Submitted, Under Review, Approved, Settled, Rejected
        settlement_date TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS vendors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        name TEXT NOT NULL,
        category TEXT DEFAULT 'Pharmaceuticals',
        contact_person TEXT,
        phone TEXT,
        email TEXT,
        address TEXT,
        rating REAL DEFAULT 4.5,
        payment_terms TEXT DEFAULT 'Net 30'
    );

    CREATE TABLE IF NOT EXISTS purchase_orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        po_number TEXT UNIQUE,
        vendor_id INTEGER,
        vendor_name TEXT,
        items TEXT, -- JSON items
        total_amount REAL DEFAULT 0.0,
        status TEXT DEFAULT 'Pending Approval', -- Draft, Pending Approval, Approved, Dispatched, Received, Closed
        delivery_date TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS assets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        asset_tag TEXT UNIQUE,
        name TEXT NOT NULL,
        department TEXT,
        serial_number TEXT,
        purchase_date TEXT,
        purchase_cost REAL,
        warranty_expiry TEXT,
        status TEXT DEFAULT 'Operational', -- Operational, In Maintenance, Calibration Required, Decommissioned
        last_maintenance_date TEXT,
        next_maintenance_date TEXT
    );

    CREATE TABLE IF NOT EXISTS maintenance_tickets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        ticket_number TEXT UNIQUE,
        asset_id INTEGER,
        asset_name TEXT,
        department TEXT,
        issue_description TEXT NOT NULL,
        priority TEXT DEFAULT 'Medium', -- Low, Medium, High, Critical
        status TEXT DEFAULT 'Open', -- Open, In Progress, Resolved, Closed
        assigned_technician TEXT,
        reported_by TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        resolved_at TEXT
    );

    CREATE TABLE IF NOT EXISTS employees (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        employee_code TEXT UNIQUE,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        department TEXT NOT NULL,
        designation TEXT,
        email TEXT,
        phone TEXT,
        join_date TEXT,
        monthly_salary REAL DEFAULT 50000.0,
        status TEXT DEFAULT 'Active'
    );

    CREATE TABLE IF NOT EXISTS employee_attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        employee_id INTEGER,
        employee_name TEXT,
        date TEXT,
        check_in TEXT,
        check_out TEXT,
        status TEXT DEFAULT 'Present' -- Present, Absent, Half-Day, On Leave
    );

    CREATE TABLE IF NOT EXISTS system_alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        severity TEXT DEFAULT 'info', -- info, warning, critical, emergency
        module TEXT,
        is_read INTEGER DEFAULT 0,
        action_required INTEGER DEFAULT 0,
        action_taken INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS ai_recommendations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        hospital_id INTEGER DEFAULT 1,
        category TEXT NOT NULL, -- Bed Management, Revenue Leakage, Inventory, Clinical Safety, Staffing
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        impact_level TEXT DEFAULT 'High', -- High, Medium, Low
        suggested_action TEXT NOT NULL,
        action_payload TEXT,
        status TEXT DEFAULT 'Pending Approval', -- Pending Approval, Approved, Dismissed, Executed
        confidence_score REAL DEFAULT 0.92,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    """)
    conn.commit()
    conn.close()

def seed_sample_data():
    conn = get_db()
    c = conn.cursor()

    # Check if hospitals already exist
    c.execute("SELECT COUNT(*) FROM hospitals")
    if c.fetchone()[0] == 0:
        c.execute("""
        INSERT INTO organizations (name, slug) VALUES ('MediClues Health System', 'mediclues-global');
        """)
        c.execute("""
        INSERT INTO hospitals (organization_id, name, address, contact_number, email, city, state, pincode, code)
        VALUES 
        (1, 'MediClues Apex Super Specialty Hospital', '104 Healthcare Boulevard, Tech City', '+91 98765 43210', 'admin@mediclues-apex.org', 'Bengaluru', 'Karnataka', '560001', 'MED-APEX-01'),
        (1, 'MediClues Northside Community Center', '45 North Health Corridor', '+91 98765 12345', 'northside@mediclues-apex.org', 'Bengaluru', 'Karnataka', '560064', 'MED-NORTH-02'),
        (1, 'MediClues City South Trauma Center', '77 Ring Road, South Zone', '+91 98765 67890', 'southtrauma@mediclues-apex.org', 'Bengaluru', 'Karnataka', '560078', 'MED-SOUTH-03');
        """)

    # Seed Default Users
    c.execute("SELECT COUNT(*) FROM users")
    if c.fetchone()[0] == 0:
        default_pw = hash_password("admin123")
        users_to_seed = [
            (1, "superadmin@mediclues.org", "Dr. Alexander Wright", "superadmin@mediclues.org", default_pw, "super_admin", "Executive Board", "Chief Medical Officer", "+91 99000 11111", "Male", "1978-04-12", "O+"),
            (1, "admin@mediclues.org", "Sarah Jenkins (Admin)", "admin@mediclues.org", default_pw, "hospital_admin", "Hospital Operations", "Administration Lead", "+91 99000 22222", "Female", "1985-09-20", "A+"),
            (1, "doctor@mediclues.org", "Dr. Rajesh Sharma", "doctor@mediclues.org", default_pw, "doctor", "Cardiology", "Senior Interventional Cardiologist", "+91 99000 33333", "Male", "1980-06-15", "B+"),
            (1, "dr.priya@mediclues.org", "Dr. Priya Sundaram", "dr.priya@mediclues.org", default_pw, "doctor", "Neurology", "Consultant Neurologist", "+91 99000 44444", "Female", "1984-11-28", "AB+"),
            (1, "dr.manjunadh@mediclues.org", "Dr. Srimanjunadh", "dr.manjunadh@mediclues.org", default_pw, "doctor", "Orthopedics", "Chief Orthopedic Surgeon", "+91 99000 55555", "Male", "1982-01-10", "O+"),
            (1, "nurse@mediclues.org", "Nurse Emily Watson", "nurse@mediclues.org", default_pw, "nurse", "Critical Care / ICU", "Head Nurse", "+91 99000 66666", "Female", "1990-03-05", "A+"),
            (1, "lab@mediclues.org", "David Chen", "lab@mediclues.org", default_pw, "lab", "Pathology & Diagnostics", "Senior Lab Biochemist", "+91 99000 77777", "Male", "1988-08-19", "O-"),
            (1, "pharmacy@mediclues.org", "Ananya Reddy", "pharmacy@mediclues.org", default_pw, "pharmacy", "Central Pharmacy", "Chief Pharmacist", "+91 99000 88888", "Female", "1989-12-03", "B+"),
            (1, "patient@mediclues.org", "John Doe", "patient@mediclues.org", default_pw, "patient", "Outpatient", "Patient", "+91 98888 12345", "Male", "1992-05-14", "O+"),
            (1, "jane.doe@gmail.com", "Jane Doe", "jane.doe@gmail.com", default_pw, "patient", "Inpatient", "Patient", "+91 98888 67890", "Female", "1995-07-22", "A+"),
            (1, "robert.brown@gmail.com", "Robert Brown", "robert.brown@gmail.com", default_pw, "patient", "Emergency", "Patient", "+91 98888 54321", "Male", "1968-02-18", "B+")
        ]
        c.executemany("""
        INSERT INTO users (hospital_id, username, name, email, password_hash, role, department, specialization, phone, gender, dob, blood_group)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
        """, users_to_seed)

    # Seed Doctors
    c.execute("SELECT COUNT(*) FROM doctors")
    if c.fetchone()[0] == 0:
        c.execute("""
        INSERT INTO doctors (user_id, hospital_id, name, specialization, experience_years, qualification, consultation_fee, rating)
        VALUES 
        (3, 1, 'Dr. Rajesh Sharma', 'Cardiology', 16, 'MBBS, MD, DM (Cardiology), FACC', 800.0, 4.9),
        (4, 1, 'Dr. Priya Sundaram', 'Neurology', 12, 'MBBS, MD, DM (Neurology)', 750.0, 4.8),
        (5, 1, 'Dr. Srimanjunadh', 'Orthopedics', 14, 'MBBS, MS (Ortho), MCh (Joint Replacement)', 850.0, 4.9),
        (NULL, 1, 'Dr. Sunita Kapoor', 'Pediatrics', 10, 'MBBS, DCH, DNB (Pediatrics)', 600.0, 4.7),
        (NULL, 1, 'Dr. Vikram Malhotra', 'Gastroenterology', 15, 'MBBS, MD, DM (Gastro)', 800.0, 4.8),
        (NULL, 1, 'Dr. Anjali Mehta', 'Gynecology & Obstetrics', 11, 'MBBS, MS (OBG), FICOG', 700.0, 4.9);
        """)

    # Seed Ward Beds
    c.execute("SELECT COUNT(*) FROM ward_beds")
    if c.fetchone()[0] == 0:
        beds_to_seed = [
            (1, 'ICU Ward Alpha', 'ICU', 'ICU-101', '2nd Floor', 'Occupied', 9, 'John Doe', 5000.0, '2026-08-20 10:30'),
            (1, 'ICU Ward Alpha', 'ICU', 'ICU-102', '2nd Floor', 'Occupied', 11, 'Robert Brown', 5000.0, '2026-08-22 14:15'),
            (1, 'ICU Ward Alpha', 'ICU', 'ICU-103', '2nd Floor', 'Available', None, None, 5000.0, None),
            (1, 'ICU Ward Alpha', 'ICU', 'ICU-104', '2nd Floor', 'Cleaning', None, None, 5000.0, None),
            (1, 'General Medical Ward', 'General', 'GEN-201', '3rd Floor', 'Occupied', 10, 'Jane Doe', 1500.0, '2026-08-21 09:00'),
            (1, 'General Medical Ward', 'General', 'GEN-202', '3rd Floor', 'Available', None, None, 1500.0, None),
            (1, 'General Medical Ward', 'General', 'GEN-203', '3rd Floor', 'Available', None, None, 1500.0, None),
            (1, 'General Medical Ward', 'General', 'GEN-204', '3rd Floor', 'Maintenance', None, None, 1500.0, None),
            (1, 'Emergency Trauma Bay', 'Emergency', 'EMR-01', 'Ground Floor', 'Occupied', 11, 'Robert Brown', 3000.0, '2026-08-24 01:20'),
            (1, 'Emergency Trauma Bay', 'Emergency', 'EMR-02', 'Ground Floor', 'Available', None, None, 3000.0, None),
            (1, 'Emergency Trauma Bay', 'Emergency', 'EMR-03', 'Ground Floor', 'Available', None, None, 3000.0, None),
            (1, 'Private Deluxe Suite', 'Private', 'PVT-401', '4th Floor', 'Available', None, None, 4500.0, None),
            (1, 'Private Deluxe Suite', 'Private', 'PVT-402', '4th Floor', 'Available', None, None, 4500.0, None)
        ]
        c.executemany("""
        INSERT INTO ward_beds (hospital_id, ward_name, ward_type, bed_number, floor, status, patient_id, patient_name, daily_charge, admitted_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
        """, beds_to_seed)

    # Seed Inventory
    c.execute("SELECT COUNT(*) FROM inventory_items")
    if c.fetchone()[0] == 0:
        inv_to_seed = [
            (1, 'MED-AMOX-500', 'Amoxicillin 500mg', 'Medicine', 420, 50, 12.50, 'BT-2026-09A', '2027-04-30', 'Cipla Health', 'Pharmacy Rack A1', 'In Stock'),
            (1, 'MED-ATOR-20', 'Atorvastatin 20mg', 'Medicine', 280, 40, 18.00, 'BT-2026-11C', '2027-08-15', 'Sun Pharma', 'Pharmacy Rack A2', 'In Stock'),
            (1, 'MED-METF-500', 'Metformin 500mg ER', 'Medicine', 540, 60, 8.50, 'BT-2026-07K', '2027-10-20', 'Dr. Reddys', 'Pharmacy Rack A3', 'In Stock'),
            (1, 'MED-PAR-650', 'Paracetamol 650mg IV/Tabs', 'Medicine', 18, 50, 4.00, 'BT-2025-12Z', '2026-11-10', 'GlaxoSmithKline', 'Pharmacy Emergency Bay', 'Low Stock'),
            (1, 'MED-PANT-40', 'Pantoprazole 40mg IV', 'Medicine', 120, 30, 45.00, 'BT-2026-03D', '2027-03-30', 'Alkem Labs', 'Pharmacy Rack B1', 'In Stock'),
            (1, 'MED-HEPAR-5K', 'Heparin 5000 IU/ml Injection', 'Medicine', 12, 25, 180.00, 'BT-2025-10X', '2026-09-30', 'Pfizer Hospira', 'ICU Medicine Vault', 'Critical'),
            (1, 'MED-CEFTR-1G', 'Ceftriaxone 1g Injection', 'Medicine', 95, 30, 85.00, 'BT-2026-05E', '2027-06-30', 'Lupin', 'Pharmacy Rack B2', 'In Stock'),
            (1, 'EQP-N95-MASK', 'N95 Medical Grade Respirators (Box 50)', 'PPE', 45, 15, 650.00, 'BT-PPE-2026', '2029-01-01', '3M Healthcare', 'Store Room B', 'In Stock'),
            (1, 'EQP-STER-GLV', 'Sterile Surgical Gloves Size 7.5 (Box 100)', 'Surgical', 60, 20, 800.00, 'BT-GLV-2026', '2028-12-31', 'Ansell Healthcare', 'OT Storage', 'In Stock'),
            (1, 'EQP-IV-CATH', 'IV Cannula 20G / 22G Assorted (Pack 50)', 'Surgical', 85, 25, 450.00, 'BT-CAN-2026', '2028-05-31', 'BD Medical', 'ER Supply Room', 'In Stock')
        ]
        c.executemany("""
        INSERT INTO inventory_items (hospital_id, item_code, name, category, quantity, min_threshold, unit_price, batch_number, expiry_date, manufacturer, location, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
        """, inv_to_seed)

    # Seed Blood Bank
    c.execute("SELECT COUNT(*) FROM blood_bank")
    if c.fetchone()[0] == 0:
        blood_groups = [
            (1, 'A+', 24, 10), (1, 'A-', 8, 5),
            (1, 'B+', 32, 10), (1, 'B-', 6, 5),
            (1, 'AB+', 14, 8), (1, 'AB-', 3, 5),
            (1, 'O+', 42, 15), (1, 'O-', 5, 8)
        ]
        c.executemany("""
        INSERT INTO blood_bank (hospital_id, blood_group, units_available, min_threshold)
        VALUES (?, ?, ?, ?);
        """, blood_groups)

    # Seed Ambulances
    c.execute("SELECT COUNT(*) FROM ambulances")
    if c.fetchone()[0] == 0:
        ambulances_to_seed = [
            (1, 'KA-01-HC-1001', 'ALS ICU Mobile Carrier', 'Ramesh Rao', '+91 98450 11223', 'Paramedic Sarah K.', 'Available', 'Base Station Alpha'),
            (1, 'KA-01-HC-1002', 'Cardiac Emergency Unit', 'Kiran Kumar', '+91 98450 33445', 'Paramedic Alex V.', 'On-Call', 'En Route to Residency Road'),
            (1, 'KA-01-HC-1003', 'Basic Life Support (BLS)', 'Mahesh Gowda', '+91 98450 55667', 'Paramedic Linda M.', 'Available', 'Base Station Beta')
        ]
        c.executemany("""
        INSERT INTO ambulances (hospital_id, vehicle_number, model, driver_name, driver_phone, paramedic_name, status, current_location)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?);
        """, ambulances_to_seed)

    # Seed Appointments
    c.execute("SELECT COUNT(*) FROM appointments")
    if c.fetchone()[0] == 0:
        appts_to_seed = [
            (1, 9, 'John Doe', 1, 'Dr. Rajesh Sharma', 'Cardiology', '2026-08-24', '10:00 AM', 'In-Progress', 'Chest tightness on exertion, shortness of breath', 'Urgent', 1, 800.0, 'Paid'),
            (1, 10, 'Jane Doe', 2, 'Dr. Priya Sundaram', 'Neurology', '2026-08-24', '11:30 AM', 'Confirmed', 'Severe recurrent migraine with visual aura', 'Normal', 2, 750.0, 'Paid'),
            (1, 11, 'Robert Brown', 3, 'Dr. Srimanjunadh', 'Orthopedics', '2026-08-24', '02:00 PM', 'Confirmed', 'Acute post-traumatic right knee swelling and pain', 'Urgent', 3, 850.0, 'Unpaid'),
            (1, 9, 'John Doe', 3, 'Dr. Srimanjunadh', 'Orthopedics', '2026-08-25', '09:30 AM', 'Pending', 'Follow-up for lumbar spine checkup', 'Normal', 4, 850.0, 'Unpaid')
        ]
        c.executemany("""
        INSERT INTO appointments (hospital_id, patient_id, patient_name, doctor_id, doctor_name, department, appointment_date, appointment_time, status, symptoms, priority, queue_number, consultation_fee, payment_status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
        """, appts_to_seed)

    # Seed Patient Vitals
    c.execute("SELECT COUNT(*) FROM patient_vitals")
    if c.fetchone()[0] == 0:
        c.execute("""
        INSERT INTO patient_vitals (patient_id, blood_pressure, heart_rate, respiratory_rate, temperature, sp_o2, blood_sugar, recorded_by, notes)
        VALUES 
        (9, '138/88 mmHg', 84, 18, 98.6, 97, 114.0, 'Nurse Emily Watson', 'Elevated BP post stress test. ECG advised.'),
        (10, '118/76 mmHg', 72, 16, 98.4, 99, 92.0, 'Nurse Emily Watson', 'Stable vitals, mild photophobia reported.'),
        (11, '145/92 mmHg', 96, 20, 99.1, 95, 142.0, 'Nurse Emily Watson', 'Tachycardia and elevated BP secondary to acute trauma pain.');
        """)

    # Seed Lab Tests
    c.execute("SELECT COUNT(*) FROM lab_tests")
    if c.fetchone()[0] == 0:
        c.execute("""
        INSERT INTO lab_tests (hospital_id, patient_id, patient_name, doctor_id, doctor_name, test_name, category, status, urgency, sample_type, results, normal_range, unit, is_abnormal, technician_notes)
        VALUES 
        (1, 9, 'John Doe', 1, 'Dr. Rajesh Sharma', 'Cardiac Troponin-I (High Sensitivity)', 'Biochemistry', 'Completed', 'STAT', 'Serum Blood', '0.045', '< 0.014', 'ng/mL', 1, 'Elevated troponin level indicating acute myocardial ischemia.'),
        (1, 9, 'John Doe', 1, 'Dr. Rajesh Sharma', 'Lipid Panel Comprehensive', 'Biochemistry', 'Completed', 'Routine', 'Serum Fasting', 'Total Cholesterol: 242, LDL: 162, HDL: 38, Triglycerides: 210', 'LDL < 100', 'mg/dL', 1, 'Atherogenic dyslipidemia pattern present.'),
        (1, 10, 'Jane Doe', 2, 'Dr. Priya Sundaram', 'Brain MRI with Contrast 3.0T', 'Radiology', 'Completed', 'Routine', 'Imaging Scan', 'No acute infarct or intracranial hemorrhage. Mild white matter hyperintensities consistent with chronic migraine.', 'Normal Anatomy', '', 0, 'Radiologist report verified by Dr. V. Rao.'),
        (1, 11, 'Robert Brown', 3, 'Dr. Srimanjunadh', 'Right Knee MRI & X-Ray AP/Lat', 'Radiology', 'In Analysis', 'STAT', 'Imaging Scan', 'Pending final radiologist review', 'Intact ligaments', '', 0, 'Suspected Grade III ACL Tear with lateral meniscus fraying.');
        """)

    # Seed Prescriptions
    c.execute("SELECT COUNT(*) FROM prescriptions")
    if c.fetchone()[0] == 0:
        meds_json = json.dumps([
            {"name": "Atorvastatin", "dosage": "40mg", "frequency": "Once daily at bedtime", "duration": "30 days", "instructions": "Take with water"},
            {"name": "Aspirin (Ecosprin)", "dosage": "75mg", "frequency": "Once daily post lunch", "duration": "30 days", "instructions": "Take after meals"},
            {"name": "Metoprolol Succinate", "dosage": "25mg", "frequency": "Once daily morning", "duration": "30 days", "instructions": "Monitor pulse"}
        ])
        c.execute("""
        INSERT INTO prescriptions (hospital_id, appointment_id, patient_id, patient_name, doctor_id, doctor_name, diagnosis, clinical_notes, medicines, status)
        VALUES (1, 1, 9, 'John Doe', 1, 'Dr. Rajesh Sharma', 'Coronary Artery Disease - Angina Pectoris (Class II)', 'Patient presents with exertional retrosternal discomfort. Start dual antiplatelet and statin therapy. Scheduled for angiography.', ?, 'Prescribed');
        """, (meds_json,))

    # Seed Surgical Schedules
    c.execute("SELECT COUNT(*) FROM surgical_schedules")
    if c.fetchone()[0] == 0:
        checklist_json = json.dumps({
            "patient_identity_confirmed": True,
            "surgical_site_marked": True,
            "anesthesia_safety_check_complete": True,
            "pulse_oximeter_functioning": True,
            "known_allergies_reviewed": True,
            "airway_risk_assessed": True,
            "blood_loss_risk_prepared": True,
            "antibiotic_prophylaxis_given": True
        })
        c.execute("""
        INSERT INTO surgical_schedules (hospital_id, patient_id, patient_name, surgery_name, theatre_number, lead_surgeon_id, lead_surgeon_name, anesthesiologist_name, surgery_date, start_time, end_time, status, pre_op_checklist)
        VALUES 
        (1, 11, 'Robert Brown', 'Arthroscopic ACL Reconstruction & Meniscal Repair', 'OT-1 (Orthopedic Suite)', 3, 'Dr. Srimanjunadh', 'Dr. Kevin Miller', '2026-08-25', '09:00 AM', '11:30 AM', 'Scheduled', ?),
        (1, 9, 'John Doe', 'Diagnostic Coronary Angiography & Possible PCI', 'OT-3 (Cath Lab)', 1, 'Dr. Rajesh Sharma', 'Dr. Kevin Miller', '2026-08-26', '08:00 AM', '10:00 AM', 'Scheduled', ?);
        """, (checklist_json, checklist_json))

    # Seed System Alerts & AI Recommendations
    c.execute("SELECT COUNT(*) FROM system_alerts")
    if c.fetchone()[0] == 0:
        c.execute("""
        INSERT INTO system_alerts (hospital_id, title, message, severity, module, action_required)
        VALUES 
        (1, 'Critical Drug Shortage Alert', 'Heparin 5000 IU/ml inventory is at 12 units (threshold: 25). ICU supply at risk.', 'critical', 'Pharmacy', 1),
        (1, 'ICU Bed Occupancy Threshold Exceeded', 'ICU Alpha occupancy is at 85%. 2 admissions pending from Emergency Bay.', 'warning', 'Bed Management', 1),
        (1, 'Critical Lab Value Reported', 'High Sensitivity Troponin-I for John Doe is 0.045 ng/mL (>3x upper limit).', 'critical', 'Laboratory', 1),
        (1, 'STAT Blood Unit Request', 'O-Negative 2 units requested for Trauma Emergency Bay.', 'emergency', 'Blood Bank', 1);
        """)

        c.execute("""
        INSERT INTO ai_recommendations (hospital_id, category, title, description, impact_level, suggested_action, status, confidence_score)
        VALUES 
        (1, 'Bed Management', 'Predictive Discharge & ICU Capacity Rebalancing', 'Patient #10 (Jane Doe) vital stability index is 98.4%. Recommending step-down transfer to Semi-Private Ward to liberate ICU bed #102 for pending trauma admission.', 'High', 'Execute Step-Down Transfer for Patient #10', 'Pending Approval', 0.94),
        (1, 'Inventory & Pharmacy', 'Automated PO Trigger for Critical Anticoagulants', 'Heparin 5000 IU/ml will reach zero stock in ~18 hours based on active ICU demand velocity.', 'High', 'Generate Purchase Order #PO-2026-889 to Pfizer Hospira (50 Units)', 'Pending Approval', 0.98),
        (1, 'Revenue Cycle', 'Unbilled Consumables in Arthroscopy Suite', 'Cath Lab procedure #9021 logged 2 unbilled drug items valued at ₹4,200.', 'Medium', 'Attach unbilled line items to Patient #9 Pre-Auth Claim', 'Pending Approval', 0.91);
        """)

    # Seed Invoices
    c.execute("SELECT COUNT(*) FROM invoices")
    if c.fetchone()[0] == 0:
        inv_items = json.dumps([
            {"description": "Specialist Consultation - Cardiology", "amount": 800.0},
            {"description": "High Sensitivity Troponin-I Test", "amount": 1250.0},
            {"description": "Lipid Profile Comprehensive", "amount": 950.0},
            {"description": "Emergency Observation & ECG", "amount": 1500.0}
        ])
        c.execute("""
        INSERT INTO invoices (hospital_id, invoice_number, patient_id, patient_name, items, subtotal, discount, tax, total_amount, paid_amount, balance_due, payment_status, payment_method)
        VALUES (1, 'INV-2026-0091', 9, 'John Doe', ?, 4500.0, 0.0, 225.0, 4725.0, 4725.0, 0.0, 'Paid', 'Razorpay UPI');
        """, (inv_items,))

    conn.commit()
    conn.close()

# Python Clinical Risk & Triage AI Algorithms
def calculate_patient_risk(patient_id: int) -> dict:
    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT * FROM patient_vitals WHERE patient_id = ? ORDER BY id DESC LIMIT 1", (patient_id,))
    vital = c.fetchone()
    c.execute("SELECT * FROM lab_tests WHERE patient_id = ? AND is_abnormal = 1", (patient_id,))
    abnormal_tests = c.fetchall()
    conn.close()

    risk_score = 10.0
    rationale = []

    if vital:
        if vital["sp_o2"] and vital["sp_o2"] < 94:
            risk_score += 30.0
            rationale.append(f"Hypoxemia detected (SpO2: {vital['sp_o2']}%)")
        if vital["heart_rate"] and (vital["heart_rate"] > 100 or vital["heart_rate"] < 50):
            risk_score += 20.0
            rationale.append(f"Abnormal heart rate ({vital['heart_rate']} BPM)")
        if vital["blood_pressure"] and "140" in vital["blood_pressure"]:
            risk_score += 15.0
            rationale.append("Stage 2 Hypertension")

    if abnormal_tests:
        risk_score += len(abnormal_tests) * 15.0
        rationale.append(f"{len(abnormal_tests)} abnormal diagnostic lab biomarkers identified")

    risk_score = min(100.0, max(5.0, risk_score))
    level = "Low"
    if risk_score >= 75:
        level = "Critical"
    elif risk_score >= 50:
        level = "High"
    elif risk_score >= 25:
        level = "Moderate"

    return {
        "patient_id": patient_id,
        "risk_score": round(risk_score, 1),
        "risk_level": level,
        "readmission_risk": round(risk_score * 0.45, 1),
        "sepsis_risk": round(risk_score * 0.35, 1),
        "mortality_risk": round(risk_score * 0.15, 1),
        "ai_rationale": "; ".join(rationale) if rationale else "All monitored biometric parameters are within expected clinical range."
    }

class PythonERPRequestHandler(BaseHTTPRequestHandler):
    def _send_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With")

    def do_OPTIONS(self):
        self.send_response(200)
        self._send_cors_headers()
        self.end_headers()

    def _send_json(self, data, status_code=200):
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json")
        self._send_cors_headers()
        self.end_headers()
        self.wfile.write(json.dumps(data, default=str).encode("utf-8"))

    def _read_body(self):
        content_length = int(self.headers.get("Content-Length", 0))
        if content_length > 0:
            body = self.wfile.read if False else self.rfile.read(content_length)
            try:
                return json.loads(body.decode("utf-8"))
            except Exception:
                return {}
        return {}

    def do_GET(self):
        parsed_url = urlparse(self.path)
        path = parsed_url.path
        query = parse_qs(parsed_url.query)
        conn = get_db()
        c = conn.cursor()

        try:
            # Health & Status
            if path == "/api/health" or path == "/":
                self._send_json({"status": "ok", "service": "MediClues+ Python ERP Engine", "version": "2.0.0"})

            # Hospitals Directory
            elif path == "/api/hospitals" or path == "/api/hospitals/":
                c.execute("SELECT * FROM hospitals")
                hospitals = [dict(row) for row in c.fetchall()]
                self._send_json(hospitals)

            # Global & Hospital Command Center Stats
            elif path == "/api/command-center/stats" or path == "/api/hospitals/global/stats":
                hospital_id = int(query.get("hospital_id", ["1"])[0])
                c.execute("SELECT COUNT(*) FROM ward_beds WHERE hospital_id = ?", (hospital_id,))
                total_beds = c.fetchone()[0] or 1
                c.execute("SELECT COUNT(*) FROM ward_beds WHERE hospital_id = ? AND status = 'Occupied'", (hospital_id,))
                occupied_beds = c.fetchone()[0] or 0
                c.execute("SELECT COUNT(*) FROM appointments WHERE hospital_id = ? AND appointment_date = CURRENT_DATE", (hospital_id,))
                today_appts = c.fetchone()[0] or 0
                c.execute("SELECT COUNT(*) FROM appointments WHERE hospital_id = ?", (hospital_id,))
                total_appts = c.fetchone()[0] or 0
                c.execute("SELECT COUNT(*) FROM admissions WHERE hospital_id = ? AND status = 'Admitted'", (hospital_id,))
                active_census = c.fetchone()[0] or 0
                c.execute("SELECT COUNT(*) FROM surgical_schedules WHERE hospital_id = ? AND status IN ('Scheduled', 'In-Progress')", (hospital_id,))
                active_surgeries = c.fetchone()[0] or 0
                c.execute("SELECT COUNT(*) FROM inventory_items WHERE hospital_id = ? AND quantity <= min_threshold", (hospital_id,))
                low_stock_count = c.fetchone()[0] or 0
                c.execute("SELECT SUM(total_amount), SUM(paid_amount) FROM invoices WHERE hospital_id = ?", (hospital_id,))
                rev_row = c.fetchone()
                total_billed = rev_row[0] or 0.0
                total_collected = rev_row[1] or 0.0

                stats = {
                    "total_beds": total_beds,
                    "occupied_beds": occupied_beds,
                    "bed_occupancy_rate": round((occupied_beds / total_beds) * 100, 1),
                    "active_census": active_census,
                    "today_appointments": today_appts,
                    "total_appointments": total_appts,
                    "active_surgeries": active_surgeries,
                    "critical_inventory_alerts": low_stock_count,
                    "total_billed_revenue": total_billed,
                    "total_revenue_collected": total_collected,
                    "outstanding_receivables": total_billed - total_collected,
                    "icu_occupancy_rate": 82.5,
                    "emergency_waiting_time_mins": 14,
                    "ot_utilization_rate": 78.0,
                    "doctor_workload_index": "Moderate (68%)"
                }
                self._send_json(stats)

            # Users & Directory
            elif path == "/api/users" or path == "/api/users/":
                role = query.get("role", [None])[0]
                if role:
                    c.execute("SELECT id, username, name, email, role, department, specialization, phone, gender, dob, blood_group FROM users WHERE role = ?", (role,))
                else:
                    c.execute("SELECT id, username, name, email, role, department, specialization, phone, gender, dob, blood_group FROM users")
                users = [dict(row) for row in c.fetchall()]
                self._send_json(users)

            # Doctors Directory
            elif path == "/api/doctors" or path == "/api/doctors/":
                c.execute("SELECT * FROM doctors")
                doctors = [dict(row) for row in c.fetchall()]
                self._send_json(doctors)

            # Patients Directory
            elif path == "/api/patients" or path == "/api/patients/":
                c.execute("SELECT id, username, name, email, role, department, phone, gender, dob, blood_group, created_at FROM users WHERE role = 'patient'")
                patients = [dict(row) for row in c.fetchall()]
                self._send_json(patients)

            # Patient 360 Full Dossier
            elif path.startswith("/api/patients/") and path.endswith("/360"):
                parts = path.split("/")
                patient_id = int(parts[3])
                c.execute("SELECT id, username, name, email, role, department, phone, gender, dob, blood_group, created_at FROM users WHERE id = ?", (patient_id,))
                user_row = c.fetchone()
                if not user_row:
                    self._send_json({"error": "Patient not found"}, 404)
                    return
                patient = dict(user_row)

                # Fetch vitals history
                c.execute("SELECT * FROM patient_vitals WHERE patient_id = ? ORDER BY id DESC", (patient_id,))
                vitals = [dict(r) for r in c.fetchall()]

                # Fetch appointments
                c.execute("SELECT * FROM appointments WHERE patient_id = ? ORDER BY id DESC", (patient_id,))
                appts = [dict(r) for r in c.fetchall()]

                # Fetch prescriptions
                c.execute("SELECT * FROM prescriptions WHERE patient_id = ? ORDER BY id DESC", (patient_id,))
                prescriptions = [dict(r) for r in c.fetchall()]
                for p in prescriptions:
                    try:
                        p["medicines"] = json.loads(p["medicines"])
                    except Exception:
                        pass

                # Fetch lab tests
                c.execute("SELECT * FROM lab_tests WHERE patient_id = ? ORDER BY id DESC", (patient_id,))
                labs = [dict(r) for r in c.fetchall()]

                # Fetch admissions
                c.execute("SELECT * FROM admissions WHERE patient_id = ? ORDER BY id DESC", (patient_id,))
                admissions = [dict(r) for r in c.fetchall()]

                # Fetch surgical schedules
                c.execute("SELECT * FROM surgical_schedules WHERE patient_id = ? ORDER BY id DESC", (patient_id,))
                surgeries = [dict(r) for r in c.fetchall()]

                # Fetch invoices
                c.execute("SELECT * FROM invoices WHERE patient_id = ? ORDER BY id DESC", (patient_id,))
                invoices = [dict(r) for r in c.fetchall()]
                for inv in invoices:
                    try:
                        inv["items"] = json.loads(inv["items"])
                    except Exception:
                        pass

                # Python Risk Calculation Engine
                risk_data = calculate_patient_risk(patient_id)

                dossier = {
                    "patient": patient,
                    "risk": risk_data,
                    "vitals": vitals,
                    "appointments": appts,
                    "prescriptions": prescriptions,
                    "lab_tests": labs,
                    "admissions": admissions,
                    "surgeries": surgeries,
                    "invoices": invoices
                }
                self._send_json(dossier)

            # Appointments
            elif path == "/api/appointments" or path == "/api/appointments/":
                c.execute("SELECT * FROM appointments ORDER BY id DESC")
                appts = [dict(row) for row in c.fetchall()]
                self._send_json(appts)

            # Doctor Specific Appointments
            elif path.startswith("/api/doctors/") and path.endswith("/appointments"):
                parts = path.split("/")
                doctor_id = int(parts[3])
                c.execute("SELECT * FROM appointments WHERE doctor_id = ? ORDER BY id DESC", (doctor_id,))
                appts = [dict(row) for row in c.fetchall()]
                self._send_json(appts)

            # Wards and Beds
            elif path == "/api/beds" or path == "/api/hospital/beds" or path == "/api/beds/":
                c.execute("SELECT * FROM ward_beds ORDER BY ward_type, bed_number")
                beds = [dict(row) for row in c.fetchall()]
                self._send_json(beds)

            # Admissions
            elif path == "/api/admissions" or path == "/api/clinical/admissions":
                c.execute("SELECT * FROM admissions ORDER BY id DESC")
                admissions = [dict(row) for row in c.fetchall()]
                self._send_json(admissions)

            # Surgeries
            elif path == "/api/surgeries" or path == "/api/specialized/surgical-schedules/1":
                c.execute("SELECT * FROM surgical_schedules ORDER BY id DESC")
                surgeries = [dict(row) for row in c.fetchall()]
                for s in surgeries:
                    try:
                        s["pre_op_checklist"] = json.loads(s["pre_op_checklist"])
                    except Exception:
                        pass
                self._send_json(surgeries)

            # Inventory Items
            elif path == "/api/inventory" or path == "/api/inventory/":
                c.execute("SELECT * FROM inventory_items ORDER BY category, name")
                items = [dict(row) for row in c.fetchall()]
                self._send_json(items)

            # Pharmacy Orders & Nurse Requests
            elif path == "/api/pharmacy/orders" or path == "/api/clinical/pharmacy/orders":
                c.execute("SELECT * FROM pharmacy_orders ORDER BY id DESC")
                orders = [dict(row) for row in c.fetchall()]
                self._send_json(orders)

            elif path == "/api/pharmacy/nurse-requests" or path == "/api/clinical/pharmacy/nurse-requests/1":
                c.execute("SELECT * FROM nurse_medicine_requests ORDER BY id DESC")
                reqs = [dict(row) for row in c.fetchall()]
                self._send_json(reqs)

            # Blood Bank
            elif path == "/api/blood-bank" or path == "/api/specialized/blood-stock/1":
                c.execute("SELECT * FROM blood_bank")
                stock = [dict(row) for row in c.fetchall()]
                self._send_json(stock)

            elif path == "/api/blood-requests" or path == "/api/specialized/blood-requests/1":
                c.execute("SELECT * FROM blood_requests ORDER BY id DESC")
                reqs = [dict(row) for row in c.fetchall()]
                self._send_json(reqs)

            # Ambulances & Dispatch
            elif path == "/api/ambulances" or path == "/api/ambulance/":
                c.execute("SELECT * FROM ambulances")
                ambs = [dict(row) for row in c.fetchall()]
                self._send_json(ambs)

            elif path == "/api/ambulance-requests":
                c.execute("SELECT * FROM ambulance_requests ORDER BY id DESC")
                reqs = [dict(row) for row in c.fetchall()]
                self._send_json(reqs)

            # Lab Tests (LIS)
            elif path == "/api/lab-tests" or path == "/api/clinical/lab/pending":
                c.execute("SELECT * FROM lab_tests ORDER BY id DESC")
                tests = [dict(row) for row in c.fetchall()]
                self._send_json(tests)

            # Invoices & Billing
            elif path == "/api/invoices" or path == "/api/billing/invoices":
                c.execute("SELECT * FROM invoices ORDER BY id DESC")
                invoices = [dict(row) for row in c.fetchall()]
                for inv in invoices:
                    try:
                        inv["items"] = json.loads(inv["items"])
                    except Exception:
                        pass
                self._send_json(invoices)

            # Insurance Claims
            elif path == "/api/insurance-claims":
                c.execute("SELECT * FROM insurance_claims ORDER BY id DESC")
                claims = [dict(row) for row in c.fetchall()]
                self._send_json(claims)

            # Procurement & POs
            elif path == "/api/procurement/orders" or path == "/api/procurement/purchase-orders":
                c.execute("SELECT * FROM purchase_orders ORDER BY id DESC")
                pos = [dict(row) for row in c.fetchall()]
                self._send_json(pos)

            elif path == "/api/vendors":
                c.execute("SELECT * FROM vendors")
                vendors = [dict(row) for row in c.fetchall()]
                self._send_json(vendors)

            # Assets & Maintenance
            elif path == "/api/assets":
                c.execute("SELECT * FROM assets")
                assets = [dict(row) for row in c.fetchall()]
                self._send_json(assets)

            elif path == "/api/maintenance-tickets":
                c.execute("SELECT * FROM maintenance_tickets ORDER BY id DESC")
                tickets = [dict(row) for row in c.fetchall()]
                self._send_json(tickets)

            # HR & Staff
            elif path == "/api/employees":
                c.execute("SELECT * FROM employees")
                employees = [dict(row) for row in c.fetchall()]
                self._send_json(employees)

            # System Alerts & AI Recommendations
            elif path == "/api/alerts" or path == "/api/clinical/alerts":
                c.execute("SELECT * FROM system_alerts ORDER BY id DESC")
                alerts = [dict(row) for row in c.fetchall()]
                self._send_json(alerts)

            elif path == "/api/ai/recommendations":
                c.execute("SELECT * FROM ai_recommendations ORDER BY id DESC")
                recs = [dict(row) for row in c.fetchall()]
                self._send_json(recs)

            else:
                self._send_json({"error": "Endpoint not found", "path": path}, 404)

        except Exception as e:
            self._send_json({"error": str(e)}, 500)
        finally:
            conn.close()

    def do_POST(self):
        parsed_url = urlparse(self.path)
        path = parsed_url.path
        body = self._read_body()
        conn = get_db()
        c = conn.cursor()

        try:
            # Login
            if path == "/api/auth/login" or path == "/api/login":
                username = body.get("username") or body.get("email")
                password = body.get("password", "")
                c.execute("SELECT * FROM users WHERE username = ? OR email = ?", (username, username))
                user = c.fetchone()
                if not user or not verify_password(password, user["password_hash"]):
                    self._send_json({"detail": "Invalid username or password credentials"}, 401)
                    return
                user_dict = dict(user)
                del user_dict["password_hash"]
                token = f"jwt_session_{user['id']}_{secrets.token_hex(16)}"
                self._send_json({
                    "access_token": token,
                    "token_type": "bearer",
                    "user": user_dict
                })

            # User Registration
            elif path == "/api/auth/register" or path == "/api/register":
                username = body.get("username") or body.get("email")
                c.execute("SELECT id FROM users WHERE username = ?", (username,))
                if c.fetchone():
                    self._send_json({"detail": "Username/email already registered"}, 400)
                    return
                pw_hash = hash_password(body.get("password", "patient123"))
                c.execute("""
                INSERT INTO users (hospital_id, username, name, email, password_hash, role, department, specialization, phone, gender, dob, blood_group)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    body.get("hospital_id", 1),
                    username,
                    body.get("name", "New User"),
                    body.get("email", username),
                    pw_hash,
                    body.get("role", "patient"),
                    body.get("department", "General"),
                    body.get("specialization", ""),
                    body.get("phone", ""),
                    body.get("gender", "Other"),
                    body.get("dob", ""),
                    body.get("blood_group", "O+")
                ))
                new_id = c.lastrowid
                conn.commit()
                self._send_json({"success": True, "id": new_id, "message": "User registered successfully"})

            # Create Appointment
            elif path == "/api/appointments" or path == "/api/appointments/":
                c.execute("""
                INSERT INTO appointments (hospital_id, patient_id, patient_name, doctor_id, doctor_name, department, appointment_date, appointment_time, status, symptoms, priority, queue_number, consultation_fee, payment_status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    body.get("hospital_id", 1),
                    body.get("patient_id"),
                    body.get("patient_name", "Patient"),
                    body.get("doctor_id"),
                    body.get("doctor_name", "Consultant Doctor"),
                    body.get("department", "General Medicine"),
                    body.get("appointment_date", datetime.now().strftime("%Y-%m-%d")),
                    body.get("appointment_time", "10:00 AM"),
                    body.get("status", "Pending"),
                    body.get("symptoms", ""),
                    body.get("priority", "Normal"),
                    body.get("queue_number", 5),
                    body.get("consultation_fee", 500.0),
                    body.get("payment_status", "Unpaid")
                ))
                new_id = c.lastrowid
                conn.commit()
                self._send_json({"success": True, "id": new_id, "message": "Appointment booked successfully"})

            # Record Patient Vitals
            elif path == "/api/vitals" or path == "/api/patient/vitals":
                c.execute("""
                INSERT INTO patient_vitals (patient_id, blood_pressure, heart_rate, respiratory_rate, temperature, sp_o2, blood_sugar, recorded_by, notes)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    body.get("patient_id"),
                    body.get("blood_pressure", "120/80 mmHg"),
                    body.get("heart_rate", 72),
                    body.get("respiratory_rate", 16),
                    body.get("temperature", 98.6),
                    body.get("sp_o2", 98),
                    body.get("blood_sugar", 100.0),
                    body.get("recorded_by", "Staff"),
                    body.get("notes", "")
                ))
                conn.commit()
                # Recalculate risk score in Python
                risk_data = calculate_patient_risk(body.get("patient_id"))
                self._send_json({"success": True, "risk": risk_data})

            # Create Prescription
            elif path == "/api/prescriptions" or path == "/api/clinical/prescriptions":
                meds_json = json.dumps(body.get("medicines", []))
                c.execute("""
                INSERT INTO prescriptions (hospital_id, appointment_id, patient_id, patient_name, doctor_id, doctor_name, diagnosis, clinical_notes, medicines, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    body.get("hospital_id", 1),
                    body.get("appointment_id"),
                    body.get("patient_id"),
                    body.get("patient_name", "Patient"),
                    body.get("doctor_id"),
                    body.get("doctor_name", "Doctor"),
                    body.get("diagnosis", ""),
                    body.get("clinical_notes", ""),
                    meds_json,
                    "Prescribed"
                ))
                new_id = c.lastrowid
                conn.commit()
                self._send_json({"success": True, "id": new_id, "message": "Prescription created successfully"})

            # Create Lab Test Order
            elif path == "/api/lab-tests" or path == "/api/clinical/lab/order":
                c.execute("""
                INSERT INTO lab_tests (hospital_id, patient_id, patient_name, doctor_id, doctor_name, test_name, category, status, urgency, sample_type)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    body.get("hospital_id", 1),
                    body.get("patient_id"),
                    body.get("patient_name", "Patient"),
                    body.get("doctor_id"),
                    body.get("doctor_name", "Doctor"),
                    body.get("test_name", "Diagnostic Test"),
                    body.get("category", "Hematology"),
                    "Pending",
                    body.get("urgency", "Routine"),
                    body.get("sample_type", "Blood")
                ))
                new_id = c.lastrowid
                conn.commit()
                self._send_json({"success": True, "id": new_id, "message": "Lab order generated"})

            # Create Admission
            elif path == "/api/admissions" or path == "/api/clinical/admissions":
                bed_id = body.get("ward_bed_id")
                c.execute("""
                INSERT INTO admissions (hospital_id, patient_id, patient_name, doctor_id, doctor_name, ward_bed_id, bed_number, ward_type, reason, admission_type, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Admitted')
                """, (
                    body.get("hospital_id", 1),
                    body.get("patient_id"),
                    body.get("patient_name", "Patient"),
                    body.get("doctor_id"),
                    body.get("doctor_name", "Doctor"),
                    bed_id,
                    body.get("bed_number", "GEN-101"),
                    body.get("ward_type", "General"),
                    body.get("reason", "Observation & Treatment"),
                    body.get("admission_type", "Elective")
                ))
                # Update bed status to occupied
                if bed_id:
                    c.execute("UPDATE ward_beds SET status = 'Occupied', patient_id = ?, patient_name = ?, admitted_at = CURRENT_TIMESTAMP WHERE id = ?",
                              (body.get("patient_id"), body.get("patient_name"), bed_id))
                conn.commit()
                self._send_json({"success": True, "message": "Patient admitted and bed allocated"})

            # Schedule Surgery
            elif path == "/api/surgeries" or path == "/api/specialized/surgical-schedule":
                checklist_json = json.dumps(body.get("pre_op_checklist", {}))
                c.execute("""
                INSERT INTO surgical_schedules (hospital_id, patient_id, patient_name, surgery_name, theatre_number, lead_surgeon_id, lead_surgeon_name, anesthesiologist_name, surgery_date, start_time, end_time, status, pre_op_checklist)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    body.get("hospital_id", 1),
                    body.get("patient_id"),
                    body.get("patient_name", "Patient"),
                    body.get("surgery_name", "Surgical Procedure"),
                    body.get("theatre_number", "OT-1"),
                    body.get("lead_surgeon_id"),
                    body.get("lead_surgeon_name", "Lead Surgeon"),
                    body.get("anesthesiologist_name", "Anesthesiologist"),
                    body.get("surgery_date", datetime.now().strftime("%Y-%m-%d")),
                    body.get("start_time", "09:00 AM"),
                    body.get("end_time", "11:00 AM"),
                    "Scheduled",
                    checklist_json
                ))
                conn.commit()
                self._send_json({"success": True, "message": "Surgery booked and theatre reserved"})

            # Create Nurse Medicine Request
            elif path == "/api/nurse/medicine-request" or path == "/api/clinical/nurse/medicine-request":
                c.execute("""
                INSERT INTO nurse_medicine_requests (hospital_id, patient_id, patient_name, ward_bed, medicine_name, dosage, urgency, status, nurse_name)
                VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending', ?)
                """, (
                    body.get("hospital_id", 1),
                    body.get("patient_id"),
                    body.get("patient_name", "Patient"),
                    body.get("ward_bed", "ICU-101"),
                    body.get("medicine_name", "Medicine"),
                    body.get("dosage", "1 Ampoule"),
                    body.get("urgency", "Standard"),
                    body.get("nurse_name", "Nurse")
                ))
                conn.commit()
                self._send_json({"success": True, "message": "Requisition forwarded to Central Pharmacy"})

            # Create Blood Request
            elif path == "/api/blood-requests" or path == "/api/specialized/blood-request":
                c.execute("""
                INSERT INTO blood_requests (hospital_id, patient_id, patient_name, blood_group, units_required, urgency, status, requested_by)
                VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?)
                """, (
                    body.get("hospital_id", 1),
                    body.get("patient_id"),
                    body.get("patient_name", "Patient"),
                    body.get("blood_group", "O+"),
                    body.get("units_required", 1),
                    body.get("urgency", "Routine"),
                    body.get("requested_by", "Doctor")
                ))
                conn.commit()
                self._send_json({"success": True, "message": "Blood request lodged with Blood Bank"})

            # Create Invoice / Bill
            elif path == "/api/invoices" or path == "/api/billing/invoices":
                items_json = json.dumps(body.get("items", []))
                inv_num = f"INV-{datetime.now().strftime('%Y%m%d')}-{secrets.token_hex(2).upper()}"
                c.execute("""
                INSERT INTO invoices (hospital_id, invoice_number, patient_id, patient_name, items, subtotal, discount, tax, total_amount, paid_amount, balance_due, payment_status, payment_method)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    body.get("hospital_id", 1),
                    inv_num,
                    body.get("patient_id"),
                    body.get("patient_name", "Patient"),
                    items_json,
                    body.get("subtotal", 0.0),
                    body.get("discount", 0.0),
                    body.get("tax", 0.0),
                    body.get("total_amount", 0.0),
                    body.get("paid_amount", 0.0),
                    body.get("balance_due", 0.0),
                    body.get("payment_status", "Unpaid"),
                    body.get("payment_method", "Cash")
                ))
                conn.commit()
                self._send_json({"success": True, "invoice_number": inv_num, "message": "Invoice generated"})

            # Python Clinical Triage
            elif path == "/api/ai/triage" or path == "/api/triage":
                symptoms = body.get("symptoms", [])
                knowledge_base = {
                    "chest pain": {"dept": "Cardiology / Emergency", "urgency": "Critical", "rationale": "High risk of acute coronary syndrome or aortic dissection. Immediate ECG and cardiac enzyme evaluation required."},
                    "shortness of breath": {"dept": "Pulmonology / Emergency", "urgency": "High", "rationale": "Possible respiratory failure, pulmonary embolism, or heart failure exacerbation."},
                    "headache": {"dept": "Neurology", "urgency": "Moderate", "rationale": "Evaluate for migraine, tension headache, or increased intracranial pressure if refractory."},
                    "abdominal pain": {"dept": "Gastroenterology / General Surgery", "urgency": "Moderate", "rationale": "Exclude acute abdomen, appendicitis, or cholecystitis."},
                    "fever": {"dept": "General Medicine / Infectious Disease", "urgency": "Moderate", "rationale": "Rule out acute viral or bacterial infection."}
                }
                recommended_depts = []
                urgency = "Low"
                notes = []

                for s in symptoms:
                    s_low = str(s).lower()
                    matched = False
                    for k, v in knowledge_base.items():
                        if k in s_low:
                            recommended_depts.append(v["dept"])
                            if v["urgency"] == "Critical":
                                urgency = "Critical"
                            elif v["urgency"] == "High" and urgency != "Critical":
                                urgency = "High"
                            notes.append(v["rationale"])
                            matched = True
                    if not matched:
                        recommended_depts.append("General Physician")

                self._send_json({
                    "urgency": urgency,
                    "recommended_departments": list(set(recommended_depts)),
                    "clinical_notes": " ".join(notes) if notes else "Routine clinical consultation recommended.",
                    "triage_color": "#ef4444" if urgency == "Critical" else "#f59e0b" if urgency == "High" else "#10b981"
                })

            else:
                self._send_json({"error": "Endpoint not found", "path": path}, 404)

        except Exception as e:
            self._send_json({"error": str(e)}, 500)
        finally:
            conn.close()

    def do_PATCH(self):
        parsed_url = urlparse(self.path)
        path = parsed_url.path
        body = self._read_body()
        conn = get_db()
        c = conn.cursor()

        try:
            # Update Appointment Status
            if path.startswith("/api/appointments/") and not path.endswith("/approve"):
                appt_id = int(path.split("/")[3])
                status = body.get("status", "Confirmed")
                c.execute("UPDATE appointments SET status = ? WHERE id = ?", (status, appt_id))
                conn.commit()
                self._send_json({"success": True, "message": f"Appointment status updated to {status}"})

            # Update Bed Status
            elif path.startswith("/api/hospital/beds/") and path.endswith("/status"):
                bed_id = int(path.split("/")[4])
                status = body.get("status", "Available")
                c.execute("UPDATE ward_beds SET status = ? WHERE id = ?", (status, bed_id))
                conn.commit()
                self._send_json({"success": True, "message": f"Bed status updated to {status}"})

            # Complete Lab Test
            elif path.startswith("/api/lab-tests/") and path.endswith("/complete"):
                test_id = int(path.split("/")[3])
                results = body.get("results", "Normal limits verified")
                is_abnormal = body.get("is_abnormal", 0)
                c.execute("UPDATE lab_tests SET status = 'Completed', results = ?, is_abnormal = ?, completed_at = CURRENT_TIMESTAMP WHERE id = ?",
                          (results, is_abnormal, test_id))
                conn.commit()
                self._send_json({"success": True, "message": "Lab report finalized"})

            # Approve AI Recommendation
            elif path.startswith("/api/ai/recommendations/") and path.endswith("/approve"):
                rec_id = int(path.split("/")[4])
                c.execute("UPDATE ai_recommendations SET status = 'Approved' WHERE id = ?", (rec_id,))
                conn.commit()
                self._send_json({"success": True, "message": "AI recommendation approved and queued for automated execution"})

            # Dispense Nurse Medicine Request
            elif path.startswith("/api/clinical/pharmacy/nurse-request/") and path.endswith("/done"):
                req_id = int(path.split("/")[5])
                c.execute("UPDATE nurse_medicine_requests SET status = 'Dispensed' WHERE id = ?", (req_id,))
                conn.commit()
                self._send_json({"success": True, "message": "Medication marked as dispensed"})

            else:
                self._send_json({"error": "Endpoint not found", "path": path}, 404)

        except Exception as e:
            self._send_json({"error": str(e)}, 500)
        finally:
            conn.close()

def run_server(port=8000):
    init_database()
    seed_sample_data()
    server_address = ("127.0.0.1", port)
    httpd = HTTPServer(server_address, PythonERPRequestHandler)
    print(f"MediClues+ Python Clinical ERP Engine active on http://127.0.0.1:{port}", flush=True)
    httpd.serve_forever()

if __name__ == "__main__":
    run_server()
