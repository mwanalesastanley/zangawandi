/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Patient {
  id: string; // Patient ID / Username for explicit Patient Portal Authorization
  name: string;
  gender: string;
  age: number;
  dob: string;
  mrn: string;
  phone: string;
  email: string;
  avatarUrl: string;
  lastVisit: string;
  status: "Stable" | "Critical" | "Under Observation";
  vitals: {
    bp: string; // Blood Pressure e.g. "118/76"
    hr: number; // Heart Rate e.g. 72
    temp: number; // Temp e.g. 98.6
    weight?: number; // lbs
  };
  allergies: string[];
}

export interface ICD11Code {
  code: string;
  desc: string;
  category: string;
}

export interface Encounter {
  id: string;
  patientId: string;
  patientName: string;
  date: string; // e.g. "2023-09-14"
  providerName: string;
  encounterType: string; // e.g. "Annual Wellness Visit", "Urgent Care - Respiratory", "Cardiology Consultation"
  symptoms: string;
  vitals: {
    bp: string;
    hr: number;
    temp: number;
  };
  icdCode: string; // ICD11 code e.g. "1A00"
  icdDesc: string; // ICD11 classification description
  clinicalNotes: string;
  recommendations: string[];
  prescriptions: Prescription[];
  status: "Completed" | "Draft" | "Pending Sign-off";
}

export interface Prescription {
  id: string;
  encounterId?: string;
  patientId: string;
  patientName: string;
  medicationName: string;
  dosage: string; // e.g. "10mg" or "500ml"
  route: string; // e.g. "Oral"
  schedule: string; // e.g. "Daily, Morning"
  refillsLeft: number;
  quantity: number; // e.g. 30
  status: "Active" | "Pending Pharmacy" | "Ready for Pickup" | "Expired" | "Completed";
  pharmacyName: string;
  category: string; // e.g. "Hypertension", "Diabetes", "Cholesterol", "Antibiotic"
  lotNumber?: string;
}

export interface MedicineStock {
  id: string;
  name: string;
  category: string;
  stockLevel: number;
  minLevelToAlert: number;
  dosageForm: "Tablet" | "Capsule" | "Liquid" | "Injection" | "Inhaler";
  unitPrice: number;
  expirationDate: string;
  locationBarcode: string;
}

export interface SecureMessage {
  id: string;
  conversationId: string;
  senderId: string; // "doctor" | "patient" or physician name
  senderName: string;
  senderAvatar?: string;
  recipientId: string;
  timestamp: string; // e.g. "10:45 AM"
  messageText: string;
  isRead: boolean;
  attachment?: {
    name: string;
    size: string;
    type: string;
  };
}

export interface ClinicalTask {
  id: string;
  title: string;
  timestamp: string;
  priority: "Low" | "Medium" | "Urgent";
  isDone: boolean;
  type: "Sign-off" | "Renewal" | "Co-sign";
}

export interface CriticalAlert {
  id: string;
  type: "LAB_RESULT" | "EMERGENCY_ADMISSION" | "ALLERGY_REACTION";
  title: string;
  patientName: string;
  mrn: string;
  detail: string;
  timestamp: string;
  isAcknowledged: boolean;
}

export interface OfflineSyncQueueItem {
  id: string;
  action: "CREATE_ENCOUNTER" | "UPDATE_PATIENT" | "REQUEST_REFILL" | "STOCK_OUT";
  entityType: "encounter" | "patient" | "prescription" | "medicine";
  payload: any;
  timestamp: string;
}
