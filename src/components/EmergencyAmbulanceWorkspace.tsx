import React, { useState, useEffect } from 'react';
import {
  Truck,
  PhoneCall,
  AlertTriangle,
  MapPin,
  Clock,
  Radio,
  Plus,
  CheckCircle2,
  Navigation
} from 'lucide-react';
import { Ambulance, AmbulanceRequest } from '../types';
import { api } from '../services/api';

export const EmergencyAmbulanceWorkspace: React.FC = () => {
  const [ambulances, setAmbulances] = useState<Ambulance[]>([]);
  const [requests, setRequests] = useState<AmbulanceRequest[]>([]);
  const [selectedAmbulance, setSelectedAmbulance] = useState<Ambulance | null>(null);

  const loadData = async () => {
    try {
      const [ambs, reqs] = await Promise.all([
        api.getAmbulances(),
        api.getAmbulanceRequests()
      ]);
      setAmbulances(ambs);
      setRequests(reqs);
      if (ambs.length > 0 && !selectedAmbulance) setSelectedAmbulance(ambs[0]);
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
            <Truck className="w-4 h-4 text-rose-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-rose-400">
              Emergency Medical Services (EMS)
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight mt-1">
            Emergency Dispatch & Ambulance Fleet Telemetry
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time GPS vehicle tracking, paramedic telemetry, active SOS incident calls, and trauma ER integration.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs font-bold text-rose-400 bg-rose-950/60 px-3 py-1.5 rounded-xl border border-rose-800 animate-pulse">
            <Radio className="w-4 h-4" /> Live EMS Dispatch Active
          </span>
        </div>
      </div>

      {/* Fleet Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {ambulances.map((amb) => {
          const isAvailable = amb.status === 'Available';
          const isOnCall = amb.status === 'On-Call';

          return (
            <div
              key={amb.id}
              onClick={() => setSelectedAmbulance(amb)}
              className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                selectedAmbulance?.id === amb.id
                  ? 'bg-slate-850 border-cyan-500 shadow-lg'
                  : 'bg-slate-900 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">{amb.vehicle_number}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isOnCall
                      ? 'bg-rose-950 text-rose-400 border border-rose-800 animate-pulse'
                      : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  }`}
                >
                  {amb.status}
                </span>
              </div>

              <div className="text-xs text-cyan-400 font-medium mt-1">{amb.model}</div>

              <div className="mt-3 text-xs text-slate-300 space-y-1">
                <div>Driver: <strong className="text-slate-100">{amb.driver_name}</strong> ({amb.driver_phone})</div>
                <div>Paramedic: <strong className="text-slate-100">{amb.paramedic_name}</strong></div>
                <div className="flex items-center gap-1 text-[11px] text-slate-400 pt-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-400" />
                  <span>{amb.current_location}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Active SOS Incidents & Telemetry Map Simulation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Emergency Calls Feed */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-rose-400" />
            Active Emergency Calls & Patient Pickups
          </h3>

          <div className="space-y-3">
            {requests.map((req) => (
              <div
                key={req.id}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{req.caller_name}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-950 text-rose-400 border border-rose-800">
                    {req.urgency}
                  </span>
                </div>

                <div className="text-xs text-slate-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span>Pickup: {req.pickup_address}</span>
                </div>

                <div className="text-xs text-slate-400">
                  Condition: <strong className="text-slate-300">{req.patient_condition}</strong>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 font-mono">{req.requested_at}</span>
                  <span className="text-cyan-400 font-bold flex items-center gap-1">
                    <Navigation className="w-3.5 h-3.5" /> {req.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Fleet Route Telemetry Simulation View */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4 flex flex-col">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Navigation className="w-4 h-4 text-cyan-400" />
            Live Route Telemetry & ETA Matrix
          </h3>

          <div className="flex-1 p-6 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-mono text-cyan-400 uppercase font-bold">Active Unit</div>
              <div className="text-lg font-bold text-white">
                {selectedAmbulance?.vehicle_number || 'KA-01-HC-1002'} • Cardiac Unit
              </div>
              <div className="text-xs text-slate-400">
                Driver: {selectedAmbulance?.driver_name || 'Kiran Kumar'} | Paramedic: {selectedAmbulance?.paramedic_name || 'Paramedic Alex'}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Speed / Heading:</span>
                <strong className="text-white font-mono">54 km/h • North-East</strong>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Distance to Destination:</span>
                <strong className="text-cyan-400 font-mono">3.4 km</strong>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Estimated Arrival (ETA):</span>
                <strong className="text-emerald-400 font-mono">7 Mins (Traffic Adaptive)</strong>
              </div>
            </div>

            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div className="bg-gradient-to-r from-rose-500 to-emerald-500 h-full rounded-full w-3/4 animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
