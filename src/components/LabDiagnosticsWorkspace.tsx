import React, { useState, useEffect } from 'react';
import {
  FlaskConical,
  CheckCircle2,
  Clock,
  Plus,
  AlertTriangle,
  FileText,
  Search
} from 'lucide-react';
import { LabTest, User as UserType } from '../types';
import { api } from '../services/api';

export const LabDiagnosticsWorkspace: React.FC = () => {
  const [labTests, setLabTests] = useState<LabTest[]>([]);
  const [patients, setPatients] = useState<UserType[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTest, setSelectedTest] = useState<LabTest | null>(null);
  const [resultInput, setResultInput] = useState('');
  const [isAbnormal, setIsAbnormal] = useState(0);

  const loadData = async () => {
    try {
      const [tests, pts] = await Promise.all([
        api.getLabTests(),
        api.getPatients()
      ]);
      setLabTests(tests);
      setPatients(pts);
      if (tests.length > 0 && !selectedTest) setSelectedTest(tests[0]);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFinalizeReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTest) return;
    try {
      await api.completeLabTest(selectedTest.id, resultInput || 'Normal ranges confirmed by LIS auto-analyzer', isAbnormal);
      loadData();
      setResultInput('');
    } catch (e) {
      console.error(e);
    }
  };

  const categories = ['All', 'Hematology', 'Biochemistry', 'Radiology', 'Microbiology', 'Pathology'];
  const filteredTests = selectedCategory === 'All' ? labTests : labTests.filter(t => t.category === selectedCategory);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
              Diagnostic Laboratory Information System (LIS)
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight mt-1">
            Laboratory Diagnostics & Pathology
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Specimen tracking, automated biomarker analysis, critical delta checks, and electronic lab report sign-offs.
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCategory(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedCategory === c ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Left Orders, Right Report Entry */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Test Orders Queue */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md flex flex-col">
          <h3 className="text-sm font-bold text-slate-100 mb-4 flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-cyan-400" />
            Diagnostic Orders Queue ({filteredTests.length})
          </h3>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[600px] pr-1">
            {filteredTests.map((test) => {
              const isSelected = selectedTest?.id === test.id;
              const isCompleted = test.status === 'Completed';
              const isStat = test.urgency === 'STAT';

              return (
                <div
                  key={test.id}
                  onClick={() => {
                    setSelectedTest(test);
                    setResultInput(test.results || '');
                    setIsAbnormal(test.is_abnormal || 0);
                  }}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-cyan-950/30 border-cyan-500 text-slate-100 shadow-md'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-cyan-400">{test.category}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        isStat
                          ? 'bg-rose-950 text-rose-400 border border-rose-800 animate-pulse'
                          : isCompleted
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : 'bg-amber-950 text-amber-400 border border-amber-800'
                      }`}
                    >
                      {isStat ? 'STAT' : test.status}
                    </span>
                  </div>

                  <div className="text-sm font-bold text-white mt-1.5">{test.test_name}</div>
                  <div className="text-xs text-slate-400 mt-0.5">Patient: {test.patient_name}</div>

                  <div className="mt-2 text-[10px] text-slate-500 font-mono flex items-center justify-between">
                    <span>Sample: {test.sample_type || 'Blood'}</span>
                    <span>{test.ordered_at}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Lab Report Entry & Validation (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {selectedTest ? (
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div>
                  <span className="text-xs font-mono text-cyan-400 font-bold uppercase">
                    Order ID: LIS-{selectedTest.id.toString().padStart(5, '0')}
                  </span>
                  <h2 className="text-xl font-bold text-white mt-0.5">{selectedTest.test_name}</h2>
                  <div className="text-xs text-slate-400 mt-1">
                    Patient: <strong className="text-slate-200">{selectedTest.patient_name}</strong> • Ordered by: {selectedTest.doctor_name}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold px-2.5 py-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
                    {selectedTest.category}
                  </span>
                </div>
              </div>

              {/* Report Input Form */}
              <form onSubmit={handleFinalizeReport} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Laboratory Findings & Quantitative Biomarker Values
                  </label>
                  <textarea
                    value={resultInput}
                    onChange={(e) => setResultInput(e.target.value)}
                    placeholder="Enter quantitative biomarker levels, reference comparisons, differential counts..."
                    rows={4}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-white">Abnormal Biomarker Flag</div>
                    <div className="text-[11px] text-slate-400">
                      Flag if values violate institutional critical reference boundaries
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAbnormal(isAbnormal === 1 ? 0 : 1)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      isAbnormal === 1
                        ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/30'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {isAbnormal === 1 ? '⚠️ Marked Abnormal' : 'Normal Limits'}
                  </button>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-cyan-900/30 transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Finalize Diagnostic Report & Sign-Off</span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-400 text-sm bg-slate-900 rounded-2xl border border-slate-800">
              Select a diagnostic order from the queue to enter results.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
