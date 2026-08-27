import React, { useState, useEffect } from 'react';
import { ShoppingBag, Users, CheckCircle2, Clock, Plus, ShieldCheck, Truck } from 'lucide-react';
import { PurchaseOrder, Vendor } from '../types';
import { api } from '../services/api';

export const ProcurementSupplyWorkspace: React.FC = () => {
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'vendors'>('orders');

  const loadData = async () => {
    try {
      const [pos, vends] = await Promise.all([
        api.getPurchaseOrders(),
        api.getVendors()
      ]);
      setPurchaseOrders(pos);
      setVendors(vends);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
              Procurement & Vendor Ledger
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight mt-1">
            Procurement & Supply Chain Management
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Purchase orders, 3-way matching validation, vendor SLAs, and automated reorder triggers.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'orders' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Purchase Orders
          </button>
          <button
            onClick={() => setActiveTab('vendors')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'vendors' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Vendor Directory
          </button>
        </div>
      </div>

      {activeTab === 'orders' ? (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-cyan-400" />
            Active Purchase Orders (POs)
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                  <th className="pb-3">PO Number</th>
                  <th className="pb-3">Vendor</th>
                  <th className="pb-3">Items / Scope</th>
                  <th className="pb-3">Total Amount</th>
                  <th className="pb-3">Delivery Date</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                <tr className="text-slate-200 hover:bg-slate-850">
                  <td className="py-3 font-mono font-bold text-cyan-400">PO-2026-0911</td>
                  <td className="py-3 font-bold text-white">Pfizer Hospira Healthcare</td>
                  <td className="py-3 text-slate-300">Heparin 5000 IU/ml (50 Vials), Ceftriaxone (100 Vials)</td>
                  <td className="py-3 font-mono font-bold">₹1,75,000</td>
                  <td className="py-3 font-mono text-[11px] text-slate-400">2026-08-28</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold text-[10px]">
                      Approved & Dispatched
                    </span>
                  </td>
                </tr>
                <tr className="text-slate-200 hover:bg-slate-850">
                  <td className="py-3 font-mono font-bold text-cyan-400">PO-2026-0912</td>
                  <td className="py-3 font-bold text-white">3M Medical Solutions</td>
                  <td className="py-3 text-slate-300">N95 Respirators (200 Boxes), Surgical Drapes</td>
                  <td className="py-3 font-mono font-bold">₹92,500</td>
                  <td className="py-3 font-mono text-[11px] text-slate-400">2026-08-30</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800 font-bold text-[10px]">
                      Pending Finance Sign-Off
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { name: 'Pfizer Hospira', category: 'Critical Care Pharma', rating: 4.9, terms: 'Net 30', phone: '+91 99001 22334' },
            { name: '3M Medical Solutions', category: 'PPE & Surgical Disposables', rating: 4.8, terms: 'Net 45', phone: '+91 99001 55667' },
            { name: 'BD Medical Technologies', category: 'Diagnostic & Cannulas', rating: 4.9, terms: 'Net 30', phone: '+91 99001 88990' },
          ].map((v, i) => (
            <div key={i} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">{v.name}</span>
                <span className="text-xs font-bold text-cyan-400">⭐ {v.rating}</span>
              </div>
              <div className="text-xs text-slate-400">{v.category}</div>
              <div className="pt-2 border-t border-slate-800 text-xs text-slate-300 flex justify-between">
                <span>Terms: {v.terms}</span>
                <span>{v.phone}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
