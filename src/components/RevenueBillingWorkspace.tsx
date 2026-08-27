import React, { useState, useEffect } from 'react';
import {
  Receipt,
  DollarSign,
  CreditCard,
  Plus,
  ShieldCheck,
  CheckCircle2,
  Clock,
  FileText,
  AlertCircle
} from 'lucide-react';
import { Invoice, InsuranceClaim, User as UserType } from '../types';
import { api } from '../services/api';

export const RevenueBillingWorkspace: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [claims, setClaims] = useState<InsuranceClaim[]>([]);
  const [patients, setPatients] = useState<UserType[]>([]);
  const [activeTab, setActiveTab] = useState<'invoices' | 'insurance_claims'>('invoices');
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  // New Invoice Form
  const [invForm, setInvForm] = useState({
    patient_id: 9,
    items: [
      { description: 'Specialist Consultation - Cardiology', amount: 800 },
      { description: 'Troponin-I Lab Test', amount: 1250 }
    ],
    discount: 0,
    tax: 102.5,
    payment_method: 'Cash'
  });

  const loadData = async () => {
    try {
      const [inv, clm, pts] = await Promise.all([
        api.getInvoices(),
        api.getInsuranceClaims(),
        api.getPatients()
      ]);
      setInvoices(inv);
      setClaims(clm);
      setPatients(pts);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddItem = () => {
    setInvForm({
      ...invForm,
      items: [...invForm.items, { description: '', amount: 500 }]
    });
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const selPatient = patients.find(p => p.id === invForm.patient_id);
    const subtotal = invForm.items.reduce((acc, i) => acc + (Number(i.amount) || 0), 0);
    const total = subtotal - invForm.discount + invForm.tax;

    try {
      await api.createInvoice({
        hospital_id: 1,
        patient_id: invForm.patient_id,
        patient_name: selPatient?.name || 'Patient',
        items: invForm.items.filter(i => i.description.trim() !== ''),
        subtotal,
        discount: invForm.discount,
        tax: invForm.tax,
        total_amount: total,
        paid_amount: total,
        balance_due: 0,
        payment_status: 'Paid',
        payment_method: invForm.payment_method
      });
      setShowInvoiceModal(false);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
              Revenue Cycle & TPA Integration
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight mt-1">
            Billing, Invoicing & Insurance Claims
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Automated tariff calculation, multi-mode payment settlement, and real-time TPA cashless claim tracking.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowInvoiceModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-900/30"
          >
            <Plus className="w-4 h-4" />
            <span>Generate Patient Invoice</span>
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800 w-fit">
        <button
          onClick={() => setActiveTab('invoices')}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'invoices' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Patient Invoices ({invoices.length})
        </button>
        <button
          onClick={() => setActiveTab('insurance_claims')}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'insurance_claims' ? 'bg-slate-800 text-cyan-300' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Insurance & TPA Claims
        </button>
      </div>

      {activeTab === 'invoices' ? (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-400" />
            Patient Billing Ledger
          </h3>

          <div className="space-y-4">
            {invoices.map((inv) => (
              <div
                key={inv.id}
                className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm font-mono font-bold text-cyan-400">{inv.invoice_number}</span>
                    <div className="text-xs text-white font-bold mt-0.5">{inv.patient_name}</div>
                    <div className="text-[10px] text-slate-400">{inv.created_at} • Payment Mode: {inv.payment_method}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-extrabold text-white">₹{inv.total_amount.toLocaleString()}</div>
                    <span className="text-xs px-2.5 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold border border-emerald-800">
                      {inv.payment_status}
                    </span>
                  </div>
                </div>

                <div className="border-t border-slate-850 pt-2 text-xs space-y-1">
                  {Array.isArray(inv.items) && inv.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-slate-300">
                      <span>{item.description}</span>
                      <span>₹{item.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            TPA Pre-Authorization & Claims Pipeline
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                  <th className="pb-3">Claim #</th>
                  <th className="pb-3">Patient</th>
                  <th className="pb-3">TPA / Insurer</th>
                  <th className="pb-3">Policy Number</th>
                  <th className="pb-3">Claimed Amount</th>
                  <th className="pb-3">Approved Amount</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                <tr className="text-slate-200 hover:bg-slate-850">
                  <td className="py-3 font-mono font-bold text-cyan-400">CLM-2026-8812</td>
                  <td className="py-3 font-bold text-white">John Doe</td>
                  <td className="py-3">Star Health & Allied</td>
                  <td className="py-3 font-mono text-[11px]">POL-99201948</td>
                  <td className="py-3 font-mono">₹1,50,000</td>
                  <td className="py-3 font-mono text-emerald-400 font-bold">₹1,42,000</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold text-[10px]">
                      Approved & Settled
                    </span>
                  </td>
                </tr>
                <tr className="text-slate-200 hover:bg-slate-850">
                  <td className="py-3 font-mono font-bold text-cyan-400">CLM-2026-8813</td>
                  <td className="py-3 font-bold text-white">Robert Brown</td>
                  <td className="py-3">Care Health Insurance</td>
                  <td className="py-3 font-mono text-[11px]">POL-33019283</td>
                  <td className="py-3 font-mono">₹85,000</td>
                  <td className="py-3 font-mono text-amber-400 font-bold">Pending Review</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800 font-bold text-[10px]">
                      Under TPA Review
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invoice Generator Modal */}
      {showInvoiceModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Receipt className="w-5 h-5 text-emerald-400" />
              Generate Patient Invoice
            </h3>

            <form onSubmit={handleCreateInvoice} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Patient</label>
                <select
                  value={invForm.patient_id}
                  onChange={(e) => setInvForm({ ...invForm, patient_id: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.phone})</option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs text-slate-400">Line Items</label>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold"
                  >
                    + Add Item
                  </button>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {invForm.items.map((item, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Service / Medicine Description"
                        value={item.description}
                        onChange={(e) => {
                          const updated = [...invForm.items];
                          updated[idx].description = e.target.value;
                          setInvForm({ ...invForm, items: updated });
                        }}
                        className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                      />
                      <input
                        type="number"
                        placeholder="Amount"
                        value={item.amount}
                        onChange={(e) => {
                          const updated = [...invForm.items];
                          updated[idx].amount = parseFloat(e.target.value) || 0;
                          setInvForm({ ...invForm, items: updated });
                        }}
                        className="w-24 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Payment Method</label>
                <select
                  value={invForm.payment_method}
                  onChange={(e) => setInvForm({ ...invForm, payment_method: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white"
                >
                  <option value="Cash">Cash</option>
                  <option value="Credit / Debit Card">Credit / Debit Card</option>
                  <option value="UPI / QR Code">UPI / QR Code</option>
                  <option value="TPA Cashless Insurance">TPA Cashless Insurance</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInvoiceModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md"
                >
                  Create & Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
