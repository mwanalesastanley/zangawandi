/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Database,
  Pill,
  TrendingUp,
  Plus,
  Search,
  ShieldAlert,
  CheckCircle2,
  Trash2,
  Lock,
  RefreshCw,
  AlertCircle,
  Truck,
  Building2,
  UserCheck
} from "lucide-react";
import { MedicineStock, Prescription } from "../types";

interface PharmacyCentralProps {
  stockList: MedicineStock[];
  orders: Prescription[];
  isOffline: boolean;
  onModifyStock: (stockId: string, delta: number) => void;
  onAddStockItem: (newItem: MedicineStock) => void;
  onVerifyPrescription: (prescriptionId: string) => void;
}

export default function PharmacyCentral({
  stockList,
  orders,
  isOffline,
  onModifyStock,
  onAddStockItem,
  onVerifyPrescription
}: PharmacyCentralProps) {
  // Inventory form state
  const [showAddInventoryForm, setShowAddInventoryForm] = useState(false);
  const [invName, setInvName] = useState("");
  const [invCategory, setInvCategory] = useState("Cardiovascular");
  const [invStock, setInvStock] = useState(1000);
  const [invMinLevel, setInvMinLevel] = useState(200);
  const [invForm, setInvForm] = useState<"Tablet" | "Capsule" | "Liquid">("Tablet");
  const [invPrice, setInvPrice] = useState(0.2);

  // Search filter
  const [inventorySearch, setInventorySearch] = useState("");

  const handleAddInventory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invName) return;

    const newItem: MedicineStock = {
      id: `med-${Date.now()}`,
      name: invName,
      category: invCategory,
      stockLevel: Number(invStock),
      minLevelToAlert: Number(invMinLevel),
      dosageForm: invForm,
      unitPrice: Number(invPrice),
      expirationDate: "2028-09-30",
      locationBarcode: `A${Math.floor(Math.random() * 3) + 1}-S${Math.floor(Math.random() * 4) + 1}-B1`
    };

    onAddStockItem(newItem);
    
    // Reset Form
    setShowAddInventoryForm(false);
    setInvName("");
    setInvStock(1000);
  };

  // Critical Low Stock Checks
  const lowStockAlerts = stockList.filter(item => item.stockLevel <= item.minLevelToAlert);

  return (
    <div className="flex-1 p-6 max-w-[1400px] w-full mx-auto space-y-6 bg-slate-50 text-slate-900 text-left">
      
      {/* Header Dashboard Info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-950 tracking-tight flex items-center gap-1.5">
            <Building2 className="w-6 h-6 text-blue-600" /> Clinic Pharmacy Central
          </h1>
          <p className="text-slate-500 text-xs md:text-sm">
            Clinical internal logistics, real-time dispensing status, and offline-resilience stock ledger.
          </p>
        </div>

        <button
          onClick={() => setShowAddInventoryForm(!showAddInventoryForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 p-4 rounded-xl text-xs shadow hover:shadow-md transition-all cursor-pointer flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Restock Inventory</span>
        </button>
      </div>

      {/* Critical Stock warnings */}
      {lowStockAlerts.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-amber-800 text-xs font-bold uppercase tracking-wide">
            <ShieldAlert className="w-4 h-4 text-amber-600 animate-pulse" />
            <span>WARNING: CLINIC PHARMACY INVENTORY BREACHING SINK LEVELS</span>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px]">
            {lowStockAlerts.map(item => (
              <span key={item.id} className="bg-white border border-amber-300 rounded-lg p-2 flex items-center gap-2 shadow-xs text-slate-800">
                <Pill className="w-3.5 h-3.5 text-amber-600" />
                <span><strong>{item.name}</strong> has only <strong>{item.stockLevel} units</strong> left (Alert min: {item.minLevelToAlert})</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Inline Inventory Add Form */}
      {showAddInventoryForm && (
        <div className="bg-white border-2 border-dashed border-blue-600 p-5 rounded-2xl shadow-sm">
          <div className="flex justify-between items-center border-b border-slate-100 pb-2 mb-4">
            <h3 className="font-extrabold text-sm text-slate-900">Add Restocked Medicine to Stanley's Health Care Dispensary</h3>
            <button
              onClick={() => setShowAddInventoryForm(false)}
              className="text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
            >
              Close Form
            </button>
          </div>

          <form onSubmit={handleAddInventory} className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs font-medium">
            <div>
              <label className="block text-slate-500 mb-1">Medication Name</label>
              <input
                type="text"
                placeholder="Metformin 1000mg..."
                value={invName}
                onChange={(e) => setInvName(e.target.value)}
                className="w-full bg-[#f2f4f6]"
                required
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Stock Vol (Qty)</label>
              <input
                type="number"
                value={invStock}
                onChange={(e) => setInvStock(Number(e.target.value))}
                className="w-full bg-[#f2f4f6]"
                required
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Dispensary Alerts Threshold</label>
              <input
                type="number"
                value={invMinLevel}
                onChange={(e) => setInvMinLevel(Number(e.target.value))}
                className="w-full bg-[#f2f4f6]"
                required
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Dosage Form</label>
              <select
                value={invForm}
                onChange={(e) => setInvForm(e.target.value as any)}
                className="w-full bg-[#f2f4f6]"
              >
                <option value="Tablet">Tablet</option>
                <option value="Capsule">Capsule</option>
                <option value="Liquid">Liquid Solution</option>
              </select>
            </div>

            <div className="sm:col-span-4 flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddInventoryForm(false)}
                className="bg-white border border-slate-300 py-1.5 px-3 rounded-xl hover:bg-slate-50 cursor-pointer"
              >
                Cancel Restock
              </button>
              <button
                type="submit"
                className="bg-blue-600 text-white font-bold py-1.5 px-4 rounded-xl cursor-pointer hover:bg-blue-700"
              >
                Assemble Stock Item
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs text-left">
          <p className="text-[10px] text-slate-400 font-bold uppercase">Pending verification transmissions</p>
          <p className="text-xl font-bold mt-1 text-blue-600">
            {orders.filter(o => o.status === "Pending Pharmacy").length} refills
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs text-left">
          <p className="text-[10px] text-slate-400 font-bold uppercase">Avg dispense queue delay</p>
          <p className="text-xl font-bold mt-1 text-slate-800">4.5 minutes</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs text-left">
          <p className="text-[10px] text-slate-400 font-bold uppercase">Inventory items logged</p>
          <p className="text-xl font-bold mt-1 text-emerald-800">{stockList.length} formulas</p>
        </div>
      </div>

      {/* Action Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Column 1: Offline Stock ledger list */}
        <div className="lg:col-span-7 bg-white border border-slate-200 p-5 rounded-2.5xl shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
            <span className="font-extrabold text-sm text-slate-900 flex items-center gap-1">
              <Database className="w-4 h-4 text-blue-600" /> Internal Medicine Stock ledger
            </span>
            <div className="relative w-full max-w-xs">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search formulas or barcode..."
                value={inventorySearch}
                onChange={(e) => setInventorySearch(e.target.value)}
                className="bg-slate-100 text-xs pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 focus:ring-1 focus:ring-blue-600 outline-none w-full"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-bold bg-slate-50/50">
                  <th className="p-2.5">Stock Item Name</th>
                  <th className="p-2.5">Category Class</th>
                  <th className="p-2.5">Dosage Form</th>
                  <th className="p-2.5">In Stock Qty</th>
                  <th className="p-2.5">Unit Price</th>
                  <th className="p-2.5">Local Ledger</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stockList
                  .filter(item => item.name.toLowerCase().includes(inventorySearch.toLowerCase()) || item.category.toLowerCase().includes(inventorySearch.toLowerCase()))
                  .map(item => (
                    <tr key={item.id} className="hover:bg-slate-50 transition border-b border-slate-100">
                      <td className="p-2.5">
                        <span className="font-bold text-slate-900 block">{item.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono-data">Barcode: {item.locationBarcode}</span>
                      </td>
                      <td className="p-2.5 text-slate-700">{item.category}</td>
                      <td className="p-2.5"><span className="bg-slate-100 py-0.5 px-2 rounded-full font-medium">{item.dosageForm}</span></td>
                      <td className="p-2.5">
                        <span className={`font-mono-data font-bold ${item.stockLevel <= item.minLevelToAlert ? "text-amber-600" : "text-slate-900"}`}>
                          {item.stockLevel} units
                        </span>
                      </td>
                      <td className="p-2.5 text-slate-600 font-mono-data">${item.unitPrice.toFixed(2)}</td>
                      <td className="p-2.5">
                        {/* Adjust dispensary logs */}
                        <div className="flex gap-1">
                          <button
                            onClick={() => onModifyStock(item.id, -50)}
                            className="bg-slate-100 border border-slate-200 text-slate-800 text-[10.5px] px-1.5 py-0.5 rounded hover:bg-slate-200 cursor-pointer"
                          >
                            -50
                          </button>
                          <button
                            onClick={() => onModifyStock(item.id, 100)}
                            className="bg-slate-100 border border-slate-200 text-slate-800 text-[10.5px] px-1.5 py-0.5 rounded hover:bg-slate-200 cursor-pointer"
                          >
                            +100
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Column 2: Digital transmissions queue */}
        <div className="lg:col-span-5 bg-white border border-slate-200 p-5 rounded-2.5xl shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-2">
            <span className="font-extrabold text-sm text-slate-900 flex items-center gap-1">
              <Truck className="w-4 h-4 text-blue-600" /> E-Prescriptions verification log
            </span>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {orders.length === 0 ? (
              <p className="py-4 text-slate-500 italic text-center text-xs">
                No active orders in verification.
              </p>
            ) : (
              orders.map(order => (
                <div key={order.id} className="py-3 text-left space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-bold text-slate-900 text-sm block">{order.medicationName}</span>
                      <span className="text-[10.5px] text-slate-500">Patient: <strong>{order.patientName}</strong> · qty {order.quantity}</span>
                    </div>

                    <span className={`text-[10px] font-bold py-0.5 px-2 rounded-full border ${
                      order.status === "Pending Pharmacy"
                        ? "bg-amber-50 text-amber-800 border-amber-100 animate-pulse"
                        : order.status === "Ready for Pickup"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-100"
                        : "bg-slate-50 text-slate-500 border-slate-100"
                    }`}>
                      {order.status}
                    </span>
                  </div>

                  <div className="flex justify-between items-center bg-slate-50 p-2 rounded-xl text-[10.5px]">
                    <span className="text-slate-500">Directions: {order.schedule}</span>
                    {order.status === "Pending Pharmacy" && (
                      <button
                        onClick={() => {
                          onVerifyPrescription(order.id);
                          alert(`Dispensation log: Prescriptions verification locked for ${order.patientName}`);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-2.5 py-1 rounded-lg shadow-sm transition-colors cursor-pointer"
                      >
                        Verify & Dispense
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
