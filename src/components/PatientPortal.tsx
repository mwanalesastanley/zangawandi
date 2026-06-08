/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  HeartPulse,
  TrendingUp,
  MessageSquare,
  FileText,
  Calendar,
  Lock,
  Download,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Search,
  BookOpen,
  HelpCircle,
  Stethoscope,
  Send,
  UploadCloud,
  MapPin,
  Pill,
  Clock,
  CheckCircle2,
  RefreshCw
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Patient, Encounter, Prescription, SecureMessage } from "../types";

interface PatientPortalProps {
  patient: Patient;
  encounters: Encounter[];
  prescriptions: Prescription[];
  messages: SecureMessage[];
  isOffline: boolean;
  onSendChatMessage: (messageText: string) => void;
  onRequestRefill: (prescriptionId: string) => void;
}

// Simulated data trends for the chart
const HEALTH_TRENDS_DATA = [
  { month: "May", bpSystolic: 124, bpDiastolic: 80, pulse: 70, weight: 144 },
  { month: "Jun", bpSystolic: 122, bpDiastolic: 78, pulse: 71, weight: 143 },
  { month: "Jul", bpSystolic: 120, bpDiastolic: 78, pulse: 74, weight: 142 },
  { month: "Aug", bpSystolic: 118, bpDiastolic: 76, pulse: 72, weight: 142 },
  { month: "Sep", bpSystolic: 118, bpDiastolic: 76, pulse: 72, weight: 142 }
];

export default function PatientPortal({
  patient,
  encounters,
  prescriptions,
  messages,
  isOffline,
  onSendChatMessage,
  onRequestRefill
}: PatientPortalProps) {
  // Tabs: "dashboard", "messages", "records", "pharmacy"
  const [activeTab, setActiveTab] = useState<"dashboard" | "messages" | "records" | "pharmacy">("dashboard");

  // Messages State
  const [chatInput, setChatInput] = useState("");
  const activeConversationId = "sarah-thorne";

  // Records state
  const [recordSearch, setRecordSearch] = useState("");
  const [recordFilter, setRecordFilter] = useState<"all" | "clinical" | "labs" | "vaccines">("all");
  const [expandedRecordId, setExpandedRecordId] = useState<string | null>("rec-labs-lipid");

  // Pharmacy State - current selected tracking Rx
  const [trackingRxId, setTrackingRxId] = useState<string>("rx-1");
  const trackingRx = prescriptions.find(rx => rx.id === trackingRxId) || prescriptions[0];

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    onSendChatMessage(chatInput);
    setChatInput("");
  };

  const activePrescriptions = prescriptions.filter(p => p.patientId === patient.id);

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-50 text-slate-900 font-sans">
      
      {/* Patient Portal Header */}
      <header className="bg-slate-900 text-white shrink-0 shadow-md">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center">
              <HeartPulse className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-white block">Stanley's Health Care Patient Hub</span>
              <p className="text-[9px] text-blue-300 uppercase tracking-widest font-semibold">Low-Bandwidth SECURED PORTAL</p>
            </div>
          </div>

          {/* Nav links */}
          <nav className="flex space-x-1 md:space-x-3 text-xs md:text-sm">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`px-3 py-2 rounded-lg font-semibold transition-colors cursor-pointer ${
                activeTab === "dashboard" ? "bg-slate-800 text-blue-400" : "text-slate-300 hover:text-white"
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab("messages")}
              className={`px-3 py-2 rounded-lg font-semibold transition-colors cursor-pointer ${
                activeTab === "messages" ? "bg-slate-800 text-blue-400" : "text-slate-300 hover:text-white"
              }`}
            >
              Messages
            </button>
            <button
              onClick={() => setActiveTab("records")}
              className={`px-3 py-2 rounded-lg font-semibold transition-colors cursor-pointer ${
                activeTab === "records" ? "bg-slate-800 text-blue-400" : "text-slate-300 hover:text-white"
              }`}
            >
              Medical Records
            </button>
            <button
              onClick={() => setActiveTab("pharmacy")}
              className={`px-3 py-2 rounded-lg font-semibold transition-colors cursor-pointer ${
                activeTab === "pharmacy" ? "bg-slate-800 text-blue-400" : "text-slate-300 hover:text-white"
              }`}
            >
              My Pharmacy
            </button>
          </nav>

          {/* Small Profile identity */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full border border-blue-500 overflow-hidden hidden md:block">
              {patient.avatarUrl ? (
                <img src={patient.avatarUrl} alt={patient.name} className="w-full h-full object-cover" />
              ) : (
                <div className="bg-slate-700 w-full h-full" />
              )}
            </div>
            <div className="text-right text-xs leading-none">
              <p className="font-bold text-white hidden md:block">{patient.name}</p>
              <span className="text-[10px] text-emerald-400 font-mono-data">MRN #{patient.mrn}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 overflow-y-auto">
        
        {activeTab === "dashboard" && (
          
          /* TAB 1: GENERAL MEDICAL USER DASHBOARD */
          <div className="space-y-6">
            
            {/* Welcome banner with responsive illustrations */}
            <div className="bg-[#e8f1ff] border border-blue-200 rounded-3xl p-6 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xs">
              <div className="space-y-2 z-10">
                <span className="bg-blue-600 text-white font-bold tracking-widest text-[9px] px-2.5 py-1 rounded-full uppercase">
                  Authenticated Secure Session
                </span>
                <h1 className="text-2xl font-bold text-slate-900 mt-2">Hello, {patient.name}!</h1>
                <p className="text-slate-600 text-xs md:text-sm max-w-md">
                  Welcome to client-authenticated clinic records. View clinical timeline, request medication refills, and check messages below.
                </p>
                
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => setActiveTab("messages")}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 px-3 rounded-xl text-xs shadow cursor-pointer transition-colors"
                  >
                    Message Doctor
                  </button>
                  <button
                    onClick={() => alert(`Active scheduler not connected: clinic portal currently is offline simulating.`)}
                    className="bg-white border border-slate-300 text-slate-800 font-semibold py-1.5 px-3 rounded-xl text-xs hover:bg-slate-50 cursor-pointer"
                  >
                    Plan Appointment
                  </button>
                </div>
              </div>

              {/* Floating avatar/corridor view */}
              <div className="hidden md:block w-40 shrink-0">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCKFSzgLK4rX_pemToX-Cxp_lnAisXiRlFUGOXZZ7IPZedFfswzZXgWV0X0l3BljF-51cdugHo2fzA5skbND7j1ftSu5ngG2swK9Cjrix6uCFsOU9aUwRyl_ejhyUD-RSAAXvkBM1XZISmd_U-i8Yk1RNDCdwwff8VLRcdNZnrDgf9m5xiHFIGGjXGLsT9gl7KfZ-wiDcde1AVsQ07tm3JCtYepg3mCR_0BL0xesJncy7jOad2KNvimT5CDSdjGcCw03LFogmlCydw"
                  alt="Doctor profile"
                  className="rounded-2xl border-2 border-white shadow h-28 w-28 object-cover ml-auto"
                />
              </div>
            </div>

            {/* Quick stats grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-3 shadow-xs">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Latest Blood Pressure</p>
                  <p className="text-lg font-extrabold text-slate-900">{patient.vitals.bp} mmHg</p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-3 shadow-xs">
                <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-600">
                  <HeartPulse className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Active Vitals Heart Rate</p>
                  <p className="text-lg font-extrabold text-slate-900">{patient.vitals.hr} bpm</p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center gap-3 shadow-xs">
                <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-600">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Disclosed Allergies</p>
                  <p className="text-xs font-bold text-red-700 truncate max-w-[180px]">{patient.allergies[0]}</p>
                </div>
              </div>
            </div>

            {/* Graphs and Active Care Details row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Column: longitudinal charts (Vitals Weight and BP levels) */}
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl shadow-xs p-5 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="font-extrabold text-sm text-slate-900 flex items-center gap-1">
                    <TrendingUp className="w-4 h-4 text-blue-600" /> Longitudinal Vitals tracking
                  </span>
                  <span className="text-[11px] text-slate-500">Last 5 records</span>
                </div>

                <div className="h-64 mt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={HEALTH_TRENDS_DATA}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip wrapperStyle={{ fontSize: 11 }} />
                      <Line type="monotone" dataKey="bpSystolic" name="Systolic BP" stroke="#2563eb" strokeWidth={2.5} activeDot={{ r: 6 }} />
                      <Line type="monotone" dataKey="bpDiastolic" name="Diastolic BP" stroke="#93c5fd" strokeWidth={2} />
                      <Line type="monotone" dataKey="pulse" name="Heart Rate" stroke="#10b981" strokeWidth={1.5} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Right Column: Upcoming Appointments & Refills quick glance */}
              <div className="lg:col-span-4 space-y-4">
                
                {/* Upcoming appointments card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                  <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-blue-600" /> Upcoming Physicals
                  </h3>
                  
                  <div className="mt-3 space-y-3 text-xs">
                    <div className="p-3 bg-[#f2f4f6] rounded-xl border border-slate-200">
                      <div className="flex justify-between font-bold text-slate-900">
                        <span>Cardiorespiratory Visit</span>
                        <span className="text-blue-600">Nov 14, 2023</span>
                      </div>
                      <p className="text-slate-600 mt-1">Dr. Mwanalesa, MD</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Location: Stanley's Internal Medicine #B3</p>
                    </div>
                  </div>
                </div>

                {/* Active medications prescriptions quick cards */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-1.5">
                    <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider">
                      Refills & Medications
                    </h3>
                    <span onClick={() => setActiveTab("pharmacy")} className="text-[10px] text-blue-600 font-semibold cursor-pointer hover:underline">
                      View details
                    </span>
                  </div>

                  <div className="mt-3 divide-y divide-slate-100 text-xs text-slate-800">
                    {activePrescriptions.map(rx => (
                      <div key={rx.id} className="py-2.5 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900">{rx.medicationName}</p>
                          <span className="text-[10px] text-slate-500">{rx.schedule} • {rx.refillsLeft} refills left</span>
                        </div>
                        {rx.refillsLeft > 0 ? (
                          <button
                            onClick={() => {
                              onRequestRefill(rx.id);
                              alert(`Prescription refilled initialized: request sent to Pharmacy #42 queue (Offline synchronized if disconnected).`);
                            }}
                            className="text-[10.5px] font-bold text-blue-600 bg-blue-50 border border-blue-200 hover:bg-blue-100 py-1 px-2.5 rounded-lg transition-colors cursor-pointer"
                          >
                            Refill Express
                          </button>
                        ) : (
                          <span className="text-[10px] text-red-600 font-bold bg-red-50 py-1 px-2 rounded">
                            Requires MD renewal
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>

          </div>
        )}

        {activeTab === "messages" && (
          
          /* TAB 2: SECURE MESSAGING CONVERSATION WINDOW */
          <div className="bg-white border border-slate-200 rounded-2.5xl shadow-md overflow-hidden flex flex-col md:flex-row h-[600px] shrink-0">
            
            {/* Sidebar messages channel lists */}
            <aside className="w-full md:w-64 shrink-0 border-r border-[#c3c6d5] bg-slate-50 flex flex-col overflow-y-auto">
              <div className="p-4 border-b border-slate-200">
                <h3 className="font-bold text-sm text-slate-800">Secured Chats</h3>
                <p className="text-[11px] text-slate-500 leading-tight">Patient portal identity verified via AES-256</p>
              </div>

              <div className="flex-1 divide-y divide-slate-100">
                
                <div className="p-3 bg-white border-l-4 border-blue-600 flex items-center gap-3 cursor-pointer">
                  <div className="w-9 h-9 rounded-full bg-blue-100 overflow-hidden shrink-0 border border-blue-300">
                    <img
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuCKFSzgLK4rX_pemToX-Cxp_lnAisXiRlFUGOXZZ7IPZedFfswzZXgWV0X0l3BljF-51cdugHo2fzA5skbND7j1ftSu5ngG2swK9Cjrix6uCFsOU9aUwRyl_ejhyUD-RSAAXvkBM1XZISmd_U-i8Yk1RNDCdwwff8VLRcdNZnrDgf9m5xiHFIGGjXGLsT9gl7KfZ-wiDcde1AVsQ07tm3JCtYepg3mCR_0BL0xesJncy7jOad2KNvimT5CDSdjGcCw03LFogmlCydw"
                      alt="Dr. Mwanalesa"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="font-bold text-xs text-slate-900 truncate">Dr. Mwanalesa, MD</p>
                    <p className="text-[10px] text-slate-500 truncate font-semibold">Active: "Lab results parsed..."</p>
                  </div>
                  <span className="w-2 h-2 shrink-0 bg-blue-600 rounded-full"></span>
                </div>

                <div className="p-3 hover:bg-slate-100 flex items-center gap-3 cursor-pointer opacity-60">
                  <div className="w-9 h-9 rounded-full bg-slate-300 flex items-center justify-center font-bold text-xs text-slate-700 shrink-0">
                    B
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="font-bold text-xs text-slate-900 truncate">Billing Department</p>
                    <p className="text-[10px] text-slate-500 truncate">Inquiries statement approved...</p>
                  </div>
                </div>

                <div className="p-3 hover:bg-slate-100 flex items-center gap-3 cursor-pointer opacity-60">
                  <div className="w-9 h-9 rounded-full bg-slate-300 flex items-center justify-center font-bold text-xs text-slate-700 shrink-0">
                    NP
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="font-bold text-xs text-slate-900 truncate">NP Miller, Nurse practitioner</p>
                    <p className="text-[10px] text-slate-500 truncate">Refill request approved...</p>
                  </div>
                </div>
              </div>
            </aside>

            {/* Main Interactive Chat Area */}
            <div className="flex-1 flex flex-col h-full bg-slate-100">
              
              {/* Encrypted Secure banner status */}
              <div className="bg-emerald-50 border-b border-emerald-100 text-emerald-800 text-[11px] p-2 text-center flex items-center justify-center gap-1.5 font-semibold shrink-0">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                <span>Your conversation is secured with AES-256 peer verification. Direct doctor-to-patient link.</span>
              </div>

              {/* Chat Messages Body */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs font-sans">
                
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex items-start gap-2.5 max-w-lg ${msg.senderId === "sarah" ? "ml-auto flex-row-reverse" : "mr-auto"}`}>
                    
                    <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-slate-300">
                      {msg.senderId === "sarah" ? (
                        <div className="w-full h-full bg-blue-600 text-white flex items-center justify-center font-extrabold text-[11.5px]">
                          SJ
                        </div>
                      ) : (
                        <img
                          src={msg.senderAvatar || "https://lh3.googleusercontent.com/aida-public/AB6AXuCKFSzgLK4rX_pemToX-Cxp_lnAisXiRlFUGOXZZ7IPZedFfswzZXgWV0X0l3BljF-51cdugHo2fzA5skbND7j1ftSu5ngG2swK9Cjrix6uCFsOU9aUwRyl_ejhyUD-RSAAXvkBM1XZISmd_U-i8Yk1RNDCdwwff8VLRcdNZnrDgf9m5xiHFIGGjXGLsT9gl7KfZ-wiDcde1AVsQ07tm3JCtYepg3mCR_0BL0xesJncy7jOad2KNvimT5CDSdjGcCw03LFogmlCydw"}
                          alt={msg.senderName}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                        <span className="font-bold text-slate-800">{msg.senderName}</span>
                        <span>{msg.timestamp}</span>
                      </div>

                      <div className={`p-3 rounded-2xl text-left font-medium leading-relaxed shadow-xs ${
                        msg.senderId === "sarah" ? "bg-blue-600 text-white" : "bg-white text-slate-900 border border-slate-200"
                      }`}>
                        {msg.messageText}
                      </div>

                      {/* File attachment integration */}
                      {msg.attachment && (
                        <div className="bg-white border border-slate-300 rounded-xl p-3 flex items-center justify-between text-slate-900 gap-4 mt-2 max-w-xs shadow-xs text-left">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded bg-red-100 flex items-center justify-center text-red-600 font-extrabold text-[11px]">
                              PDF
                            </div>
                            <div>
                              <p className="font-bold text-xs truncate max-w-[150px]">{msg.attachment.name}</p>
                              <p className="text-[10px] text-slate-500">{msg.attachment.size}</p>
                            </div>
                          </div>
                          
                          <button
                            onClick={() => alert(`Initiating secure direct download for ${msg.attachment?.name} encrypted document...`)}
                            className="bg-blue-50 text-blue-600 hover:bg-blue-100 p-2 rounded-full border border-blue-100 transition-colors cursor-pointer"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>

                  </div>
                ))}

              </div>

              {/* Chat Input message form */}
              <form onSubmit={handleSendChat} className="p-3 border-t border-slate-100 bg-white flex gap-2 items-center">
                <button
                  type="button"
                  onClick={() => alert("Upload secure imaging or clinical document payload...")}
                  className="bg-slate-50 border border-slate-200 hover:bg-slate-100 p-2.5 rounded-xl text-slate-600 cursor-pointer"
                  title="Upload attachment"
                >
                  <UploadCloud className="w-4 h-4" />
                </button>

                <input
                  type="text"
                  placeholder={isOffline ? "Currently simulating offline data (Outbox queue will hold text)..." : "Write secure patient reply..."}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 bg-slate-50 rounded-xl border border-slate-200 px-4 py-2.5 text-xs outline-none focus:ring-1 focus:ring-blue-500 text-slate-800"
                />

                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-xl cursor-pointer shadow flex items-center justify-center shrink-0 transition-all font-semibold"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

            </div>

          </div>
        )}

        {activeTab === "records" && (
          
          /* TAB 3: LONGITUDINAL MEDICAL RECORDS / LABS DRILL DOWN */
          <div className="space-y-6">
            
            {/* Filter records header */}
            <div className="bg-white border border-slate-200 p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex-1 max-w-sm relative w-full">
                <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter records (by keyword)..."
                  value={recordSearch}
                  onChange={(e) => setRecordSearch(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-800 outline-none focus:ring-1 focus:ring-blue-600"
                />
              </div>

              {/* Toggle filter tabs */}
              <div className="flex gap-1 bg-slate-100 p-1 rounded-xl shrink-0 text-xs">
                <button
                  onClick={() => setRecordFilter("all")}
                  className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                    recordFilter === "all" ? "bg-white text-blue-600 shadow-xs" : "text-slate-600 hover:text-slate-800"
                  }`}
                >
                  All Records
                </button>
                <button
                  onClick={() => setRecordFilter("clinical")}
                  className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                    recordFilter === "clinical" ? "bg-white text-blue-600 shadow-xs" : "text-slate-600 hover:text-slate-800"
                  }`}
                >
                  Clinical Visit
                </button>
                <button
                  onClick={() => setRecordFilter("labs")}
                  className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                    recordFilter === "labs" ? "bg-white text-blue-600 shadow-xs" : "text-slate-600 hover:text-slate-800"
                  }`}
                >
                  Lab Results
                </button>
                <button
                  onClick={() => setRecordFilter("vaccines")}
                  className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                    recordFilter === "vaccines" ? "bg-white text-blue-600 shadow-xs" : "text-slate-600 hover:text-slate-800"
                  }`}
                >
                  Vaccinations
                </button>
              </div>
            </div>

            {/* List of records, featuring gorgeous drilldown animations */}
            <div className="space-y-4">
              
              {/* Record Item: LABS LIPID PANEL AND GLUCOSE */}
              {(recordFilter === "all" || recordFilter === "labs") && (
                <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
                  <div
                    onClick={() => setExpandedRecordId(expandedRecordId === "rec-labs-lipid" ? null : "rec-labs-lipid")}
                    className="p-4 flex justify-between items-center cursor-pointer hover:bg-slate-50 select-none bg-slate-50/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="text-left font-sans">
                        <h3 className="font-bold text-sm text-slate-950">Lipid Panel & Glucose Metabolic panel</h3>
                        <p className="text-[11px] text-slate-500 font-medium">Source: LabCorp Clinical Labs • Date Signed: Oct 2023</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-emerald-50 border border-emerald-100 text-emerald-800 font-bold py-0.5 px-2 rounded-full font-mono-data">
                        COMPLETED REVIEW
                      </span>
                      {expandedRecordId === "rec-labs-lipid" ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                    </div>
                  </div>

                  {expandedRecordId === "rec-labs-lipid" && (
                    <div className="p-5 border-t border-slate-100 space-y-4 text-slate-800 text-xs text-left">
                      
                      {/* Interactive lipid table in dashboard */}
                      <p className="text-slate-500 font-semibold leading-relaxed">
                        Total lipid metabolic profile ordered by Stanley's Health Care providers. LDL values are showing excellent improvement from our May baselines. Keep statin regimen logs active.
                      </p>

                      <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs mt-2">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 text-slate-500 font-bold text-[10.5px]">
                              <th className="p-2.5">Component Test</th>
                              <th className="p-2.5">Your Value</th>
                              <th className="p-2.5 font-mono-data">Standard Range</th>
                              <th className="p-2.5">Status Check</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-[11.5px]">
                            <tr>
                              <td className="p-2.5 font-semibold text-slate-900">Cholesterol, Total</td>
                              <td className="p-2.5 font-mono-data">182 mg/dL</td>
                              <td className="p-2.5 font-mono-data">&lt; 200 mg/dL</td>
                              <td className="p-2.5"><span className="text-emerald-700 font-bold bg-emerald-50 py-0.5 px-2 rounded">Desirable</span></td>
                            </tr>
                            <tr>
                              <td className="p-2.5 font-semibold text-slate-900">Triglycerides</td>
                              <td className="p-2.5 font-mono-data">140 mg/dL</td>
                              <td className="p-2.5 font-mono-data">&lt; 150 mg/dL</td>
                              <td className="p-2.5"><span className="text-emerald-700 font-bold bg-emerald-50 py-0.5 px-2 rounded">Desirable</span></td>
                            </tr>
                            <tr>
                              <td className="p-2.5 font-semibold text-slate-900">HDL Cholesterol</td>
                              <td className="p-2.5 font-mono-data">48 mg/dL</td>
                              <td className="p-2.5 font-mono-data">&gt; 40 mg/dL</td>
                              <td className="p-2.5"><span className="text-emerald-700 font-bold bg-emerald-50 py-0.5 px-2 rounded">Optimal</span></td>
                            </tr>
                            <tr>
                              <td className="p-2.5 font-semibold text-slate-900">LDL Cholesterol</td>
                              <td className="p-2.5 font-mono-data">106 mg/dL</td>
                              <td className="p-2.5 font-mono-data">&lt; 100 mg/dL</td>
                              <td className="p-2.5"><span className="text-amber-700 font-bold bg-amber-50 py-0.5 px-2 rounded">Borderline High</span></td>
                            </tr>
                            <tr>
                              <td className="p-2.5 font-semibold text-slate-900">Fasting Glucose</td>
                              <td className="p-2.5 font-mono-data">92 mg/dL</td>
                              <td className="p-2.5 font-mono-data">70 - 99 mg/dL</td>
                              <td className="p-2.5"><span className="text-emerald-700 font-bold bg-emerald-50 py-0.5 px-2 rounded">Normal</span></td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                        <span className="text-[10.5px] text-slate-500 font-mono-data">Ref Code: LABC-992A-STAT</span>
                        <button
                          onClick={() => alert("Downloading Lab_Results_Oct2023.pdf full digital signed document...")}
                          className="bg-blue-600 text-white font-bold py-1.5 px-3.5 rounded-xl hover:bg-blue-700 transition duration-150 cursor-pointer flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download Signed PDF Copy</span>
                        </button>
                      </div>

                    </div>
                  )}
                </div>
              )}

              {/* Record Item: CLIINICAL RECS ANNUAL PHYSICAL */}
              {(recordFilter === "all" || recordFilter === "clinical") && (
                <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
                  <div
                    onClick={() => setExpandedRecordId(expandedRecordId === "rec-clinical-physical" ? null : "rec-clinical-physical")}
                    className="p-4 flex justify-between items-center cursor-pointer hover:bg-slate-50 select-none"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                        <Stethoscope className="w-5 h-5" />
                      </div>
                      <div className="text-left font-sans">
                        <h3 className="font-bold text-sm text-slate-950">Annual Wellness Visit (Clinical consultation)</h3>
                        <p className="text-[11px] text-slate-500 font-medium font-sans">Provider: Dr. Vance • Date Signed: Sep 14, 2023</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-slate-100 border border-slate-200 text-slate-800 font-bold py-0.5 px-2 rounded-full">
                        EHR SIGNED
                      </span>
                      {expandedRecordId === "rec-clinical-physical" ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                    </div>
                  </div>

                  {expandedRecordId === "rec-clinical-physical" && (
                    <div className="p-5 border-t border-slate-100 space-y-3 text-left">
                      <p className="font-bold text-slate-900 text-xs">DIAGNOSES AND TREATMENT ENCOUNTER NOTES</p>
                      <p className="text-slate-600 text-xs leading-relaxed">
                        Reason for Visit: Annual physical exam tracking. Patient presents with no active complaints. Cardiorespiratory and abdominal organs physical examination were fully normal. Rebound tenderness normal. Recommended incorporating healthy dietary fats and active cardio exercises.
                      </p>
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                        <p className="font-bold text-[10.5px] text-slate-700">CLINICAL DIRECTIVES GIVEN</p>
                        <p className="text-[#003c90] text-xs font-semibold leading-relaxed mt-1">
                          • Incorporate rich plant-based monounsaturated fats (nuts, olive oil, avocados) daily.<br />
                          • Follow back in 6-month cycles with lipid checkup panels.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Record Item: COVID VACCINE BOOSTER */}
              {(recordFilter === "all" || recordFilter === "vaccines") && (
                <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
                  <div
                    onClick={() => setExpandedRecordId(expandedRecordId === "rec-vaccine" ? null : "rec-vaccine")}
                    className="p-4 flex justify-between items-center cursor-pointer hover:bg-slate-50 select-none"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600">
                        <HeartPulse className="w-5 h-5" />
                      </div>
                      <div className="text-left font-sans">
                        <h3 className="font-bold text-sm text-slate-950">COVID-19 Bivalent Booster (Vaccination)</h3>
                        <p className="text-[11px] text-slate-500 font-medium">Provider: CVS Pharmacy #4210 • Date: Sep 2023</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-teal-50 border border-teal-100 text-teal-800 font-bold py-0.5 px-2 rounded-full">
                        Active booster
                      </span>
                      {expandedRecordId === "rec-vaccine" ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                    </div>
                  </div>

                  {expandedRecordId === "rec-vaccine" && (
                    <div className="p-5 border-t border-slate-100 text-xs text-left text-slate-600 space-y-2">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="font-bold text-slate-900">Vaccine Manufacturer</p>
                          <p>Moderna Inc. Bivalent Formulation</p>
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">Lot & Shipment Barcode</p>
                          <p className="font-mono-data">MOD-991A-STJ</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

            </div>

          </div>
        )}

        {activeTab === "pharmacy" && (
          
          /* VIEW C: MY PHARMACY PORTAL FOR PATIENT REFILL TRACKING */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Hand: Active prescriptions & refills */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2.5xl p-5 shadow-xs space-y-4">
              <span className="text-[11px] font-bold text-slate-400 tracking-widest uppercase block">
                ACTIVE PRESCRIPTIONS AT PHARMACY #42
              </span>

              <div className="space-y-4 divide-y divide-slate-100">
                {activePrescriptions.map(rx => (
                  <div
                    key={rx.id}
                    onClick={() => setTrackingRxId(rx.id)}
                    className={`pt-4 flex items-center justify-between group cursor-pointer text-left ${
                      trackingRxId === rx.id ? "p-3 bg-blue-50/50 rounded-xl border border-blue-100" : ""
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                        <Pill className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-950">{rx.medicationName}</h4>
                        <p className="text-xs text-slate-500 leading-tight">{rx.dosage} • {rx.schedule}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Refills Remaining: <strong>{rx.refillsLeft}</strong></p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className={`text-[10px] font-bold py-1 px-2.5 rounded-full block border ${
                        rx.status === "Active" ? "bg-emerald-50 text-emerald-800 border-emerald-100" : "bg-slate-100 text-slate-500 border-slate-200"
                      }`}>
                        {rx.status}
                      </span>
                      {rx.refillsLeft > 0 && (
                        <button
                          onClick={() => {
                            onRequestRefill(rx.id);
                            alert(`Initiated prescription refill queue processing...`);
                          }}
                          className="text-[10.5px] font-bold text-blue-600 underline mt-2 inline-block cursor-pointer"
                        >
                          Click to Refill
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Hand: Rx Track delivery stepper + clinic map visual */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Refill order tracking steps */}
              <div className="bg-white border border-slate-200 rounded-2.5xl p-5 shadow-xs space-y-4 text-left">
                <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase block">
                  ORDER STATUS: {trackingRx.medicationName}
                </span>

                <div className="space-y-4 relative pl-6 border-l border-slate-200 ml-3">
                  
                  {/* Step 1: Received */}
                  <div className="relative text-xs">
                    <span className="absolute -left-[30px] rounded-full w-4 h-4 bg-emerald-600 flex items-center justify-center text-white text-[8px] font-bold">✓</span>
                    <div>
                      <p className="font-bold text-slate-950">Refill Request Received</p>
                      <p className="text-[10px] text-slate-400">Oct 24, 2023 - 10:45 AM</p>
                    </div>
                  </div>

                  {/* Step 2: Under review */}
                  <div className="relative text-xs">
                    <span className="absolute -left-[30px] rounded-full w-4 h-4 bg-emerald-600 flex items-center justify-center text-white text-[8px] font-bold">✓</span>
                    <div>
                      <p className="font-bold text-slate-950">Clinical Eligibility Verification</p>
                      <p className="text-[10px] text-slate-400">Oct 24, 2023 - 11:30 AM</p>
                    </div>
                  </div>

                  {/* Step 3: Filling - current step in mockup */}
                  <div className="relative text-xs">
                    <span className="absolute -left-[30px] rounded-full w-4 h-4 bg-blue-600 animate-pulse flex items-center justify-center text-white text-[8px] font-bold">✦</span>
                    <div>
                      <p className="font-bold text-blue-600">Medication Dispensing & Filling</p>
                      <p className="text-[10.5px] text-slate-600 font-semibold">Ready in 25 minutes (Est 12:45 PM)</p>
                    </div>
                  </div>

                  {/* Step 4: Ready for pickup */}
                  <div className="relative text-xs opacity-40">
                    <span className="absolute -left-[30px] rounded-full w-4 h-4 bg-slate-200 flex items-center justify-center text-slate-600 text-[8px] font-bold">4</span>
                    <div>
                      <p className="font-medium text-slate-500">Ready for Drive-thru Counter Pickup</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pharmacy Map miniature visual */}
              <div className="bg-white border border-slate-200 rounded-2.5xl p-4 shadow-xs text-left space-y-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  PHARMACY DISPENSARY LOCATION
                </span>

                <div className="flex items-center gap-2 bg-[#f2f4f6] p-2.5 rounded-xl border border-slate-200">
                  <MapPin className="w-5 h-5 text-red-600 shrink-0" />
                  <div className="text-xs">
                    <p className="font-bold text-slate-900">Stanley's Health Care Clinic Pharmacy #42</p>
                    <p className="text-slate-500 text-[11px]">882 Medical Center Parkway, Suite A</p>
                  </div>
                </div>

                {/* Hotlink Map visual representation */}
                <div className="rounded-xl overflow-hidden border border-slate-200 h-32 relative">
                  <img
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBUYPr7dhq34ZHXmnLyJ95-066iXr7CcKf5nH-KiReVsePK_z9zAcNNDENqnJNrfJBfz5db9apwQ8fi-xUUEhSt1YiipLcqP3YWaVteloRLGoqSAna6Jtn9a1fZq1-fL0WmSi9BL9V06Idq3bwDxWJePeMuMMB_5m4HSR5MzIkA5V0YNoHGV6tIu4DcSUXb-ui5CXY-yWgyxYWhR0WMxepoXxvkHHIlJGmTeVOBIlbmbH0GrmggizPumOaiXXdC_t69lvkcZX3skbo"
                    alt="Simplified clinic facility map"
                    className="w-full h-full object-cover filter saturate-50 brightness-95 opacity-80"
                  />
                  <div className="absolute inset-0 bg-[#003c90]/5 pointer-events-none"></div>
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <span className="bg-red-600 text-white font-bold p-1 rounded shadow text-[9px] animate-bounce block">
                      Pharmacy #42
                    </span>
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

      </main>

    </div>
  );
}
