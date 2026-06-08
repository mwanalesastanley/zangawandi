/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Home,
  Users,
  Calendar,
  FileText,
  Activity,
  Plus,
  Stethoscope,
  Clock,
  CheckSquare,
  Square,
  AlertTriangle,
  Flame,
  ArrowRight,
  TrendingUp,
  Thermometer,
  ShieldAlert,
  UserCheck,
  Award,
  Filter,
  CheckCircle,
  Database,
  Search,
  BookOpen,
  Send,
  Eye,
  Info
} from "lucide-react";

import { Patient, Encounter, CriticalAlert, ClinicalTask, Prescription, ICD11Code } from "../types";
import { ICD11_CODES } from "../data";

interface ClinicianEHRProps {
  patients: Patient[];
  encounters: Encounter[];
  prescriptions: Prescription[];
  tasks: ClinicalTask[];
  alerts: CriticalAlert[];
  isOffline: boolean;
  onAddEncounter: (encounter: Encounter) => void;
  onModifyPatient: (patientId: string, updatedFields: Partial<Patient>) => void;
  onAcknowledgeAlert: (alertId: string) => void;
  onToggleTask: (taskId: string) => void;
}

export default function ClinicianEHR({
  patients,
  encounters,
  prescriptions,
  tasks,
  alerts,
  isOffline,
  onAddEncounter,
  onModifyPatient,
  onAcknowledgeAlert,
  onToggleTask
}: ClinicianEHRProps) {
  // Navigation tabs: "dashboard" or "patients"
  const [activeTab, setActiveTab] = useState<"dashboard" | "patients">("dashboard");
  
  // Patient sub-selection
  const [selectedPatientId, setSelectedPatientId] = useState<string>("sarah");
  const [activeClinicalSubTab, setActiveClinicalSubTab] = useState<"timeline" | "history" | "labs" | "immunizations">("timeline");

  // New Encounter Form State
  const [showEncounterForm, setShowEncounterForm] = useState(false);
  const [formBp, setFormBp] = useState("118/76");
  const [formHr, setFormHr] = useState(72);
  const [formTemp, setFormTemp] = useState(98.6);
  const [formSymptoms, setFormSymptoms] = useState("");
  const [formIcdCode, setFormIcdCode] = useState("BD40.0");
  const [formNotes, setFormNotes] = useState("");
  const [formRecommendations, setFormRecommendations] = useState("");
  
  // Custom prescription writer inline
  const [writePrescription, setWritePrescription] = useState(false);
  const [rxMedName, setRxMedName] = useState("Lisinopril 10mg");
  const [rxDosage, setRxDosage] = useState("10mg");
  const [rxSchedule, setRxSchedule] = useState("Daily, Morning");
  const [rxCategory, setRxCategory] = useState("Hypertension");

  // Search filter for patient queue
  const [patientSearch, setPatientSearch] = useState("");
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  const currentPatient = patients.find(p => p.id === selectedPatientId) || patients[0];
  const patientEncounters = encounters.filter(e => e.patientId === currentPatient.id);
  const patientPrescriptions = prescriptions.filter(rx => rx.patientId === currentPatient.id);

  const handleCreateEncounter = (e: React.FormEvent) => {
    e.preventDefault();
    const icdDef = ICD11_CODES.find(i => i.code === formIcdCode);
    
    // Create new encounter
    const newEnc: Encounter = {
      id: `enc-${Date.now()}`,
      patientId: currentPatient.id,
      patientName: currentPatient.name,
      date: new Date().toISOString().split("T")[0],
      providerName: "Dr. Mwanalesa",
      encounterType: "Clinical Encounter",
      symptoms: formSymptoms || "Routine Clinic Checkup",
      vitals: {
        bp: formBp,
        hr: Number(formHr),
        temp: Number(formTemp)
      },
      icdCode: formIcdCode,
      icdDesc: icdDef ? icdDef.desc : "Unclassified condition",
      clinicalNotes: formNotes || "Clinical note entered.",
      recommendations: formRecommendations ? formRecommendations.split("\n").filter(r => r.trim() !== "") : ["Continue current tracking."],
      prescriptions: [],
      status: "Completed"
    };

    // Add written prescription if enabled
    if (writePrescription && rxMedName) {
      newEnc.prescriptions.push({
        id: `rx-${Date.now()}`,
        patientId: currentPatient.id,
        patientName: currentPatient.name,
        medicationName: rxMedName,
        dosage: `${rxDosage} Oral`,
        route: "Oral",
        schedule: rxSchedule,
        refillsLeft: 5,
        quantity: 30,
        status: "Active",
        pharmacyName: "Stanley's Health Care Pharmacy #42",
        category: rxCategory
      });
    }

    onAddEncounter(newEnc);
    
    // Update general patient status to Stable
    onModifyPatient(currentPatient.id, {
      vitals: {
        bp: formBp,
        hr: Number(formHr),
        temp: Number(formTemp),
        weight: currentPatient.vitals.weight
      }
    });

    // Reset Form
    setShowEncounterForm(false);
    setFormSymptoms("");
    setFormNotes("");
    setFormRecommendations("");
    setWritePrescription(false);
  };

  const activeAlerts = alerts.filter(a => !a.isAcknowledged);

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-screen bg-[#f7f9fb] text-[#191c1e]">
      
      {feedbackToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 border border-slate-700 text-white rounded-xl shadow-2xl p-4 flex items-center gap-3 animate-bounce">
          <Info className="w-5 h-5 text-blue-400 shrink-0" />
          <div className="text-xs">
            <p className="font-bold">System Communication</p>
            <p className="text-slate-300 mt-0.5">{feedbackToast}</p>
          </div>
          <button
            onClick={() => setFeedbackToast(null)}
            className="text-xs font-bold px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-400 hover:text-white shrink-0 ml-2 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}
      
      {/* Left Sidebar Shell matching the Physician dashboard layout */}
      <aside className="w-full md:w-60 shrink-0 bg-white border-r border-[#c3c6d5] flex flex-col p-4 gap-4">
        <div className="text-center md:text-left py-4 border-b border-[#eceef0]">
          <div className="flex items-center justify-center md:justify-start gap-2.5">
            <div className="w-10 h-10 bg-[#003c90] rounded-xl flex items-center justify-center text-white">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-base leading-tight text-[#003c90]">Stanley's Health Care</h2>
              <p className="text-[11px] text-[#434653] uppercase tracking-wider font-semibold">Internal Medicine</p>
            </div>
          </div>
        </div>

        {/* Global EHR Menu */}
        <nav className="flex flex-col gap-1.5 flex-1 mt-2">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium text-xs transition-colors cursor-pointer text-left ${
              activeTab === "dashboard"
                ? "bg-[#c4eae8] text-[#00201f] font-bold shadow-sm"
                : "text-[#434653] hover:bg-[#eceef0] hover:text-[#191c1e]"
            }`}
          >
            <Home className="w-4 h-4 text-[#003c90]" />
            <span>Home</span>
          </button>

          <button
            onClick={() => {
              setActiveTab("patients");
              setSelectedPatientId("sarah");
            }}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium text-xs transition-colors cursor-pointer text-left ${
              activeTab === "patients"
                ? "bg-[#c4eae8] text-[#00201f] font-bold shadow-sm"
                : "text-[#434653] hover:bg-[#eceef0] hover:text-[#191c1e]"
            }`}
          >
            <Users className="w-4 h-4 text-[#003c90]" />
            <span>Patient Queue</span>
          </button>

          <div className="text-[#737784] font-bold text-[10px] tracking-widest uppercase mt-4 px-2 mb-1">
            Clinical Tools
          </div>

          <div className="flex flex-col gap-1 text-[11px]">
            <span className="px-3 py-1 text-[#434653] flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-[#737784]" /> Unified Calendar
            </span>
            <span className="px-3 py-1 text-[#434653] flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-[#737784]" /> Documentation
            </span>
            <span className="px-3 py-1 text-[#434653] flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-[#737784]" /> System Analytics
            </span>
          </div>
        </nav>

        {/* New Encounter quick entry */}
        <div className="border-t border-[#eceef0] pt-4 flex flex-col gap-3">
          <button
            onClick={() => {
              setActiveTab("patients");
              setSelectedPatientId("sarah");
              setShowEncounterForm(true);
            }}
            className="w-full bg-[#003c90] hover:bg-blue-800 text-white font-bold py-2 px-4 rounded-full text-xs shadow hover:shadow-md transition-all cursor-pointer flex items-center justify-center gap-1"
          >
            <Plus className="w-4 h-4" />
            <span>New Encounter</span>
          </button>

          {/* Quick info */}
          <div className="bg-[#f2f4f6] p-3 rounded-xl border border-[#c3c6d5]">
            <p className="text-[10px] font-bold text-[#434653]">PROVIDER IDENTITY</p>
            <p className="font-semibold text-[11px] text-[#191c1e]">Dr. Mwanalesa, MD</p>
            <p className="text-[9px] text-[#737784]">Attending, Cardiorespiratory</p>
          </div>
        </div>
      </aside>

      {/* Main Canvas Context */}
      <div className="flex-1 flex flex-col overflow-y-auto">
        
        {/* Inner header replicating top panel */}
        <header className="h-16 border-b border-[#c3c6d5] bg-white flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-3">
            <span className="font-bold text-lg text-[#003c90]">Stanley's Health Care EHR</span>
            <div className="hidden sm:flex self-stretch h-8 w-[1rem] items-center border-l border-[#c3c6d5] pl-3 self-center text-xs text-[#434653]">
              Workspace Server: Cloud Container Linked
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-[#737784] font-mono-data bg-[#eceef0] py-1 px-3 border border-[#c3c6d5] rounded">
              SESSION_TOKEN: AC-7742-XP
            </span>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full border border-[#003c90] overflow-hidden">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCLByPy28hHv-VZhqJCelwligIDYlwrVckffklLMp22aaJM5zmkRPiVca9lTsrWBVB3hiNdMr5ctmNwWRa8Tf-buBZV0mgmP_AZjM7Hc3QhiUsNpI5l_m9Y3M2J7WYNRgf6kg4L8q6ZaaBVtuKVpMz9ZW4crx3W4bXxzJrG9lI726BiXOc36RPARPusY9JhXm4EjNK0WiCqTNPIr6usGFRMzjviZH1uZMygCWGcmsUGfJVi5IUYZ85A5jcKt896YItHabIu8wHBWWU"
                  alt="Dr. Mwanalesa"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-xs font-semibold hidden md:inline">Dr. Mwanalesa</span>
            </div>
          </div>
        </header>

        {/* Switch tab contents */}
        {activeTab === "dashboard" ? (
          
          /* VIEW A: CLINICIAN PORTAL INTERACTIVE PHYSICIAN DASHBOARD */
          <div className="p-6 max-w-[1400px] w-full mx-auto space-y-6">
            
            {/* Header info */}
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#191c1e]">Physician Dashboard</h1>
              <p className="text-[#434653] text-[13.5px]">
                Welcome back, Dr. Mwanalesa. You have <strong className="text-[#003c90]">8 appointments</strong> scheduled today.
              </p>
            </div>

            {/* Dashboard Metrics Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#c3c6d5] shadow-xs rounded-xl p-4 flex items-center gap-4">
                <div className="w-12 h-12 bg-[#d9e2ff] text-[#003c90] rounded-full flex items-center justify-center">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] text-[#434653] font-bold uppercase tracking-wider">Patients Seen Today</p>
                  <p className="text-2xl font-bold text-[#003c90]">14</p>
                </div>
              </div>

              <div className="bg-white border border-[#c3c6d5] shadow-xs rounded-xl p-4 flex items-center gap-4">
                <div className="w-12 h-12 bg-teal-100 text-teal-800 rounded-full flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] text-[#434653] font-bold uppercase tracking-wider">Pending Notes</p>
                  <p className="text-2xl font-bold text-teal-800">6</p>
                </div>
              </div>

              <div className="bg-white border border-[#c3c6d5] shadow-xs rounded-xl p-4 flex items-center gap-4 relative">
                {activeAlerts.length > 0 && (
                  <span className="absolute -top-1 right-2 bg-red-600 text-white font-bold px-1.5 py-0.5 rounded text-[9px] animate-pulse">
                    ACT NOW
                  </span>
                )}
                <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 animate-bounce" />
                </div>
                <div>
                  <p className="text-[10px] text-[#434653] font-bold uppercase tracking-wider">Critical Alerts</p>
                  <p className="text-2xl font-bold text-red-600">{activeAlerts.length}</p>
                </div>
              </div>

              <div className="bg-white border border-[#c3c6d5] shadow-xs rounded-xl p-4 flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] text-[#434653] font-bold uppercase tracking-wider">Tasks Done</p>
                  <p className="text-2xl font-bold text-emerald-800">85%</p>
                </div>
              </div>
            </div>

            {/* Layout Columns */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Column 1: Today's Schedule + Tasks */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Appointment Schedule List */}
                <div className="bg-white border border-[#c3c6d5] rounded-xl shadow-xs overflow-hidden">
                  <div className="bg-[#eceef0] border-b border-[#c3c6d5] py-2 px-4 flex justify-between items-center">
                    <span className="text-[11px] font-bold text-[#434653] tracking-widest uppercase flex items-center gap-1">
                      <Clock className="w-4 h-4 text-[#003c90]" /> TODAY'S SCHEDULE
                    </span>
                    <span className="text-[11px] text-[#003c90] hover:underline font-semibold cursor-pointer">
                      View Full Calendar
                    </span>
                  </div>
                  
                  <div className="divide-y divide-[#eceef0]">
                    
                    {/* Item 1 */}
                    <div className="p-4 hover:bg-slate-50 transition-colors flex items-center group gap-4">
                      <div className="w-20 font-mono-data text-[#434653] text-[12px] shrink-0 font-medium">09:00 AM</div>
                      <div className="flex-1">
                        <h4 className="font-bold text-sm text-[#191c1e]">Robert Harrison</h4>
                        <p className="text-xs text-[#434653]">Annual Physical Examination</p>
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                        <button
                          onClick={() => {
                            setActiveTab("patients");
                            setSelectedPatientId("robert");
                          }}
                          className="bg-[#003c90] text-white py-1 px-2.5 rounded text-[11px] font-bold cursor-pointer"
                        >
                          View Queue
                        </button>
                      </div>
                    </div>

                    {/* Item 2 - Sarah Johnson (Active) */}
                    <div className="p-4 hover:bg-[#d9e2ff]/20 bg-[#d9e2ff]/10 border-l-4 border-[#003c90] transition-colors flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-20 font-mono-data text-[#003c90] text-[12px] shrink-0 font-bold">10:15 AM</div>
                        <div>
                          <h4 className="font-bold text-sm text-[#003c90]">Sarah Johnson</h4>
                          <p className="text-xs text-[#434653]">Post-Op Follow-up (Cardiac)</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-[#d9e2ff] text-[#003c90] rounded text-[10px] font-bold animate-pulse">
                          Active
                        </span>
                        <button
                          onClick={() => {
                            setActiveTab("patients");
                            setSelectedPatientId("sarah");
                          }}
                          className="bg-[#003c90] hover:bg-blue-800 text-white font-bold py-1 px-3 rounded text-[11px] transition-colors cursor-pointer"
                        >
                          Resume Chart
                        </button>
                      </div>
                    </div>

                    {/* Item 3 */}
                    <div className="p-4 hover:bg-slate-50 transition-colors flex items-center group gap-4">
                      <div className="w-20 font-mono-data text-[#434653] text-[12px] shrink-0 font-medium">11:30 AM</div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-sm text-[#191c1e]">Michael Chen</h4>
                        <p className="text-xs text-[#434653]">Acute Complaint: Abdominal Pain</p>
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                        <button
                          onClick={() => {
                            setActiveTab("patients");
                            setSelectedPatientId("michael");
                          }}
                          className="border border-[#c3c6d5] text-[#003c90] font-bold py-1 px-2.5 rounded text-[11px]"
                        >
                          Open EHR
                        </button>
                      </div>
                    </div>

                    {/* Item 4 */}
                    <div className="p-4 hover:bg-slate-50 transition-colors flex items-center opacity-60 gap-4">
                      <div className="w-20 font-mono-data text-[#434653] text-[12px] shrink-0 font-medium">01:00 PM</div>
                      <div className="flex-1">
                        <h4 className="font-medium text-sm text-[#191c1e]">Emily Davis</h4>
                        <p className="text-xs text-[#434653]">Medication Consultation Review</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pending Tasks Section */}
                <div className="bg-white border border-[#c3c6d5] rounded-xl shadow-xs">
                  <div className="bg-[#eceef0] border-b border-[#c3c6d5] py-2 px-4">
                    <span className="text-[11px] font-bold text-[#434653] tracking-widest uppercase flex items-center gap-1">
                      <CheckCircle className="w-4 h-4 text-[#003c90]" /> PENDING CLINICAL TASKS (TAP TO TOGGLE STATUS)
                    </span>
                  </div>

                  <div className="p-3 space-y-2">
                    {tasks.map(task => (
                      <div
                        key={task.id}
                        onClick={() => onToggleTask(task.id)}
                        className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                          task.isDone
                            ? "bg-[#f2f4f6] text-[#737784] border-[#c3c6d5] line-through opacity-60"
                            : "bg-white border-[#eceef0] hover:bg-[#eceef0]/30 hover:border-[#c3c6d5]"
                        }`}
                      >
                        <div className="mt-0.5 text-[#003c90] focus:outline-none">
                          {task.isDone ? (
                            <CheckCircle className="w-4 h-4 text-[#003c90]" />
                          ) : (
                            <Square className="w-4 h-4 text-[#737784]" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-xs text-[#191c1e]">{task.title}</p>
                          <p className="text-[10px] text-[#434653]">{task.timestamp}</p>
                        </div>
                        <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${
                          task.priority === "Urgent" ? "bg-red-100 text-red-700" : "bg-blue-100 text-[#003c90]"
                        }`}>
                          {task.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Column 2: Critical Alerts & Facility Details */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* Critical Alerts Banner Box */}
                <div className={`border rounded-xl shadow-xs overflow-hidden ${
                  activeAlerts.length > 0 ? "bg-[#ffdad6]/40 border-red-300" : "bg-[#f2f4f6]/50 border-[#c3c6d5]"
                }`}>
                  <div className="bg-red-600 px-4 py-2 flex justify-between items-center text-white">
                    <span className="text-xs font-bold tracking-wider flex items-center gap-1.5 uppercase">
                      <ShieldAlert className="w-4 h-4 animate-pulse" /> Critical Alerts Panel
                    </span>
                    <span className="bg-white text-red-700 font-bold text-[9px] px-2 py-0.5 rounded">
                      {activeAlerts.length} ACTIVE
                    </span>
                  </div>

                  <div className="p-4 space-y-3">
                    {activeAlerts.length === 0 ? (
                      <p className="text-sm text-slate-500 text-center py-4 italic">
                        No critical active patient warnings.
                      </p>
                    ) : (
                      activeAlerts.map(alertItem => (
                        <div key={alertItem.id} className="bg-white border border-red-100 rounded-xl p-4 space-y-2 relative shadow-xs">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-[10px] font-bold text-red-600 block tracking-wider uppercase">
                                {alertItem.title}
                              </span>
                              <p className="font-bold text-xs text-[#191c1e] mt-1">{alertItem.detail}</p>
                              <p className="text-[10px] text-[#737784] mt-0.5">
                                Patient: <strong>{alertItem.patientName}</strong> (MRN: {alertItem.mrn})
                              </p>
                            </div>
                            <span className="text-[9px] font-mono-data text-[#737784]">
                              {alertItem.timestamp}
                            </span>
                          </div>

                          <div className="flex gap-2 pt-2 border-t border-slate-100">
                            <button
                              onClick={() => {
                                alertItem.patientName.includes("Arthur")
                                  ? setFeedbackToast("Direct-dialer proxy triggered: Dr. Mwanalesa / Arthur Miller (555-789-1029) is being dialed from your secure clinic router...")
                                  : setFeedbackToast("Alert logs dispatch: Connecting attachee server to ER Mercy General department proxy...");
                              }}
                              className="bg-red-600 text-white font-bold py-1 px-3 rounded text-[10px] cursor-pointer"
                            >
                              Contact Patient/ER
                            </button>
                            <button
                              onClick={() => onAcknowledgeAlert(alertItem.id)}
                              className="border border-[#c3c6d5] text-[#434653] font-semibold py-1 px-3 rounded text-[10px] hover:bg-slate-50 cursor-pointer"
                            >
                              Acknowledge
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Facility stats & details */}
                <div className="bg-white border border-[#c3c6d5] shadow-xs rounded-xl p-4 space-y-4">
                  <span className="text-[11px] font-bold text-[#434653] tracking-widest uppercase border-b border-[#eceef0] pb-1 block">
                    FACILITY STATUS SUMMARY
                  </span>
                  <div>
                    <div className="flex justify-between text-xs text-[#434653] mb-1.5">
                      <span>Stanley's Active Capacity</span>
                      <span className="font-bold text-[#191c1e]">82% (High Volume)</span>
                    </div>
                    <div className="w-full bg-[#eceef0] h-2 rounded-full overflow-hidden">
                      <div className="bg-red-500 h-full w-[82%]"></div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center text-xs">
                    <div className="bg-[#f2f4f6] p-3 rounded-xl border border-[#c3c6d5]">
                      <p className="text-[#434653] text-[9px] uppercase font-bold">AVG wait time</p>
                      <p className="text-lg font-extrabold text-[#003c90]">12 min</p>
                    </div>
                    <div className="bg-[#f2f4f6] p-3 rounded-xl border border-[#c3c6d5]">
                      <p className="text-[#434653] text-[9px] uppercase font-bold">On-duty staff</p>
                      <p className="text-lg font-extrabold text-teal-800">4 Physicians</p>
                    </div>
                  </div>

                  {/* Hotlink Image from clinic corridor description */}
                  <div className="rounded-xl overflow-hidden border border-[#c3c6d5] relative">
                    <img
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuBUYPr7dhq34ZHXmnLyJ95-066iXr7CcKf5nH-KiReVsePK_z9zAcNNDENqnJNrfJBfz5db9apwQ8fi-xUUEhSt1YiipLcqP3YWaVteloRLGoqSAna6Jtn9a1fZq1-fL0WmSi9BL9V06Idq3bwDxWJePeMuMMB_5m4HSR5MzIkA5V0YNoHGV6tIu4DcSUXb-ui5CXY-yWgyxYWhR0WMxepoXxvkHHIlJGmTeVOBIlbmbH0GrmggizPumOaiXXdC_t69lvkcZX3skbo"
                      alt="Modern clinical workspace view"
                      className="w-full h-28 object-cover filter brightness-95"
                    />
                    <div className="absolute inset-0 bg-[#003c90]/10 mix-blend-multiply pointer-events-none"></div>
                  </div>
                </div>

              </div>

            </div>

          </div>
        ) : (
          
          /* VIEW B: ACTIVE CLINICAL RECORDS FOR SARAH JOHNSON / PATIENTS LIST */
          <div className="flex flex-col xl:flex-row flex-1 overflow-hidden">
            
            {/* Left Hand: Patient Selector List */}
            <aside className="w-full xl:w-72 shrink-0 border-r border-[#c3c6d5] bg-white flex flex-col overflow-y-auto">
              <div className="p-4 border-b border-[#eceef0] space-y-3">
                <h3 className="font-bold text-sm text-[#003c90]">EHR Patient Queue</h3>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#737784]" />
                  <input
                    type="text"
                    placeholder="Search query MRN..."
                    value={patientSearch}
                    onChange={(e) => setPatientSearch(e.target.value)}
                    className="w-full bg-[#f2f4f6] text-xs pl-8 pr-3 py-1.5 border border-[#c3c6d5] rounded-xl focus:ring-1 focus:ring-[#003c90] outline-none"
                  />
                </div>
              </div>

              <div className="divide-y divide-[#eceef0]">
                {patients
                  .filter(p => p.name.toLowerCase().includes(patientSearch.toLowerCase()) || p.mrn.includes(patientSearch))
                  .map(p => (
                    <div
                      key={p.id}
                      onClick={() => {
                        setSelectedPatientId(p.id);
                        setShowEncounterForm(false);
                      }}
                      className={`p-3 cursor-pointer transition-colors text-left flex items-center justify-between ${
                        p.id === selectedPatientId ? "bg-[#d9e2ff]/50 border-l-4 border-[#003c90]" : "hover:bg-slate-50"
                      }`}
                    >
                      <div>
                        <div className="font-bold text-xs text-[#191c1e]">{p.name}</div>
                        <div className="text-[10px] text-[#434653]">MRN: {p.mrn} • Age {p.age}</div>
                      </div>
                      <span className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded ${
                        p.status === "Stable" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"
                      }`}>
                        {p.status}
                      </span>
                    </div>
                  ))}
              </div>
            </aside>

            {/* Right Hand: Patient Chart Detail */}
            <section className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Patient Banner */}
              <div className="bg-white border border-[#c3c6d5] p-5 rounded-xl shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-[#d0e0ff] border border-[#003c90] overflow-hidden flex items-center justify-center font-bold text-lg text-[#003c90]">
                    {currentPatient.avatarUrl ? (
                      <img src={currentPatient.avatarUrl} alt={currentPatient.name} className="w-full h-full object-cover" />
                    ) : (
                      currentPatient.name.split(" ").map(n => n[0]).join("")
                    )}
                  </div>
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <h2 className="text-xl font-bold text-[#191c1e]">{currentPatient.name}</h2>
                      <span className="text-[10px] bg-[#f2f4f6] text-[#434653] border border-[#c3c6d5] px-2 py-0.5 rounded font-semibold uppercase tracking-wider">
                        {currentPatient.gender}, {currentPatient.age} Yrs
                      </span>
                    </div>
                    <p className="text-xs text-[#737784] mt-1 font-mono-data">
                      DOB: {currentPatient.dob} &nbsp;|&nbsp; MRN: #{currentPatient.mrn} &nbsp;|&nbsp; Last Visit: {currentPatient.lastVisit}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setShowEncounterForm(!showEncounterForm)}
                    className="bg-[#003c90] hover:bg-blue-800 text-white font-bold py-2 px-4 rounded-xl text-xs shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Start New Encounter</span>
                  </button>
                  <button
                    onClick={() => alert(`Enabling advanced editing access logs for Patient MRN: ${currentPatient.mrn}`)}
                    className="border border-[#c3c6d5] hover:bg-[#eceef0] text-[#191c1e] font-semibold py-2 px-3 rounded-xl text-xs transition-colors"
                  >
                    Edit Record
                  </button>
                </div>
              </div>

              {/* Error Check Allergy Banner */}
              {currentPatient.allergies && currentPatient.allergies.length > 0 && (
                <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5 animate-pulse" />
                  <div>
                    <span className="font-bold text-xs text-red-700 uppercase tracking-wide block">CRITICAL ALLERGIES DISCLOSED</span>
                    <span className="font-extrabold text-[#191c1e] text-sm mt-0.5 block">
                      {currentPatient.allergies.join(", ")}
                    </span>
                  </div>
                </div>
              )}

              {/* Form Encounter Entry Section */}
              {showEncounterForm && (
                <div className="bg-white border-2 border-dashed border-[#003c90] p-5 rounded-xl space-y-4 shadow-sm">
                  <div className="flex justify-between items-center border-b border-[#eceef0] pb-2">
                    <h3 className="font-bold text-sm text-[#003c90] flex items-center gap-1.5">
                      <Stethoscope className="w-5 h-5 text-[#003c90]" /> Enter New Standardized Encounter Note (Physician Charting)
                    </h3>
                    <button
                      onClick={() => setShowEncounterForm(false)}
                      className="text-xs text-[#737784] hover:text-[#191c1e] underline cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>

                  <form onSubmit={handleCreateEncounter} className="space-y-4 text-xs">
                    
                    {/* Vitals logs row */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-[#434653] mb-1">Blood Pressure Vitals (e.g. 120/80)</label>
                        <input
                          type="text"
                          value={formBp}
                          onChange={(e) => setFormBp(e.target.value)}
                          className="w-full bg-[#f2f4f6] border border-[#c3c6d5] rounded px-3 py-1.5 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-[#434653] mb-1">Heart Rate (bpm)</label>
                        <input
                          type="number"
                          value={formHr}
                          onChange={(e) => setFormHr(Number(e.target.value))}
                          className="w-full bg-[#f2f4f6] border border-[#c3c6d5] rounded px-3 py-1.5 focus:outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-[#434653] mb-1">Temperature (°F)</label>
                        <input
                          type="number"
                          step="0.1"
                          value={formTemp}
                          onChange={(e) => setFormTemp(Number(e.target.value))}
                          className="w-full bg-[#f2f4f6] border border-[#c3c6d5] rounded px-3 py-1.5 focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    {/* ICD-11 coding selector */}
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-[#434653] mb-1">
                        Standardized Diagnostic classification ICD-11 coding system lookup
                      </label>
                      <select
                        value={formIcdCode}
                        onChange={(e) => setFormIcdCode(e.target.value)}
                        className="w-full bg-[#f2f4f6] border border-[#c3c6d5] rounded px-3 py-2 outline-none font-medium text-xs cursor-pointer"
                      >
                        {ICD11_CODES.map(i => (
                          <option key={i.code} value={i.code}>
                            [{i.code}] - {i.desc} ({i.category})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Symptoms + Clinical notes */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-[#434653] mb-1">Presented Symptoms</label>
                        <textarea
                          placeholder="Chief complaints, subjective report..."
                          value={formSymptoms}
                          onChange={(e) => setFormSymptoms(e.target.value)}
                          className="w-full h-24 bg-[#f2f4f6] border border-[#c3c6d5] rounded p-2 focus:outline-none text-xs"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase font-bold text-[#434653] mb-1">Objective Clinical Notes & Findings</label>
                        <textarea
                          placeholder="Chest clear, regular rate/rhythm, neurological response stable..."
                          value={formNotes}
                          onChange={(e) => setFormNotes(e.target.value)}
                          className="w-full h-24 bg-[#f2f4f6] border border-[#c3c6d5] rounded p-2 focus:outline-none text-xs"
                        />
                      </div>
                    </div>

                    {/* Recommendations and custom prescriptions writer */}
                    <div className="space-y-2">
                      <label className="block text-[10px] uppercase font-bold text-[#434653]">Clinical Recommendations (One per line)</label>
                      <textarea
                        value={formRecommendations}
                        onChange={(e) => setFormRecommendations(e.target.value)}
                        placeholder="Schedule baseline cardiology assessment&#10;Incorporate sodium restriction metrics"
                        className="w-full h-16 bg-[#f2f4f6] border border-[#c3c6d5] rounded p-2 focus:outline-none text-xs"
                      />
                    </div>

                    {/* Drug Refills/Writing Module */}
                    <div className="bg-[#f2f4f6] p-3 rounded-xl border border-[#c3c6d5]">
                      <label className="flex items-center gap-2 font-bold text-xs text-[#003c90] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={writePrescription}
                          onChange={(e) => setWritePrescription(e.target.checked)}
                          className="rounded text-[#003c90] focus:ring-0"
                        />
                        <span>Write E-Prescription & Dispatch to Pharmacy #42</span>
                      </label>

                      {writePrescription && (
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-3 mt-2 border-t border-[#c3c6d5]">
                          <div>
                            <label className="block text-[9px] uppercase font-bold text-[#434653]">Medicine Name</label>
                            <input
                              type="text"
                              value={rxMedName}
                              onChange={(e) => setRxMedName(e.target.value)}
                              className="w-full bg-white border border-[#c3c6d5] rounded p-1 text-[11px]"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] uppercase font-bold text-[#434653]">Dosage</label>
                            <input
                              type="text"
                              value={rxDosage}
                              onChange={(e) => setRxDosage(e.target.value)}
                              className="w-full bg-white border border-[#c3c6d5] rounded p-1 text-[11px]"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] uppercase font-bold text-[#434653]">Schedule</label>
                            <input
                              type="text"
                              value={rxSchedule}
                              onChange={(e) => setRxSchedule(e.target.value)}
                              className="w-full bg-white border border-[#c3c6d5] rounded p-1 text-[11px]"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] uppercase font-bold text-[#434653]">Drug Class Category</label>
                            <select
                              value={rxCategory}
                              onChange={(e) => setRxCategory(e.target.value)}
                              className="w-full bg-white border border-[#c3c6d5] rounded p-1 text-[11px]"
                            >
                              <option value="Hypertension">Hypertension Class</option>
                              <option value="Diabetes">Diabetes Therapy</option>
                              <option value="Cholesterol">Lipid Modifier</option>
                              <option value="Antibiotic">Antibiotic Agent</option>
                            </select>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowEncounterForm(false)}
                        className="bg-white border border-[#c3c6d5] px-4 py-2 rounded-xl text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel Note
                      </button>
                      <button
                        type="submit"
                        className="bg-[#003c90] text-white px-5 py-2 rounded-xl text-xs font-bold shadow-md hover:bg-blue-800 transition-all cursor-pointer"
                      >
                        {isOffline ? "Save Offline to Draft Queue" : "Sign & Lock Clinical Chart"}
                      </button>
                    </div>

                  </form>
                </div>
              )}

              {/* Main Clinical Details Columns */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Column A: Patient Bio metric tracking */}
                <div className="lg:col-span-4 space-y-4">
                  
                  {/* Current Vitals Readings */}
                  <div className="bg-white border border-[#c3c6d5] p-4 rounded-xl space-y-3 shadow-xs">
                    <span className="text-[10px] font-bold text-[#434653] tracking-widest uppercase block border-b border-[#eceef0] pb-1">
                      ACTIVE CLINICAL VITALS
                    </span>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-blue-50 border border-blue-100 p-2 rounded-xl text-xs">
                        <p className="text-[9px] text-[#434653] font-semibold">BP (mmHg)</p>
                        <p className="font-mono-data text-sm font-bold text-[#003c90] mt-1">{currentPatient.vitals.bp}</p>
                      </div>
                      <div className="bg-teal-50 border border-teal-100 p-2 rounded-xl text-xs">
                        <p className="text-[9px] text-[#434653] font-semibold">HR (bpm)</p>
                        <p className="font-mono-data text-sm font-bold text-teal-800 mt-1">{currentPatient.vitals.hr}</p>
                      </div>
                      <div className="bg-slate-50 border border-slate-100 p-2 rounded-xl text-xs">
                        <p className="text-[9px] text-[#434653] font-semibold">TEMP (°F)</p>
                        <p className="font-mono-data text-sm font-bold text-slate-800 mt-1">{currentPatient.vitals.temp}°F</p>
                      </div>
                    </div>
                  </div>

                  {/* Active Medications List */}
                  <div className="bg-white border border-[#c3c6d5] p-4 rounded-xl space-y-3">
                    <div className="flex justify-between items-center border-b border-[#eceef0] pb-1">
                      <span className="text-[10px] font-bold text-[#434653] tracking-widest uppercase block">
                        ACTIVE MEDICATIONS ({patientPrescriptions.length})
                      </span>
                      <span className="text-[10px] text-[#003c90] font-semibold">E-Dispatched</span>
                    </div>

                    <div className="divide-y divide-[#eceef0] text-xs">
                      {patientPrescriptions.map(rx => (
                        <div key={rx.id} className="py-2.5 flex items-center justify-between">
                          <div>
                            <span className="font-bold text-[#191c1e]">{rx.medicationName}</span>
                            <span className="text-[10px] text-[#737784] block">{rx.dosage} • {rx.schedule}</span>
                          </div>
                          <span className={`text-[9px] font-bold py-0.5 px-2 rounded-full ${
                            rx.status === "Expired" ? "bg-red-100 text-red-700" : "bg-[#c4eae8] text-[#00201f]"
                          }`}>
                            {rx.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Labs stats dashboard */}
                  <div className="bg-white border border-[#c3c6d5] p-4 rounded-xl space-y-3 shadow-xs">
                    <span className="text-[10px] font-bold text-[#434653] tracking-widest uppercase block border-b border-[#eceef0] pb-1">
                      LABORATORY CHECKS SUMMARY
                    </span>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between items-center py-1 border-b border-[#eceef0]">
                        <span className="text-[#434653]">A1C Glycated Hemoglobin</span>
                        <div className="text-right">
                          <span className="font-mono-data font-bold bg-[#c4eae8] text-[#00201f] px-1.5 py-0.5 rounded text-[10px]">
                            5.8% (Stable)
                          </span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center py-1 border-b border-[#eceef0]">
                        <span className="text-[#434653]">LDL Cholesterol</span>
                        <div className="text-right">
                          <span className="font-mono-data font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded text-[10px]">
                            134 mg/dL
                          </span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center py-1">
                        <span className="text-[#434653]">Serum Creatinine</span>
                        <div className="text-right">
                          <span className="font-mono-data font-semibold text-slate-800">
                            0.92 mg/dL
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Column B: Timeline encounters, tabs medical history */}
                <div className="lg:col-span-8 bg-white border border-[#c3c6d5] rounded-xl overflow-hidden shadow-xs">
                  
                  {/* Tab Navigation links */}
                  <div className="flex border-b border-[#c3c6d5] bg-[#eceef0] overflow-x-auto text-xs font-semibold text-[#434653] shrink-0 scrollbar-hide">
                    <button
                      onClick={() => setActiveClinicalSubTab("timeline")}
                      className={`px-4 py-3 border-r border-[#c3c6d5] hover:bg-slate-100 cursor-pointer ${
                        activeClinicalSubTab === "timeline" ? "bg-white text-[#003c90] border-b-2 border-b-[#003c90]" : ""
                      }`}
                    >
                      Clinical Timeline ({patientEncounters.length})
                    </button>
                    <button
                      onClick={() => setActiveClinicalSubTab("history")}
                      className={`px-4 py-3 border-r border-[#c3c6d5] hover:bg-slate-100 cursor-pointer ${
                        activeClinicalSubTab === "history" ? "bg-white text-[#003c90] border-b-2 border-b-[#003c90]" : ""
                      }`}
                    >
                      Medical History Summary
                    </button>
                    <button
                      onClick={() => setActiveClinicalSubTab("labs")}
                      className={`px-4 py-3 border-r border-[#c3c6d5] hover:bg-slate-100 cursor-pointer ${
                        activeClinicalSubTab === "labs" ? "bg-white text-[#003c90] border-b-2 border-b-[#003c90]" : ""
                      }`}
                    >
                      Lab Results Flowchart
                    </button>
                    <button
                      onClick={() => setActiveClinicalSubTab("immunizations")}
                      className={`px-4 py-3 hover:bg-slate-100 cursor-pointer ${
                        activeClinicalSubTab === "immunizations" ? "bg-white text-[#003c90] border-b-2 border-b-[#003c90]" : ""
                      }`}
                    >
                      Immunizations List
                    </button>
                  </div>

                  {/* Sub tab contents rendering */}
                  <div className="p-5">
                    
                    {activeClinicalSubTab === "timeline" && (
                      <div className="space-y-6 relative border-l border-slate-200 ml-4 pl-6">
                        
                        {patientEncounters.map((enc) => (
                          <div key={enc.id} className="relative group text-xs text-left">
                            {/* Circle pointer */}
                            <span className="absolute -left-[30px] rounded-full w-4 h-4 bg-[#003c90] border-4 border-white shadow-sm ring-2 ring-blue-100"></span>

                            <div className="space-y-1.5">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[#434653]">
                                <span className="font-bold text-[10px] text-[#003c90] font-mono-data">
                                  {enc.date} &nbsp;·&nbsp; {enc.providerName}
                                </span>
                                <span className="text-[10px] font-bold px-2 py-0.5 bg-[#eceef0] rounded">
                                  Type: {enc.encounterType}
                                </span>
                              </div>

                              <h4 className="font-extrabold text-sm text-[#191c1e]">{enc.encounterType}</h4>
                              <p className="text-[#434653] font-medium leading-relaxed bg-[#f2f4f6] p-3 rounded-xl border border-[#eceef0]">
                                {enc.clinicalNotes}
                              </p>

                              {/* Symptoms info tags */}
                              <div className="flex flex-wrap gap-2 text-[10px] pt-1">
                                <span className="bg-blue-50 border border-blue-200 text-[#003c90] px-2 py-0.5 rounded">
                                  ICD Code: {enc.icdCode} ({enc.icdDesc})
                                </span>
                                <span className="bg-teal-50 border border-teal-200 text-teal-800 px-2 py-0.5 rounded">
                                  Vitals recorded: {enc.vitals.bp} BP · {enc.vitals.hr} bpm
                                </span>
                              </div>

                              {enc.recommendations && enc.recommendations.length > 0 && (
                                <div className="p-2 border-l-2 border-teal-600 bg-teal-50/20 text-[11px] mt-1 text-[#191c1e]">
                                  <strong>Directions:</strong> {enc.recommendations.join(" ; ")}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}

                        <div className="text-center pt-4">
                          <button
                            onClick={() => alert("Loading securely historical archive items...")}
                            className="text-xs font-semibold text-[#003c90] border border-[#c3c6d5] hover:bg-[#eceef0] px-4 py-2 rounded-xl transition duration-150 cursor-pointer"
                          >
                            Load Older Records
                          </button>
                        </div>

                      </div>
                    )}

                    {activeClinicalSubTab === "history" && (
                      <div className="space-y-4 text-xs text-left">
                        <div className="bg-[#f2f4f6] border border-[#c3c6d5] p-3 rounded-xl">
                          <p className="font-bold text-[11px] text-[#003c90]">CHRONIC MEDICAL DIAGNOSES</p>
                          <ul className="list-disc pl-4 space-y-1 mt-1 text-slate-800">
                            <li>Essential Arterial Hypertension (Primary diagnose, code BD40.0)</li>
                            <li>Mild hypercholesterolemia under statin therapy</li>
                            <li>Seasonal allergic rhinitis logs</li>
                          </ul>
                        </div>
                        <div className="bg-white border border-[#c3c6d5] p-3 rounded-xl">
                          <p className="font-bold text-[11px] text-[#191c1e]">PAST CONTROLLING SURGERIES</p>
                          <p className="text-slate-600 font-medium">None reported. Appendices and tonsillar surgeries clear.</p>
                        </div>
                      </div>
                    )}

                    {activeClinicalSubTab === "labs" && (
                      <div className="space-y-4 text-xs text-left">
                        <h4 className="font-bold text-[#003c90] text-sm">Longitudinal Blood Metabolic Panels</h4>
                        <table className="w-full text-left font-body-sm text-xs border border-[#c3c6d5] rounded-xl overflow-hidden shadow-xs">
                          <thead>
                            <tr className="bg-[#eceef0] text-[#434653] font-bold">
                              <th className="p-2.5">Date Checked</th>
                              <th className="p-2.5">Total Chol.</th>
                              <th className="p-2.5">LDL Target</th>
                              <th className="p-2.5 font-mono-data">Creatinine</th>
                              <th className="p-2.5">Signer Provider</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#eceef0]">
                            <tr className="hover:bg-slate-50">
                              <td className="p-2.5 font-medium text-[#003c90]">Oct 24, 2023</td>
                              <td className="p-2.5 font-mono-data">182 mg/dL</td>
                              <td className="p-2.5 font-mono-data">110 mg/dL</td>
                              <td className="p-2.5 font-mono-data">0.92</td>
                              <td className="p-2.5 text-slate-700">LabCorp Labs</td>
                            </tr>
                            <tr className="hover:bg-slate-50">
                              <td className="p-2.5 font-medium text-[#003c90]">May 15, 2023</td>
                              <td className="p-2.5 font-mono-data">190 mg/dL</td>
                              <td className="p-2.5 font-mono-data">124 mg/dL</td>
                              <td className="p-2.5 font-mono-data">0.90</td>
                              <td className="p-2.5 text-slate-700">Central Clinic</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    )}

                    {activeClinicalSubTab === "immunizations" && (
                      <div className="space-y-4 text-xs text-left">
                        <h4 className="font-bold text-[#191c1e] text-sm">Immunization Records Logs</h4>
                        <div className="divide-y divide-[#eceef0] border border-[#c3c6d5] rounded-xl p-3 bg-[#f2f4f6]/40">
                          <div className="py-2.5 flex justify-between items-center bg-white border border-[#c3c6d5] p-3 rounded-xl mb-2 shadow-xs">
                            <div>
                              <p className="font-bold text-[#003c90] text-sm">COVID-19 Bivalent Booster</p>
                              <p className="text-[10px] text-[#434653]">Provider: CVS Pharmacy #0442 · Lot MOD-882190-X</p>
                            </div>
                            <span className="font-mono-data font-bold bg-[#c4eae8] text-[#00201f] px-2 py-0.5 rounded text-[10px]">
                              SEP 22, 2023
                            </span>
                          </div>
                          
                          <div className="py-2.5 flex justify-between items-center bg-white border border-[#c3c6d5] p-3 rounded-xl shadow-xs">
                            <div>
                              <p className="font-bold text-[#191c1e] text-sm">Influenza Quadrivalent Vaccine</p>
                              <p className="text-[10px] text-[#434653]">Provider: Nurse Practitioner Hall · Right Deltoid</p>
                            </div>
                            <span className="font-mono-data font-semibold text-slate-700">
                              AUG 02, 2023
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>

                </div>

              </div>

            </section>

          </div>
        )}

      </div>

    </div>
  );
}
