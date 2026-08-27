import React, { useState, useEffect } from 'react';
import {
  Activity,
  Bed,
  Users,
  Scissors,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  Clock,
  Send,
  Zap,
  RefreshCw,
  HeartPulse,
  Truck
} from 'lucide-react';
import { CommandStats, WardBed, SurgicalSchedule, SystemAlert, AIRecommendation, ActiveTab } from '../types';
import { api } from '../services/api';

interface CommandCenterProps {
  stats: CommandStats | null;
  onRefresh?: () => void;
  onNavigate: (tab: ActiveTab) => void;
}

export const HospitalCommandCenter: React.FC<CommandCenterProps> = ({ stats, onRefresh, onNavigate }) => {
  const [beds, setBeds] = useState<WardBed[]>([]);
  const [surgeries, setSurgeries] = useState<SurgicalSchedule[]>([]);
  const [alerts, setAlerts] = useState<SystemAlert[]>([]);
  const [aiRecs, setAiRecs] = useState<AIRecommendation[]>([]);
  const [loading, setLoading] = useState(false);

  // Natural language query
  const [nlQuery, setNlQuery] = useState('');
  const [nlLoading, setNlLoading] = useState(false);
  const [nlAnswer, setNlAnswer] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [bedsData, surgData, alertData, recsData] = await Promise.all([
        api.getBeds(),
        api.getSurgeries(),
        api.getAlerts(),
        api.getAIRecommendations()
      ]);
      setBeds(bedsData);
      setSurgeries(surgData);
      setAlerts(alertData);
      setAiRecs(recsData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApproveRec = async (id: number) => {
    try {
      await api.approveAIRecommendation(id);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleBedStatus = async (bedId: number, newStatus: string) => {
    try {
      await api.updateBedStatus(bedId, newStatus);
      loadData();
      onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  const handleRunNlQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nlQuery.trim()) return;
    setNlLoading(true);
    setNlAnswer(null);
    try {
      const res = await api.askCommandCenterAI(nlQuery, stats);
      setNlAnswer(res.answer || res.result || 'No response received.');
    } catch (err: any) {
      setNlAnswer(`Error querying AI engine: ${err.message}`);
    } finally {
      setNlLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner / Pulse */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
              Live Python Clinical Telemetry
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight mt-1">
            Hospital Command & Operations Center
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time synchronization across 16 clinical units, ICU beds, emergency dispatch, and revenue cycles.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              loadData();
              if (onRefresh) onRefresh();
            }}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync Pulse</span>
          </button>
          <button
            onClick={() => onNavigate('ai-operations')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold shadow-lg shadow-cyan-900/30 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Operations Copilot</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Bed Occupancy */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Bed Occupancy Rate</span>
            <div className="p-2 rounded-lg bg-cyan-950/60 text-cyan-400 border border-cyan-800/40">
              <Bed className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">
              {stats ? `${stats.bed_occupancy_rate}%` : '85%'}
            </span>
            <span className="text-xs text-amber-400 font-medium">Near Capacity</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
            <span>Occupied: <strong className="text-slate-200">{stats?.occupied_beds || 5}</strong> / {stats?.total_beds || 13}</span>
            <span>ICU: <strong className="text-cyan-300">82.5%</strong></span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${stats?.bed_occupancy_rate || 85}%` }}></div>
          </div>
        </div>

        {/* Active Inpatients & OPD */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Active Inpatients / Census</span>
            <div className="p-2 rounded-lg bg-indigo-950/60 text-indigo-400 border border-indigo-800/40">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">
              {stats?.active_census ?? 3}
            </span>
            <span className="text-xs text-emerald-400 font-medium">+14 OPD Today</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
            <span>Today's Appts: <strong className="text-slate-200">{stats?.today_appointments || 4}</strong></span>
            <span>Emergency: <strong className="text-rose-400">14 min avg</strong></span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div className="bg-indigo-500 h-full rounded-full" style={{ width: '65%' }}></div>
          </div>
        </div>

        {/* Operating Theatre Utilization */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">OT Utilization</span>
            <div className="p-2 rounded-lg bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
              <Scissors className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">78.0%</span>
            <span className="text-xs text-emerald-400 font-medium">2 Active Cases</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
            <span>OT-1: <strong className="text-slate-200">Orthopedic</strong></span>
            <span>OT-3: <strong className="text-cyan-300">Cath Lab</strong></span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: '78%' }}></div>
          </div>
        </div>

        {/* Revenue Velocity & Outstanding */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Revenue Collected</span>
            <div className="p-2 rounded-lg bg-amber-950/60 text-amber-400 border border-amber-800/40">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">
              ₹{stats ? stats.total_revenue_collected.toLocaleString() : '4,725'}
            </span>
            <span className="text-xs text-slate-400 font-medium">₹{stats?.outstanding_receivables || 0} Pending</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
            <span>TPA Claims: <strong className="text-slate-200">4 Active</strong></span>
            <span>Clean Claims: <strong className="text-emerald-400">96.8%</strong></span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div className="bg-amber-500 h-full rounded-full" style={{ width: '92%' }}></div>
          </div>
        </div>
      </div>

      {/* Gemini Natural Language Operations Query Bar */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-bold text-slate-200">
            Natural Language Hospital Intelligence (Gemini 3.7 Flash)
          </h3>
        </div>
        <form onSubmit={handleRunNlQuery} className="flex gap-2">
          <input
            type="text"
            value={nlQuery}
            onChange={(e) => setNlQuery(e.target.value)}
            placeholder="Ask anything: 'What is our ICU capacity and which medications are below safety threshold?'"
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
          <button
            type="submit"
            disabled={nlLoading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold disabled:opacity-50 transition-all shadow-md shadow-cyan-900/30"
          >
            {nlLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>Analyze</span>
          </button>
        </form>

        {nlAnswer && (
          <div className="mt-4 p-4 rounded-xl bg-slate-950/80 border border-cyan-500/30 text-xs text-slate-300 whitespace-pre-line leading-relaxed">
            <div className="font-bold text-cyan-400 mb-1 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" />
              Operational Copilot Assessment:
            </div>
            {nlAnswer}
          </div>
        )}
      </div>

      {/* Split Section: Real-time Bed Matrix & Live AI Mitigation Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real-time Ward Bed Matrix (2 Cols) */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Bed className="w-4 h-4 text-cyan-400" />
                Live Ward & Bed Occupancy Matrix
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Click any bed to toggle operational status</p>
            </div>
            <div className="flex items-center gap-2 text-[10px]">
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Available
              </span>
              <span className="flex items-center gap-1 text-rose-400">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span> Occupied
              </span>
              <span className="flex items-center gap-1 text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span> Cleaning
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[360px] overflow-y-auto pr-1">
            {beds.map((bed) => {
              const isOccupied = bed.status === 'Occupied';
              const isCleaning = bed.status === 'Cleaning';
              const isMaint = bed.status === 'Maintenance';
              const isAvailable = bed.status === 'Available';

              return (
                <div
                  key={bed.id}
                  className={`p-3 rounded-xl border transition-all ${
                    isOccupied
                      ? 'bg-rose-950/20 border-rose-800/40 text-rose-300'
                      : isCleaning
                      ? 'bg-amber-950/20 border-amber-800/40 text-amber-300'
                      : isMaint
                      ? 'bg-slate-800/40 border-slate-700 text-slate-400'
                      : 'bg-emerald-950/20 border-emerald-800/40 text-emerald-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{bed.bed_number}</span>
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-900/60">
                      {bed.ward_type}
                    </span>
                  </div>
                  <div className="mt-2 text-[11px] font-medium truncate">
                    {isOccupied ? bed.patient_name || 'Inpatient' : bed.status}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{bed.floor}</div>

                  {/* Status Toggle buttons */}
                  <div className="mt-2.5 flex items-center gap-1 pt-1 border-t border-slate-800/60">
                    <button
                      onClick={() => handleBedStatus(bed.id, 'Available')}
                      className={`text-[9px] px-1.5 py-0.5 rounded ${isAvailable ? 'bg-emerald-600 text-white font-bold' : 'bg-slate-800 text-slate-400 hover:text-slate-200'}`}
                    >
                      Avail
                    </button>
                    <button
                      onClick={() => handleBedStatus(bed.id, 'Occupied')}
                      className={`text-[9px] px-1.5 py-0.5 rounded ${isOccupied ? 'bg-rose-600 text-white font-bold' : 'bg-slate-800 text-slate-400 hover:text-slate-200'}`}
                    >
                      Occ
                    </button>
                    <button
                      onClick={() => handleBedStatus(bed.id, 'Cleaning')}
                      className={`text-[9px] px-1.5 py-0.5 rounded ${isCleaning ? 'bg-amber-600 text-white font-bold' : 'bg-slate-800 text-slate-400 hover:text-slate-200'}`}
                    >
                      Clean
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Proactive AI Operational Actions (1 Col) */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Proactive AI Action Cards
            </h3>
            <span className="text-[10px] font-mono bg-cyan-950 text-cyan-400 px-2 py-0.5 rounded border border-cyan-800">
              Auto-Audit
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[360px] pr-1">
            {aiRecs.map((rec) => {
              const isApproved = rec.status === 'Approved';
              return (
                <div
                  key={rec.id}
                  className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                      {rec.category}
                    </span>
                    <span className="text-[10px] font-medium text-slate-400">
                      {(rec.confidence_score * 100).toFixed(0)}% Confidence
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-200">{rec.title}</div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{rec.description}</p>
                  <div className="pt-2 flex items-center justify-between border-t border-slate-800">
                    <span className="text-[10px] font-medium text-amber-400">{rec.suggested_action}</span>
                    {isApproved ? (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" /> Approved
                      </span>
                    ) : (
                      <button
                        onClick={() => handleApproveRec(rec.id)}
                        className="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[10px] font-bold transition-colors shadow"
                      >
                        Approve & Execute
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Surgeries & Emergency SOS Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Operating Theatre Live Schedule */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Scissors className="w-4 h-4 text-cyan-400" />
              Active OT Surgical Schedule
            </h3>
            <button
              onClick={() => onNavigate('ot-surgical')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium"
            >
              View All OT &rarr;
            </button>
          </div>

          <div className="space-y-3">
            {surgeries.map((s) => (
              <div
                key={s.id}
                className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between"
              >
                <div>
                  <div className="text-xs font-bold text-slate-200">{s.surgery_name}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Patient: <strong className="text-slate-300">{s.patient_name}</strong> • Lead: {s.lead_surgeon_name}
                  </div>
                  <div className="text-[10px] text-cyan-400 font-mono mt-1">
                    {s.theatre_number} • {s.surgery_date} {s.start_time} - {s.end_time}
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-2 py-1 rounded text-[10px] font-bold bg-cyan-950 text-cyan-400 border border-cyan-800">
                    {s.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency Alerts & Blood Requests */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              Critical Institutional Alerts
            </h3>
            <span className="text-[10px] font-mono text-rose-400 bg-rose-950/60 px-2 py-0.5 rounded border border-rose-900">
              STAT Dispatch
            </span>
          </div>

          <div className="space-y-3">
            {alerts.map((al) => (
              <div
                key={al.id}
                className="p-3.5 rounded-xl bg-slate-950 border border-rose-900/40 flex items-start gap-3"
              >
                <div className="p-2 rounded-lg bg-rose-950/60 text-rose-400 shrink-0 mt-0.5">
                  <HeartPulse className="w-4 h-4 animate-pulse" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold text-rose-200">{al.title}</div>
                    <span className="text-[10px] uppercase font-mono text-slate-400">{al.module}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{al.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
