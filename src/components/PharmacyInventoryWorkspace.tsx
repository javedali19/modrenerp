import React, { useState, useEffect } from 'react';
import {
  Pill,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
  Plus,
  Send,
  Package,
  Layers
} from 'lucide-react';
import { InventoryItem, NurseMedicineRequest } from '../types';
import { api } from '../services/api';

export const PharmacyInventoryWorkspace: React.FC = () => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [nurseRequests, setNurseRequests] = useState<NurseMedicineRequest[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeTab, setActiveTab] = useState<'inventory' | 'nurse_requests'>('inventory');

  const loadData = async () => {
    try {
      const [inv, reqs] = await Promise.all([
        api.getInventory(),
        api.getNurseMedicineRequests()
      ]);
      setInventory(inv);
      setNurseRequests(reqs);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDispenseRequest = async (id: number) => {
    try {
      await api.dispenseNurseRequest(id);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const categories = ['All', 'Medicine', 'Surgical', 'PPE', 'Diagnostic'];
  const filteredInventory = inventory.filter((item) => {
    const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.item_code.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Pill className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
              Pharmacy & Supply Chain
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight mt-1">
            Central Pharmacy & Inventory Dispensing
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Drug batch tracking, critical shortage alarms, unit pricing, and real-time nurse medication requisitions.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('inventory')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'inventory' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Stock Ledger ({inventory.length})
          </button>
          <button
            onClick={() => setActiveTab('nurse_requests')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'nurse_requests' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Nurse Requests</span>
            {nurseRequests.filter(r => r.status === 'Pending').length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-bold">
                {nurseRequests.filter(r => r.status === 'Pending').length}
              </span>
            )}
          </button>
        </div>
      </div>

      {activeTab === 'inventory' ? (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-xl bg-slate-900 border border-slate-800">
            <div className="flex items-center gap-2 w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search drug name, batch, item code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    selectedCategory === cat ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Inventory Table */}
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="pb-3">Code</th>
                    <th className="pb-3">Drug / Consumable Name</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Quantity</th>
                    <th className="pb-3">Unit Price</th>
                    <th className="pb-3">Batch & Expiry</th>
                    <th className="pb-3">Manufacturer</th>
                    <th className="pb-3">Location</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredInventory.map((item) => {
                    const isLow = item.quantity <= item.min_threshold;
                    return (
                      <tr key={item.id} className="text-slate-200 hover:bg-slate-850">
                        <td className="py-3 font-mono text-cyan-400 font-bold">{item.item_code}</td>
                        <td className="py-3 font-bold text-white">{item.name}</td>
                        <td className="py-3">{item.category}</td>
                        <td className="py-3 font-bold">
                          <span className={isLow ? 'text-rose-400 font-extrabold flex items-center gap-1' : 'text-slate-200'}>
                            {isLow && <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />}
                            {item.quantity} units
                          </span>
                        </td>
                        <td className="py-3 font-mono">₹{item.unit_price.toFixed(2)}</td>
                        <td className="py-3 text-[11px] text-slate-400">
                          {item.batch_number} • Exp: {item.expiry_date}
                        </td>
                        <td className="py-3 text-slate-300">{item.manufacturer}</td>
                        <td className="py-3 text-slate-400 font-mono text-[11px]">{item.location}</td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              item.status === 'Critical' || isLow
                                ? 'bg-rose-950 text-rose-400 border border-rose-800'
                                : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                            }`}
                          >
                            {isLow ? 'Low Stock' : item.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Nurse Requisitions Queue */
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Package className="w-4 h-4 text-cyan-400" />
            Active Ward & ICU Nurse Medicine Requisitions
          </h3>

          <div className="space-y-3">
            {nurseRequests.map((req) => {
              const isPending = req.status === 'Pending';
              return (
                <div
                  key={req.id}
                  className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{req.medicine_name}</span>
                      <span className="text-xs text-cyan-400 font-mono">({req.dosage})</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-950 text-rose-400 border border-rose-800">
                        {req.urgency}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Patient: <strong className="text-slate-200">{req.patient_name}</strong> • Bed: {req.ward_bed}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                      Requested by Nurse: {req.nurse_name} • {req.created_at}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {isPending ? (
                      <button
                        onClick={() => handleDispenseRequest(req.id)}
                        className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-md"
                      >
                        Dispense & Handover
                      </button>
                    ) : (
                      <span className="flex items-center gap-1 text-xs font-bold text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" /> Dispensed
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
