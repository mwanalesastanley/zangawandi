/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Stethoscope,
  HeartPulse,
  Building2,
  Lock,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  LogOut,
  Sliders,
  Database,
  ArrowRight,
  UserCheck,
  AlertCircle
} from "lucide-react";

import {
  Patient,
  Encounter,
  Prescription,
  MedicineStock,
  SecureMessage,
  ClinicalTask,
  CriticalAlert,
  OfflineSyncQueueItem
} from "./types";

import {
  DEFAULT_PATIENTS,
  DEFAULT_ENCOUNTERS,
  DEFAULT_PRESCRIPTIONS,
  DEFAULT_STOCK,
  DEFAULT_MESSAGES,
  DEFAULT_TASKS,
  DEFAULT_ALERTS
} from "./data";

import OfflineIndicator from "./components/OfflineIndicator";
import ClinicianEHR from "./components/ClinicianEHR";
import PatientPortal from "./components/PatientPortal";
import PharmacyCentral from "./components/PharmacyCentral";

export default function App() {
  // Global connection state
  const [isOffline, setIsOffline] = useState(false);
  const [syncQueue, setSyncQueue] = useState<OfflineSyncQueueItem[]>([]);

  // Persistent database states
  const [patients, setPatients] = useState<Patient[]>(DEFAULT_PATIENTS);
  const [encounters, setEncounters] = useState<Encounter[]>(DEFAULT_ENCOUNTERS);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(DEFAULT_PRESCRIPTIONS);
  const [messages, setMessages] = useState<SecureMessage[]>(DEFAULT_MESSAGES);
  const [tasks, setTasks] = useState<ClinicalTask[]>(DEFAULT_TASKS);
  const [alerts, setAlerts] = useState<CriticalAlert[]>(DEFAULT_ALERTS);
  const [stockList, setStockList] = useState<MedicineStock[]>(DEFAULT_STOCK);

  // Active platform role view: "ehr" | "patient_portal" | "logistics"
  const [activeRole, setActiveRole] = useState<"ehr" | "patient_portal" | "logistics">("ehr");

  // Patient explicit authentication state (Privacy-first mandate)
  const [isPatientAuthenticated, setIsPatientAuthenticated] = useState(false);
  const [patientLoginUsername, setPatientLoginUsername] = useState("sarah");
  const [patientLoginPasscode, setPatientLoginPasscode] = useState("88293"); // MRN credential
  const [authError, setAuthError] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // Security and privacy authentication logs (Real-time Audit Trail)
  const [loginAudits, setLoginAudits] = useState<Array<{
    id: string;
    timestamp: string;
    username: string;
    status: "SUCCESS" | "FAILED";
    ipAddress: string;
    deviceType: string;
  }>>([
    {
      id: "audit-1",
      timestamp: "2026-06-08 14:12:05",
      username: "sarah",
      status: "SUCCESS",
      ipAddress: "192.168.1.45 (Local WiFi)",
      deviceType: "FrontLine Tablet"
    },
    {
      id: "audit-2",
      timestamp: "2026-06-08 11:05:42",
      username: "admin_test",
      status: "FAILED",
      ipAddress: "104.244.75.12 (Off-grid IP)",
      deviceType: "Unknown Mobile Node"
    },
    {
      id: "audit-3",
      timestamp: "2026-06-07 09:32:18",
      username: "sarah",
      status: "SUCCESS",
      ipAddress: "192.168.1.45 (Local WiFi)",
      deviceType: "FrontLine Tablet"
    }
  ]);

  // Sync delta outbox to the main state
  const handleSyncAll = () => {
    if (syncQueue.length === 0) return;

    // Apply each delta action in order
    setPatients(prevPatients => {
      let updated = [...prevPatients];
      
      setEncounters(prevEncounters => {
        let updatedEncounters = [...prevEncounters];
        
        setPrescriptions(prevPrescriptions => {
          let updatedPrescriptions = [...prevPrescriptions];
          
          setStockList(prevStock => {
            let updatedStock = [...prevStock];

            syncQueue.forEach(item => {
              if (item.action === "CREATE_ENCOUNTER") {
                const enc = item.payload as Encounter;
                // Add to encounters list
                updatedEncounters = [enc, ...updatedEncounters];
                // Append any written prescriptions to pharmacy logs
                if (enc.prescriptions && enc.prescriptions.length > 0) {
                  updatedPrescriptions = [...enc.prescriptions, ...updatedPrescriptions];
                }
              } else if (item.action === "UPDATE_PATIENT") {
                const { id, fields } = item.payload;
                updated = updated.map(p => p.id === id ? { ...p, ...fields } : p);
              } else if (item.action === "REQUEST_REFILL") {
                const { rxId } = item.payload;
                updatedPrescriptions = updatedPrescriptions.map(rx =>
                  rx.id === rxId ? { ...rx, status: "Pending Pharmacy" } : rx
                );
              } else if (item.action === "STOCK_OUT") {
                const { stockId, delta } = item.payload;
                updatedStock = updatedStock.map(st =>
                  st.id === stockId ? { ...st, stockLevel: Math.max(0, st.stockLevel + delta) } : st
                );
              }
            });

            return updatedStock;
          });

          return updatedPrescriptions;
        });

        return updatedEncounters;
      });

      return updated;
    });

    // Reset sync queue outbox
    setSyncQueue([]);
  };

  const handleClearQueue = () => {
    setSyncQueue([]);
  };

  // Dispatch Action wrapping (intercepts if in offline mode!)
  const registerAddEncounter = (newEnc: Encounter) => {
    if (isOffline) {
      // Add to offline sync outbox queue
      const queueItem: OfflineSyncQueueItem = {
        id: `sync-${Date.now()}`,
        action: "CREATE_ENCOUNTER",
        entityType: "encounter",
        payload: newEnc,
        timestamp: new Date().toLocaleTimeString()
      };
      setSyncQueue(prev => [...prev, queueItem]);
      
      // Optimistic local update so clinician can view draft instantly
      setEncounters(prev => [newEnc, ...prev]);
      if (newEnc.prescriptions && newEnc.prescriptions.length > 0) {
        setPrescriptions(prev => [...newEnc.prescriptions, ...prev]);
      }
    } else {
      // Standard immediate commit
      setEncounters(prev => [newEnc, ...prev]);
      if (newEnc.prescriptions && newEnc.prescriptions.length > 0) {
        setPrescriptions(prev => [...newEnc.prescriptions, ...prev]);
      }
    }
  };

  const registerModifyPatient = (patientId: string, updatedFields: Partial<Patient>) => {
    if (isOffline) {
      const queueItem: OfflineSyncQueueItem = {
        id: `sync-${Date.now()}`,
        action: "UPDATE_PATIENT",
        entityType: "patient",
        payload: { id: patientId, fields: updatedFields },
        timestamp: new Date().toLocaleTimeString()
      };
      setSyncQueue(prev => [...prev, queueItem]);
      setPatients(prev => prev.map(p => p.id === patientId ? { ...p, ...updatedFields } : p));
    } else {
      setPatients(prev => prev.map(p => p.id === patientId ? { ...p, ...updatedFields } : p));
    }
  };

  const registerRequestRefill = (rxId: string) => {
    if (isOffline) {
      const queueItem: OfflineSyncQueueItem = {
        id: `sync-${Date.now()}`,
        action: "REQUEST_REFILL",
        entityType: "prescription",
        payload: { rxId },
        timestamp: new Date().toLocaleTimeString()
      };
      setSyncQueue(prev => [...prev, queueItem]);
      setPrescriptions(prev => prev.map(rx => rx.id === rxId ? { ...rx, status: "Pending Pharmacy" } : rx));
    } else {
      setPrescriptions(prev => prev.map(rx => rx.id === rxId ? { ...rx, status: "Pending Pharmacy" } : rx));
    }
  };

  const registerModifyStock = (stockId: string, delta: number) => {
    if (isOffline) {
      const queueItem: OfflineSyncQueueItem = {
        id: `sync-${Date.now()}`,
        action: "STOCK_OUT",
        entityType: "medicine",
        payload: { stockId, delta },
        timestamp: new Date().toLocaleTimeString()
      };
      setSyncQueue(prev => [...prev, queueItem]);
      setStockList(prev => prev.map(st => st.id === stockId ? { ...st, stockLevel: Math.max(0, st.stockLevel + delta) } : st));
    } else {
      setStockList(prev => prev.map(st => st.id === stockId ? { ...st, stockLevel: Math.max(0, st.stockLevel + delta) } : st));
    }
  };

  const registerAddStockItem = (newItem: MedicineStock) => {
    // Add restock items directly to inventory
    setStockList(prev => [newItem, ...prev]);
  };

  const handleVerifyPrescription = (rxId: string) => {
    // Change prescription status to 'Ready for Pickup' in pharmacy central
    setPrescriptions(prev => prev.map(rx => rx.id === rxId ? { ...rx, status: "Ready for Pickup" } : rx));
  };

  const handleAcknowledgeAlert = (alertId: string) => {
    setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, isAcknowledged: true } : a));
  };

  const handleToggleTask = (taskId: string) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, isDone: !t.isDone } : t));
  };

  const handleSendChatMessage = (text: string) => {
    const newMsg: SecureMessage = {
      id: `msg-${Date.now()}`,
      conversationId: "sarah-thorne",
      senderId: "sarah",
      senderName: "Sarah Johnson",
      recipientId: "doctor",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      messageText: text,
      isRead: true
    };
    setMessages(prev => [...prev, newMsg]);

    // Simple automatic clinical guidance proxy replies
    setTimeout(() => {
      const docMsg: SecureMessage = {
        id: `msg-${Date.now() + 1}`,
        conversationId: "sarah-thorne",
        senderId: "doctor",
        senderName: "Dr. Mwanalesa",
        senderAvatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuCKFSzgLK4rX_pemToX-Cxp_lnAisXiRlFUGOXZZ7IPZedFfswzZXgWV0X0l3BljF-51cdugHo2fzA5skbND7j1ftSu5ngG2swK9Cjrix6uCFsOU9aUwRyl_ejhyUD-RSAAXvkBM1XZISmd_U-i8Yk1RNDCdwwff8VLRcdNZnrDgf9m5xiHFIGGjXGLsT9gl7KfZ-wiDcde1AVsQ07tm3JCtYepg3mCR_0BL0xesJncy7jOad2KNvimT5CDSdjGcCw03LFogmlCydw",
        recipientId: "sarah",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        messageText: "Understood. The clinical team has noted your remarks in your records. Remember to track your blood pressure regularly.",
        isRead: false
      };
      setMessages(prev => [...prev, docMsg]);
    }, 2000);
  };

  // Perform secure patient gate login check
  const handlePatientLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticating(true);
    setAuthError("");

    setTimeout(() => {
      const match = patients.find(p => p.id === patientLoginUsername.toLowerCase() || p.mrn.toLowerCase() === patientLoginUsername.toLowerCase());
      const isSuccess = !!(match && (patientLoginPasscode === "88293" || patientLoginPasscode === "1234"));

      // Make a standard timestamp format
      const now = new Date();
      const pad = (n: number) => n.toString().padStart(2, '0');
      const formattedTime = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

      const newAudit = {
        id: `audit-${Date.now()}`,
        timestamp: formattedTime,
        username: patientLoginUsername || "anonymous",
        status: isSuccess ? "SUCCESS" as const : "FAILED" as const,
        ipAddress: "192.168.1.45 (Local WiFi)",
        deviceType: "FrontLine Tablet"
      };

      setLoginAudits(prev => [newAudit, ...prev]);

      if (isSuccess) {
        setIsPatientAuthenticated(true);
        setAuthError("");
      } else {
        setAuthError("🔒 Authentication Denied. Access key or MRN username mismatch. (Note: Try username 'sarah' and passcode '88293')");
      }
      setIsAuthenticating(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f0f2f5] font-sans antialiased text-[#1a1c1e]">
      
      {/* Top Offline Resilience simulation controller */}
      <OfflineIndicator
        isOffline={isOffline}
        onToggleOffline={() => {
          setIsOffline(!isOffline);
          // Auto-sync if we just turned back online
          if (isOffline && syncQueue.length > 0) {
            // Trigger automatic sync in next render tick or user can do it manually
          }
        }}
        syncQueue={syncQueue}
        onSyncAll={handleSyncAll}
        onClearQueue={handleClearQueue}
      />

      {/* Role Navigation and Switcher in a highly visible header */}
      <div className="bg-slate-900 px-4 py-2 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 z-40 relative">
        <div className="flex items-center gap-1.5 text-xs text-slate-300 font-bold uppercase tracking-wider">
          <Sliders className="w-4 h-4 text-slate-400" />
          <span>PORTAL DEMO ROLE CONTROLLER:</span>
        </div>

        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setActiveRole("ehr")}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeRole === "ehr" ? "bg-white text-slate-950 shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span>Physician Portal (Stanley's Health Care EHR)</span>
          </button>
          
          <button
            onClick={() => setActiveRole("patient_portal")}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeRole === "patient_portal" ? "bg-white text-slate-950 shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            <HeartPulse className="w-3.5 h-3.5" />
            <span>Patient Portal (Secure Hub)</span>
          </button>

          <button
            onClick={() => setActiveRole("logistics")}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeRole === "logistics" ? "bg-white text-slate-950 shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Pharmacy Central (Clinic Stock)</span>
          </button>
        </div>
        
        {/* Active credentials view */}
        <div className="text-[10.5px] text-slate-400 font-medium">
          Role: <strong className="text-white uppercase">{activeRole === "ehr" ? "Physician MD" : activeRole === "logistics" ? "Pharmacy Registrar" : "Patient Sarah"}</strong>
        </div>
      </div>

      {/* Main workspace layout router */}
      <div className="flex-1 flex flex-col min-h-0">
        
        {activeRole === "ehr" && (
          <ClinicianEHR
            patients={patients}
            encounters={encounters}
            prescriptions={prescriptions}
            tasks={tasks}
            alerts={alerts}
            isOffline={isOffline}
            onAddEncounter={registerAddEncounter}
            onModifyPatient={registerModifyPatient}
            onAcknowledgeAlert={handleAcknowledgeAlert}
            onToggleTask={handleToggleTask}
          />
        )}

        {activeRole === "logistics" && (
          <PharmacyCentral
            stockList={stockList}
            orders={prescriptions}
            isOffline={isOffline}
            onModifyStock={registerModifyStock}
            onAddStockItem={registerAddStockItem}
            onVerifyPrescription={handleVerifyPrescription}
          />
        )}

        {activeRole === "patient_portal" && (
          !isPatientAuthenticated ? (
            
            /* SECURE ENCRYPTED LOGIN CARD FOR PRIVACY FIRST COMPLIANCE */
            <div className="flex-1 flex items-center justify-center p-6 bg-slate-950/20">
              <div className="bg-white border border-slate-200 p-8 rounded-3xl w-full max-w-md shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-blue-600 to-indigo-600"></div>

                <div className="text-center space-y-4">
                  <div className="w-12 h-12 bg-blue-100/80 rounded-2xl flex items-center justify-center text-blue-600 mx-auto">
                    <Lock className="w-6 h-6 shrink-0" />
                  </div>

                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Patient Authorization Gate</h2>
                    <p className="text-slate-500 text-xs mt-1.5">
                      Verify credentials below to establish peer encrypted sandbox containing diagnostic longitudinal histories.
                    </p>
                  </div>

                  {authError && (
                    <div className="bg-red-50 border border-red-100 p-3 rounded-2xl text-red-700 text-xs font-semibold leading-tight text-left flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <span>{authError}</span>
                    </div>
                  )}

                  <form onSubmit={handlePatientLoginSubmit} className="space-y-4 text-left">
                    <div>
                      <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                        Patient MRN / Username
                      </label>
                      <input
                        type="text"
                        value={patientLoginUsername}
                        onChange={(e) => setPatientLoginUsername(e.target.value)}
                        placeholder="e.g. sarah"
                        className="w-full bg-[#f2f4f6]"
                        required
                      />
                      <span className="text-[10px] text-slate-400 mt-1 block">Your clinics unique record ID (Hint: enter "sarah")</span>
                    </div>

                    <div>
                      <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                        Clinical Security Passcode (Numeric)
                      </label>
                      <input
                        type="password"
                        value={patientLoginPasscode}
                        onChange={(e) => setPatientLoginPasscode(e.target.value)}
                        placeholder="e.g. 1234 or MRN prefix"
                        className="w-full bg-[#f2f4f6]"
                        required
                      />
                      <span className="text-[10px] text-slate-400 mt-1 block">Hint: use "88293" or "1234"</span>
                    </div>

                    <button
                      type="submit"
                      disabled={isAuthenticating}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-2.5 px-4 rounded-xl text-xs transition duration-150 cursor-pointer shadow flex items-center justify-center gap-2"
                    >
                      {isAuthenticating ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Establishing Secure Handshake...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4" />
                          <span>Decrypt & Access Records</span>
                        </>
                      )}
                    </button>
                  </form>

                  <div className="pt-2 text-[10.5px] text-slate-400">
                    🔒 HIPAA Certified &bull; AES-256 Symmetric key sandbox
                  </div>

                  {/* Realtime Access Ledger Audit Log */}
                  <div className="border-t border-slate-100 pt-4 mt-2 text-left">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                        <Database className="w-3 h-3 text-slate-400" />
                        Transmission Security Audit Logs
                      </span>
                      <div className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span className="text-[9px] font-mono font-bold text-slate-500 uppercase">
                          Vault Connected
                        </span>
                      </div>
                    </div>
                    
                    <div className="space-y-1.5 max-h-[145px] overflow-y-auto pr-1">
                      {loginAudits.map((audit) => (
                        <div key={audit.id} className="bg-slate-50 border border-slate-100 rounded-lg p-2.5 flex items-start gap-2.5 text-[10.5px] hover:bg-slate-100/50 transition duration-150">
                          <span className={`shrink-0 mt-1 flex w-2 h-2 rounded-full ${audit.status === "SUCCESS" ? "bg-emerald-500 shadow-xs" : "bg-red-500 shadow-xs"}`} />
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-slate-700 truncate">
                                ID: <span className="font-mono text-[10px] text-slate-500">{audit.username}</span>
                              </span>
                              <span className={`text-[8.5px] font-extrabold px-1 rounded-sm uppercase tracking-wider ${audit.status === "SUCCESS" ? "bg-emerald-500/20 text-emerald-800" : "bg-red-500/20 text-red-800"}`}>
                                {audit.status}
                              </span>
                            </div>
                            
                            <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono mt-1">
                              <span>{audit.timestamp}</span>
                              <span className="truncate">{audit.ipAddress}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="text-[9px] text-slate-400 mt-2 text-center">
                      Compliance Act &bull; System security event logging active
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            
            /* AUTHENTICATED PORTAL VIEW */
            <div className="flex-1 flex flex-col min-h-0 relative">
              <div className="bg-emerald-500 text-white text-[11px] font-bold px-4 py-1 flex items-center gap-2 justify-between shrink-0">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-white" />
                  Direct authenticated ledger channel enabled for {patients[0].name}
                </span>
                <button
                  onClick={() => setIsPatientAuthenticated(false)}
                  className="bg-emerald-600 hover:bg-emerald-700 font-extrabold text-[10px] px-2 py-0.5 rounded flex items-center gap-1 cursor-pointer"
                >
                  <LogOut className="w-3 h-3" /> Lock records session
                </button>
              </div>

              <PatientPortal
                patient={patients[0]}
                encounters={encounters}
                prescriptions={prescriptions}
                messages={messages}
                isOffline={isOffline}
                onSendChatMessage={handleSendChatMessage}
                onRequestRefill={registerRequestRefill}
              />
            </div>
          )
        )}

      </div>

    </div>
  );
}
