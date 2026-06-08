/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Wifi, WifiOff, CloudLightning, Database, RefreshCw, CheckCircle, ListRestart } from "lucide-react";
import { OfflineSyncQueueItem } from "../types";

interface OfflineIndicatorProps {
  isOffline: boolean;
  onToggleOffline: () => void;
  syncQueue: OfflineSyncQueueItem[];
  onSyncAll: () => void;
  onClearQueue: () => void;
}

export default function OfflineIndicator({
  isOffline,
  onToggleOffline,
  syncQueue,
  onSyncAll,
  onClearQueue
}: OfflineIndicatorProps) {
  const [showQueueDetails, setShowQueueDetails] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      onSyncAll();
      setIsSyncing(false);
    }, 1200);
  };

  return (
    <div className="bg-slate-900 text-white text-xs px-4 py-2 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 relative z-50">
      <div className="flex items-center gap-2">
        <span className="flex h-2 w-2 relative">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isOffline ? "bg-amber-400" : "bg-emerald-400"}`}></span>
          <span className={`relative inline-flex rounded-full h-2 w-2 ${isOffline ? "bg-amber-500" : "bg-emerald-500"}`}></span>
        </span>
        <span className="font-medium">
          {isOffline ? (
            <span className="text-amber-300 flex items-center gap-1">
              <WifiOff className="w-3 w-3 inline text-amber-400" /> Offline Resiliency Mode Enabled (Disconnected Clinic Tablet Simulation)
            </span>
          ) : (
            <span className="text-emerald-300 flex items-center gap-1">
              <Wifi className="w-3 h-3 inline text-emerald-400" /> Clinic Network Online (Central EHR Linked)
            </span>
          )}
        </span>
      </div>

      <div className="flex items-center gap-3">
        {syncQueue.length > 0 && (
          <button
            onClick={() => setShowQueueDetails(!showQueueDetails)}
            className="bg-amber-950/50 hover:bg-amber-900/60 text-amber-200 border border-amber-800 px-2 py-1 rounded flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Database className="w-3 h-3" />
            <span>Outbox Queue: <strong>{syncQueue.length}</strong> unsynced change(s)</span>
          </button>
        )}

        {isOffline && syncQueue.length > 0 && (
          <span className="text-slate-400 italic">Reconnect to sync changes</span>
        )}

        {!isOffline && syncQueue.length > 0 && (
          <button
            onClick={handleSync}
            disabled={isSyncing}
            className="bg-primary hover:bg-blue-700 text-white px-3 py-1 rounded font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${isSyncing ? "animate-spin" : ""}`} />
            {isSyncing ? "Syncing Delta..." : "Sync Changes Online"}
          </button>
        )}

        <button
          onClick={onToggleOffline}
          className={`px-3 py-1 rounded transition-all font-semibold outline-none cursor-pointer flex items-center gap-1 ${
            isOffline
              ? "bg-emerald-600 hover:bg-emerald-500 text-white"
              : "bg-amber-600 hover:bg-amber-500 text-white"
          }`}
        >
          {isOffline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          {isOffline ? "Go Online" : "Go Offline (Loss of Air connectivity)"}
        </button>
      </div>

      {showQueueDetails && syncQueue.length > 0 && (
        <div className="absolute right-4 top-10 w-96 bg-slate-930 border border-slate-800 rounded-lg shadow-2xl p-4 text-left text-slate-200 z-50">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
            <span className="font-bold flex items-center gap-1 text-amber-400">
              <Database className="w-4 h-4 text-amber-500" /> Unsynced delta outbox queue
            </span>
            <button
              onClick={onClearQueue}
              className="text-[10px] text-red-400 hover:text-red-300 underline cursor-pointer"
            >
              Clear Queue
            </button>
          </div>
          <div className="max-h-52 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {syncQueue.map((item) => (
              <div key={item.id} className="bg-slate-900 border border-slate-800 p-2 rounded text-[11px] flex items-start gap-2 justify-between">
                <div>
                  <div className="font-semibold text-slate-200">
                    {item.action === "CREATE_ENCOUNTER" && "📝 New Encounter Record"}
                    {item.action === "UPDATE_PATIENT" && "👤 Patient profile edited"}
                    {item.action === "REQUEST_REFILL" && "💊 Prescription refill requested"}
                    {item.action === "STOCK_OUT" && "📦 Inventory modified"}
                  </div>
                  <div className="text-slate-400 text-[10px]">
                    Payload: {JSON.stringify(item.payload).length > 60 ? `${JSON.stringify(item.payload).slice(0, 60)}...` : JSON.stringify(item.payload)}
                  </div>
                </div>
                <div className="text-[9px] text-amber-500 font-mono-data bg-amber-950/40 border border-amber-900/40 px-1 rounded shrink-0">
                  delta changes
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800 flex justify-end gap-2 text-xs">
            {isOffline ? (
              <div className="text-amber-500 font-medium text-[11px] leading-tight text-center w-full">
                ⚠️ Connect back to the secure clinic environment to safely merge patient data records.
              </div>
            ) : (
              <button
                onClick={handleSync}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-[11.5px] py-1.5 px-3 rounded font-semibold text-center flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CloudLightning className="w-3.5 h-3.5 text-yellow-300" />
                Merge Synchronized Encounters
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
