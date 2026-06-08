/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Patient, ICD11Code, Encounter, Prescription, MedicineStock, SecureMessage, ClinicalTask, CriticalAlert } from "./types";

export const ICD11_CODES: ICD11Code[] = [
  { code: "BD40.0", desc: "Essential Arterial Hypertension", category: "Cardiovascular System" },
  { code: "5A11", desc: "Type 2 Diabetes Mellitus", category: "Endocrine & Metabolic" },
  { code: "BC42.3", desc: "Hyperlipidemia / Mixed Hypercholesterolemia", category: "Endocrine & Metabolic" },
  { code: "CA40.0", desc: "Acute Bronchitis due to unidentified agent", category: "Respiratory System" },
  { code: "DA20.0", desc: "Gastroesophageal Reflux Disease without esophagitis", category: "Digestive System" },
  { code: "8A40.2", desc: "Migraine without aura", category: "Neurological" },
  { code: "EC21.1", desc: "Atopic Dermatitis / Skin Irritation", category: "Dermatological" },
  { code: "BC81.Y", desc: "Hypokalemia / Electrolyte derangement", category: "Endocrine & Metabolic" }
];

export const DEFAULT_PATIENTS: Patient[] = [
  {
    id: "sarah",
    name: "Sarah Johnson",
    gender: "Female",
    age: 42,
    dob: "1982-04-12",
    mrn: "88293-AX",
    phone: "(555) 321-7654",
    email: "sarah.j@example.com",
    avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAcnvMV7nhSIta3L0tS8eOpq67NWBLCL7Yg78cREyLSYz46oMRjBq6m46CtQgFIFNns7lec_ZGUoNqeX2ZS-n1aoRZsN0HwGulnYikmeOjedYBda3gYlYijKI-rQCaG4PGAUXRuP46JcoGz9rUJanaf0j-Ie9yxesuNZS6bi8aDmx9VIivrW1ff_vV21NU9FTxTcWGvsn1qMSvVDbhJwsTWF57gLfYUIqhLbcKU0s2wI797n-DiXiwxb6lvw_TV9P40wuguVhqwswQ",
    lastVisit: "12 Days ago",
    status: "Stable",
    vitals: {
      bp: "118/76",
      hr: 72,
      temp: 98.6,
      weight: 142
    },
    allergies: ["Penicillin", "Peanuts (Anaphylaxis)"]
  },
  {
    id: "arthur",
    name: "Arthur Miller",
    gender: "Male",
    age: 56,
    dob: "1970-01-11",
    mrn: "88219",
    phone: "(555) 789-1029",
    email: "a.miller@example.com",
    avatarUrl: "",
    lastVisit: "2 Days ago",
    status: "Under Observation",
    vitals: {
      bp: "135/85",
      hr: 78,
      temp: 98.2,
      weight: 185
    },
    allergies: ["Sulfa Drugs"]
  },
  {
    id: "linda",
    name: "Linda Gray",
    gender: "Female",
    age: 68,
    dob: "1958-05-15",
    mrn: "32890-ER",
    phone: "(555) 880-9912",
    email: "lgray@example.com",
    avatarUrl: "",
    lastVisit: "Today (ER Admission)",
    status: "Critical",
    vitals: {
      bp: "142/95",
      hr: 98,
      temp: 99.1,
      weight: 160
    },
    allergies: ["Aspirin"]
  },
  {
    id: "robert",
    name: "Robert Harrison",
    gender: "Male",
    age: 49,
    dob: "1977-08-22",
    mrn: "66219-BH",
    phone: "(555) 441-2356",
    email: "rharrison@example.com",
    avatarUrl: "",
    lastVisit: "3 Months ago",
    status: "Stable",
    vitals: {
      bp: "122/80",
      hr: 68,
      temp: 98.6
    },
    allergies: []
  },
  {
    id: "michael",
    name: "Michael Chen",
    gender: "Male",
    age: 34,
    dob: "1992-02-15",
    mrn: "19822-ZZ",
    phone: "(555) 554-1928",
    email: "m.chen@example.com",
    avatarUrl: "",
    lastVisit: "Just now",
    status: "Stable",
    vitals: {
      bp: "115/72",
      hr: 82,
      temp: 98.4
    },
    allergies: ["Shellfish"]
  }
];

export const DEFAULT_ENCOUNTERS: Encounter[] = [
  {
    id: "enc-1",
    patientId: "sarah",
    patientName: "Sarah Johnson",
    date: "2023-09-14",
    providerName: "Dr. Mwanalesa",
    encounterType: "Annual Wellness Visit",
    symptoms: "Routine annual checkup, feeling well overall with minor sleep fluctuations. Diet is moderately well-balanced.",
    vitals: {
      bp: "118/76",
      hr: 72,
      temp: 98.6
    },
    icdCode: "BD40.0",
    icdDesc: "Essential Arterial Hypertension",
    clinicalNotes: "Patient presents for routine follow-up. Blood pressure slightly elevated during initial intake but well-controlled over serial checks. Discussion regarding lifestyle modifications, cardiac-healthy Mediterranean diet, and mild sodium restriction. Cardiovascular exam is fully normal, S1, S2 clear with no murmurs.",
    recommendations: [
      "Follow cardiac-healthy Mediterranean diet.",
      "Monitor morning blood pressures bi-weekly.",
      "Follow up in 6 months for metabolic review."
    ],
    prescriptions: [],
    status: "Completed"
  },
  {
    id: "enc-2",
    patientId: "sarah",
    patientName: "Sarah Johnson",
    date: "2023-08-02",
    providerName: "Dr. Elena Rodriguez",
    encounterType: "Urgent Care - Respiratory",
    symptoms: "Wet cough, persistent chest congestion, coryza for 4 days. Denies shortness of breath.",
    vitals: {
      bp: "122/78",
      hr: 75,
      temp: 99.2
    },
    icdCode: "CA40.0",
    icdDesc: "Acute Bronchitis due to unidentified agent",
    clinicalNotes: "Patient with acute onset respiratory symptoms. SpO2 in room air is 98%. Chest exam shows scattered coarse rhonchi bilaterally. Negative for acute pneumonia. COVID-19 rapid antigen test is Negative. Prescribed albuterol inhaler for respiratory comfort and advised supportive hydration.",
    recommendations: [
      "Frequent hydration with warm liquids.",
      "Albuterol inhaler, 2 puffs every 4-6 hours as needed for wheeze.",
      "Return immediately if shortness of breath develops."
    ],
    prescriptions: [],
    status: "Completed"
  },
  {
    id: "enc-3",
    patientId: "sarah",
    patientName: "Sarah Johnson",
    date: "2023-05-22",
    providerName: "Dr. Emily Chen",
    encounterType: "Cardiology Consultation",
    symptoms: "Routine follow-up for chronic history of mild hypertension. No chest pain or dizziness.",
    vitals: {
      bp: "116/74",
      hr: 70,
      temp: 98.4
    },
    icdCode: "BD40.0",
    icdDesc: "Essential Arterial Hypertension",
    clinicalNotes: "Baseline twelve-lead electrocardiogram (ECG) performed in-office. Results reveal regular sinus rhythm at 68 bpm, normal axis, no ST-segment or T-wave anomalies. Tolerating Lisinopril 10mg daily without dry cough or orthostatic complaints. Reinforce medication compliance.",
    recommendations: [
      "Continue Lisinopril 10mg daily, morning administration.",
      "Maintain active cardiovascular workout schedule."
    ],
    prescriptions: [],
    status: "Completed"
  }
];

export const DEFAULT_PRESCRIPTIONS: Prescription[] = [
  {
    id: "rx-1",
    patientId: "sarah",
    patientName: "Sarah Johnson",
    medicationName: "Lisinopril 10mg",
    dosage: "10mg Oral",
    route: "Oral",
    schedule: "Daily, Morning",
    refillsLeft: 2,
    quantity: 30,
    status: "Active",
    pharmacyName: "Stanley's Health Care Pharmacy #42",
    category: "Hypertension",
    lotNumber: "LIS-PRIL-902A"
  },
  {
    id: "rx-2",
    patientId: "sarah",
    patientName: "Sarah Johnson",
    medicationName: "Atorvastatin 20mg",
    dosage: "20mg Oral",
    route: "Oral",
    schedule: "Daily, Evening",
    refillsLeft: 5,
    quantity: 30,
    status: "Active",
    pharmacyName: "Stanley's Health Care Pharmacy #42",
    category: "Cholesterol",
    lotNumber: "ATOR-STAT-5421"
  },
  {
    id: "rx-3",
    patientId: "sarah",
    patientName: "Sarah Johnson",
    medicationName: "Amoxicillin 500mg",
    dosage: "500mg Oral",
    route: "Oral",
    schedule: "Three times daily, 10 days",
    refillsLeft: 0,
    quantity: 30,
    status: "Expired",
    pharmacyName: "Stanley's Health Care Pharmacy #42",
    category: "Antibiotic",
    lotNumber: "AMO-TOX-101B"
  }
];

export const DEFAULT_STOCK: MedicineStock[] = [
  {
    id: "med-1",
    name: "Lisinopril 10mg",
    category: "Cardiovascular System",
    stockLevel: 2450,
    minLevelToAlert: 500,
    dosageForm: "Tablet",
    unitPrice: 0.15,
    expirationDate: "2027-12-15",
    locationBarcode: "A1-S3-B2"
  },
  {
    id: "med-2",
    name: "Atorvastatin 20mg",
    category: "Cardiovascular System",
    stockLevel: 1820,
    minLevelToAlert: 400,
    dosageForm: "Tablet",
    unitPrice: 0.22,
    expirationDate: "2028-06-30",
    locationBarcode: "A2-S1-B4"
  },
  {
    id: "med-3",
    name: "Metformin 500mg",
    category: "Endocrine & Metabolic",
    stockLevel: 4100,
    minLevelToAlert: 800,
    dosageForm: "Tablet",
    unitPrice: 0.08,
    expirationDate: "2027-09-08",
    locationBarcode: "A1-S1-B1"
  },
  {
    id: "med-4",
    name: "Amoxicillin 500mg",
    category: "Anti-infective System",
    stockLevel: 120, // Low stock level to demonstrate alert triggers
    minLevelToAlert: 300,
    dosageForm: "Capsule",
    unitPrice: 0.35,
    expirationDate: "2026-11-22",
    locationBarcode: "B3-S2-B1"
  },
  {
    id: "med-5",
    name: "Albuterol HFA Inhaler",
    category: "Respiratory System",
    stockLevel: 145,
    minLevelToAlert: 45,
    dosageForm: "Inhaler",
    unitPrice: 15.5,
    expirationDate: "2027-04-10",
    locationBarcode: "C1-S4-B2"
  }
];

export const DEFAULT_MESSAGES: SecureMessage[] = [
  {
    id: "msg-1",
    conversationId: "sarah-thorne",
    senderId: "doctor",
    senderName: "Dr. Mwanalesa",
    senderAvatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuCKFSzgLK4rX_pemToX-Cxp_lnAisXiRlFUGOXZZ7IPZedFfswzZXgWV0X0l3BljF-51cdugHo2fzA5skbND7j1ftSu5ngG2swK9Cjrix6uCFsOU9aUwRyl_ejhyUD-RSAAXvkBM1XZISmd_U-i8Yk1RNDCdwwff8VLRcdNZnrDgf9m5xiHFIGGjXGLsT9gl7KfZ-wiDcde1AVsQ07tm3JCtYepg3mCR_0BL0xesJncy7jOad2KNvimT5CDSdjGcCw03LFogmlCydw",
    recipientId: "sarah",
    timestamp: "10:42 AM",
    messageText: "Hello Sarah, I've reviewed your most recent lipid panel. Your LDL levels are showing significant improvement compared to six months ago. Keep up with the current Mediterranean diet plan.",
    isRead: true
  },
  {
    id: "msg-2",
    conversationId: "sarah-thorne",
    senderId: "sarah",
    senderName: "Sarah Johnson",
    recipientId: "doctor",
    timestamp: "10:44 AM",
    messageText: "That's great news, Dr. Mwanalesa! I was worried about the results. Should I continue with the same dosage of the prescribed statin?",
    isRead: true
  },
  {
    id: "msg-3",
    conversationId: "sarah-thorne",
    senderId: "doctor",
    senderName: "Dr. Mwanalesa",
    senderAvatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuCKFSzgLK4rX_pemToX-Cxp_lnAisXiRlFUGOXZZ7IPZedFfswzZXgWV0X0l3BljF-51cdugHo2fzA5skbND7j1ftSu5ngG2swK9Cjrix6uCFsOU9aUwRyl_ejhyUD-RSAAXvkBM1XZISmd_U-i8Yk1RNDCdwwff8VLRcdNZnrDgf9m5xiHFIGGjXGLsT9gl7KfZ-wiDcde1AVsQ07tm3JCtYepg3mCR_0BL0xesJncy7jOad2KNvimT5CDSdjGcCw03LFogmlCydw",
    recipientId: "sarah",
    timestamp: "10:45 AM",
    messageText: "Yes, please maintain the 10mg dosage for another 3 months. I have sent a refill request to your pharmacy. Let's touch base again during our scheduled follow-up in November.",
    isRead: true
  },
  {
    id: "msg-4",
    conversationId: "sarah-thorne",
    senderId: "doctor",
    senderName: "Dr. Mwanalesa",
    senderAvatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuCKFSzgLK4rX_pemToX-Cxp_lnAisXiRlFUGOXZZ7IPZedFfswzZXgWV0X0l3BljF-51cdugHo2fzA5skbND7j1ftSu5ngG2swK9Cjrix6uCFsOU9aUwRyl_ejhyUD-RSAAXvkBM1XZISmd_U-i8Yk1RNDCdwwff8VLRcdNZnrDgf9m5xiHFIGGjXGLsT9gl7KfZ-wiDcde1AVsQ07tm3JCtYepg3mCR_0BL0xesJncy7jOad2KNvimT5CDSdjGcCw03LFogmlCydw",
    recipientId: "sarah",
    timestamp: "10:45 AM",
    messageText: "I've uploaded the parsed copy of the lab results for your secure archive. Download the link below to verify individual components.",
    isRead: true,
    attachment: {
      name: "Lab_Results_Oct2023.pdf",
      size: "2.4 MB",
      type: "PDF Document"
    }
  }
];

export const DEFAULT_TASKS: ClinicalTask[] = [
  {
    id: "task-1",
    title: "Sign off: Pathology Report (H. Wells)",
    timestamp: "Received 2 hours ago",
    priority: "Urgent",
    isDone: false,
    type: "Sign-off"
  },
  {
    id: "task-2",
    title: "Prescription Renewal: Lisinopril (A. Marcus)",
    timestamp: "Pharmacy: CVS Pharmacy #4231",
    priority: "Medium",
    isDone: false,
    type: "Renewal"
  },
  {
    id: "task-3",
    title: "Co-sign Note: PA-C Thompson (R. Lee)",
    timestamp: "Clinical Documentation Queue",
    priority: "Low",
    isDone: false,
    type: "Co-sign"
  }
];

export const DEFAULT_ALERTS: CriticalAlert[] = [
  {
    id: "alert-1",
    type: "LAB_RESULT",
    title: "CRITICAL LAB RESULT",
    patientName: "Arthur Miller",
    mrn: "88219",
    detail: "Potassium: 6.2 mmol/L (Normal: 3.5 - 5.1). Patient at high risk for acute dysrhythmia.",
    timestamp: "10:42 AM",
    isAcknowledged: false
  },
  {
    id: "alert-2",
    type: "EMERGENCY_ADMISSION",
    title: "ER EMERGENCY ADMISSION",
    patientName: "Linda Gray",
    mrn: "32890-ER",
    detail: "Admitted to Mercy General with Chest Pain & Shortness of Breath. Awaiting secondary troponin levels.",
    timestamp: "08:15 AM",
    isAcknowledged: false
  }
];
