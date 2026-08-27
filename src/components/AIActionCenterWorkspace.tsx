import React, { useState, useEffect } from 'react';
import {
  BrainCircuit,
  Sparkles,
  Zap,
  Activity,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Send,
  Stethoscope,
  TrendingUp
} from 'lucide-react';
import { AIRecommendation, CommandStats } from '../types';
import { api } from '../services/api';

interface AIActionCenterProps {
  stats: CommandStats | null;
}

export const AIActionCenterWorkspace: React.FC<AIActionCenterProps> = ({ stats }) => {
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [nlQuery, setNlQuery] = useState('');
  const [nlLoading, setNlLoading] = useState(false);
  const [nlAnswer, setNlAnswer] = useState<string | null>(null);

  // Symptom Triage (Python Engine)
  const [symptomsInput, setSymptomsInput] = useState('Severe chest tightness, radiating left arm pain, sweating');
  const [triageResult, setTriageResult] = useState<any>(null);
  const [triageLoading, setTriageLoading] = useState(false);

  const loadData = async () => {
    try {
      const recs = await api.getAIRecommendations();
      setRecommendations(recs);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (id: number) => {
    try {
      await api.approveAIRecommendation(id);
      loadData();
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
      setNlAnswer(res.answer || res.result || 'No output received.');
    } catch (err: any) {
      setNlAnswer(`Error: ${err.message}`);
    } finally {
      setNlLoading(false);
    }
  };

  const handleRunTriage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptomsInput.trim()) return;
    setTriageLoading(true);
    try {
      const symptomsList = symptomsInput.split(',').map(s => s.trim());
      const res = await api.runSymptomTriage(symptomsList);
      setTriageResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setTriageLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
              AI-Native Hospital Operating System
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight mt-1">
            AI Operations Center & Clinical Triage Engine
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Gemini 3.7 Flash institutional intelligence paired with Python real-time clinical biomarker risk algorithms.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-950 to-blue-950 border border-cyan-500/40 text-cyan-300 text-xs font-bold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
            Active Copilot
          </span>
        </div>
      </div>

      {/* Grid: Left Gemini Institutional Query, Right Python Clinical Triage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gemini Institutional Intelligence */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4 flex flex-col">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">
              Institutional Intelligence Copilot (Gemini 3.7 Flash)
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Query across bed census, pharmacy shortages, surgery turnaround, unbilled procedures, and revenue leakages.
          </p>

          <form onSubmit={handleRunNlQuery} className="space-y-3">
            <textarea
              value={nlQuery}
              onChange={(e) => setNlQuery(e.target.value)}
              placeholder="e.g. Analyze ICU bed velocity for today, evaluate whether we need to initiate step-down discharges to accommodate pending emergency cardiac admissions."
              rows={3}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              disabled={nlLoading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold disabled:opacity-50 transition-all shadow-md"
            >
              {nlLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Execute Copilot Analysis</span>
            </button>
          </form>

          {nlAnswer && (
            <div className="p-4 rounded-xl bg-slate-950/90 border border-cyan-500/40 text-xs text-slate-300 whitespace-pre-line leading-relaxed max-h-60 overflow-y-auto">
              <div className="font-bold text-cyan-400 mb-1 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                Gemini Institutional Assessment:
              </div>
              {nlAnswer}
            </div>
          )}
        </div>

        {/* Python Clinical Triage Engine */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4 flex flex-col">
          <div className="flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">
              Python Clinical Emergency Triage Algorithm
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Automated emergency acuity scoring, department routing, and clinical rationale powered by Python backend.
          </p>

          <form onSubmit={handleRunTriage} className="space-y-3">
            <input
              type="text"
              value={symptomsInput}
              onChange={(e) => setSymptomsInput(e.target.value)}
              placeholder="Comma-separated symptoms: chest pain, shortness of breath, fever"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              disabled={triageLoading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold disabled:opacity-50 transition-all shadow-md"
            >
              {triageLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
              <span>Calculate Python Clinical Triage</span>
            </button>
          </form>

          {triageResult && (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Acuity Level:</span>
                <span
                  className="font-bold px-2.5 py-0.5 rounded text-white"
                  style={{ backgroundColor: triageResult.triage_color }}
                >
                  {triageResult.urgency}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Recommended Routing:</span>
                <span className="font-bold text-cyan-300">
                  {triageResult.recommended_departments.join(', ')}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-800 text-slate-300 leading-relaxed">
                <strong>Clinical Assessment:</strong> {triageResult.clinical_notes}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Proactive Institutional Optimization Pipeline */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <Zap className="w-4 h-4 text-cyan-400" />
          Proactive Institutional AI Action Recommendations
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recommendations.map((rec) => {
            const isApproved = rec.status === 'Approved';
            return (
              <div
                key={rec.id}
                className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">
                      {rec.category}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {(rec.confidence_score * 100).toFixed(0)}% Match
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white">{rec.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{rec.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-amber-400 font-medium">{rec.suggested_action}</span>
                  {isApproved ? (
                    <span className="flex items-center gap-1 text-xs font-bold text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approved
                    </span>
                  ) : (
                    <button
                      onClick={() => handleApprove(rec.id)}
                      className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow transition-colors"
                    >
                      Approve Action
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
