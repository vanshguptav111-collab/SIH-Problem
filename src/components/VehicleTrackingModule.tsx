"use client";

import React, { useState } from 'react';
import { Vehicle, Language } from '@/types';
import { TRANSLATIONS } from '@/lib/translations';
import { soundFx } from '@/lib/soundEffects';
import { 
  Truck, 
  Play, 
  Pause, 
  FastForward, 
  RotateCcw, 
  ShieldAlert, 
  Fuel, 
  Gauge, 
  Thermometer, 
  Satellite, 
  Phone, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  ArrowUpRight
} from 'lucide-react';

interface VehicleTrackingProps {
  vehicles: Vehicle[];
  currentLang: Language;
  onFocusVehicleOnMap?: (vehicle: Vehicle) => void;
  onRerouteVehicle?: (vehicleId: string) => void;
  onToggleSim?: () => void;
  isSimRunning?: boolean;
}

export default function VehicleTrackingModule({
  vehicles,
  currentLang,
  onFocusVehicleOnMap,
  onRerouteVehicle,
  onToggleSim,
  isSimRunning = true,
}: VehicleTrackingProps) {
  const t = TRANSLATIONS[currentLang];
  const [selectedVehId, setSelectedVehId] = useState<string>(vehicles[0]?.id || '');
  const [simSpeed, setSimSpeed] = useState<number>(1);
  const [escortDispatchedVehs, setEscortDispatchedVehs] = useState<Record<string, boolean>>({});

  const activeVehicle = vehicles.find((v) => v.id === selectedVehId) || vehicles[0];

  const handleEscortDispatch = (vehId: string) => {
    soundFx.playDispatchSuccess();
    setEscortDispatchedVehs((prev) => ({ ...prev, [vehId]: true }));
  };

  const getStatusBadge = (status: Vehicle['status']) => {
    switch (status) {
      case 'in_transit':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1"><CheckCircle2 size={12} /> In Transit</span>;
      case 'delayed':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1"><AlertCircle size={12} /> Delayed</span>;
      case 'rerouted':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30 flex items-center gap-1"><ArrowUpRight size={12} /> Rerouted</span>;
      case 'sos':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse flex items-center gap-1"><ShieldAlert size={12} /> SOS Active</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Telemetry Header & Simulation Controls */}
      <div className="bg-teal-950/70 backdrop-blur-xl rounded-2xl p-6 border border-teal-500/20 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-lg bg-teal-500/20 text-teal-400 border border-teal-500/30">
              <Truck size={20} />
            </span>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {t.fleetTrackingTitle}
            </h2>
          </div>
          <p className="text-teal-200/70 text-sm max-w-2xl">
            Live satellite telematics, cold-chain temperature telemetry, active corridor positions, and emergency escort control.
          </p>
        </div>

        {/* Simulation Toolbar */}
        <div className="flex items-center gap-2 bg-teal-900/60 p-2 rounded-xl border border-teal-500/30 self-stretch md:self-auto justify-end">
          <button
            onClick={() => {
              soundFx.playClick();
              onToggleSim?.();
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
              isSimRunning
                ? 'bg-amber-500 hover:bg-amber-400 text-teal-950 shadow-md'
                : 'bg-emerald-500 hover:bg-emerald-400 text-teal-950 shadow-md'
            }`}
          >
            {isSimRunning ? <Pause size={14} /> : <Play size={14} />}
            <span>{isSimRunning ? t.pauseMovement : t.simulateMovement}</span>
          </button>

          <div className="flex items-center bg-teal-950/80 rounded-lg p-1 border border-teal-700/50 text-xs">
            {[1, 2, 4].map((speed) => (
              <button
                key={speed}
                onClick={() => {
                  soundFx.playClick();
                  setSimSpeed(speed);
                }}
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition ${
                  simSpeed === speed ? 'bg-teal-500 text-teal-950' : 'text-teal-300 hover:text-white'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid: Vehicle Telemetry Detail Card + Active Fleet List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Active Vehicle Detail Command Inspector */}
        {activeVehicle && (
          <div className="lg:col-span-2 bg-teal-950/60 backdrop-blur-md rounded-2xl p-6 border border-teal-500/20 shadow-xl space-y-6">
            
            {/* Header info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-teal-900/60">
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="text-xl font-extrabold text-white tracking-wide">
                    {activeVehicle.callsign}
                  </h3>
                  {getStatusBadge(activeVehicle.status)}
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-500/30">
                    {activeVehicle.priorityLevel}
                  </span>
                </div>
                <p className="text-xs text-teal-200/70 mt-1 flex items-center gap-1.5">
                  <MapPin size={13} className="text-teal-400" />
                  {activeVehicle.origin} ➔ {activeVehicle.destination}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    soundFx.playClick();
                    onFocusVehicleOnMap?.(activeVehicle);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-600 hover:bg-teal-500 text-white shadow-[0_0_10px_rgba(20,184,166,0.3)] transition flex items-center gap-1.5"
                >
                  <MapPin size={14} />
                  <span>View On Live Map</span>
                </button>
              </div>
            </div>

            {/* 4 Telemetry Gauges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              
              {/* Speed */}
              <div className="bg-teal-900/30 p-4 rounded-xl border border-teal-500/10 flex flex-col justify-between">
                <div className="flex items-center justify-between text-teal-400">
                  <span className="text-[11px] font-bold uppercase">{t.speed}</span>
                  <Gauge size={16} />
                </div>
                <div className="mt-2">
                  <div className="text-2xl font-black text-white">{activeVehicle.speedKmH} <span className="text-xs font-normal text-teal-400">km/h</span></div>
                  <div className="text-[10px] text-teal-300/60 mt-0.5">Telemetry Avg</div>
                </div>
              </div>

              {/* Fuel / Battery */}
              <div className="bg-teal-900/30 p-4 rounded-xl border border-teal-500/10 flex flex-col justify-between">
                <div className="flex items-center justify-between text-amber-400">
                  <span className="text-[11px] font-bold uppercase">{t.fuelLevel}</span>
                  <Fuel size={16} />
                </div>
                <div className="mt-2">
                  <div className="text-2xl font-black text-white">{activeVehicle.fuelPct}%</div>
                  <div className="w-full bg-teal-950 h-1.5 rounded-full overflow-hidden mt-1.5">
                    <div 
                      className={`h-full rounded-full ${activeVehicle.fuelPct < 30 ? 'bg-rose-500' : 'bg-amber-400'}`} 
                      style={{ width: `${activeVehicle.fuelPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Cold-Chain Temp / Payload Weight */}
              <div className="bg-teal-900/30 p-4 rounded-xl border border-teal-500/10 flex flex-col justify-between">
                <div className="flex items-center justify-between text-cyan-400">
                  <span className="text-[11px] font-bold uppercase">
                    {activeVehicle.cargoTempC !== undefined ? t.coldChainTemp : 'Payload Mass'}
                  </span>
                  <Thermometer size={16} />
                </div>
                <div className="mt-2">
                  <div className="text-2xl font-black text-white">
                    {activeVehicle.cargoTempC !== undefined ? `${activeVehicle.cargoTempC}°C` : `${activeVehicle.payloadWeightKg} kg`}
                  </div>
                  <div className="text-[10px] text-cyan-300/70 mt-0.5">
                    {activeVehicle.cargoTempC !== undefined ? 'Refrigeration Nominal' : 'Cargo Verified'}
                  </div>
                </div>
              </div>

              {/* Satellite Link */}
              <div className="bg-teal-900/30 p-4 rounded-xl border border-teal-500/10 flex flex-col justify-between">
                <div className="flex items-center justify-between text-emerald-400">
                  <span className="text-[11px] font-bold uppercase">{t.satelliteLink}</span>
                  <Satellite size={16} />
                </div>
                <div className="mt-2">
                  <div className="text-2xl font-black text-white">{activeVehicle.satelliteSignalDb} <span className="text-xs font-normal text-emerald-400">dBm</span></div>
                  <div className="text-[10px] text-emerald-300/70 mt-0.5">GSAT-7A Locked</div>
                </div>
              </div>

            </div>

            {/* Mission & Payload Description */}
            <div className="bg-teal-900/40 p-4 rounded-xl border border-teal-500/20 space-y-3">
              <div className="text-xs font-bold text-teal-300 uppercase tracking-wider">
                Mission Payload Manifest
              </div>
              <p className="text-sm text-slate-100 font-medium">
                {activeVehicle.payloadDescription} ({activeVehicle.payloadWeightKg.toLocaleString()} kg)
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs border-t border-teal-800/60">
                <div>
                  <span className="text-teal-400/70 block">{t.driver}:</span>
                  <span className="font-semibold text-white flex items-center gap-1">
                    {activeVehicle.driverName}
                  </span>
                </div>
                <div>
                  <span className="text-teal-400/70 block">{t.eta}:</span>
                  <span className="font-semibold text-emerald-300 flex items-center gap-1">
                    <Clock size={12} /> {activeVehicle.etaMinutes} mins remaining
                  </span>
                </div>
                <div>
                  <span className="text-teal-400/70 block">{t.distanceRemaining}:</span>
                  <span className="font-semibold text-amber-300">
                    {activeVehicle.distRemainingKm} km to drop point
                  </span>
                </div>
              </div>
            </div>

            {/* Tactical Control Action Buttons */}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => {
                  soundFx.playDispatchSuccess();
                  onRerouteVehicle?.(activeVehicle.id);
                }}
                className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold bg-teal-800/80 hover:bg-teal-700/80 text-teal-100 border border-teal-500/30 transition flex items-center justify-center gap-2"
              >
                <RotateCcw size={14} />
                <span>{t.rerouteVehicle}</span>
              </button>

              <button
                onClick={() => handleEscortDispatch(activeVehicle.id)}
                disabled={escortDispatchedVehs[activeVehicle.id]}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
                  escortDispatchedVehs[activeVehicle.id]
                    ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 cursor-default'
                    : 'bg-rose-600 hover:bg-rose-500 text-white shadow-[0_0_15px_rgba(225,29,72,0.4)]'
                }`}
              >
                <ShieldAlert size={14} />
                <span>
                  {escortDispatchedVehs[activeVehicle.id]
                    ? 'NDRF Escort Assigned & Dispatched'
                    : t.requestEscort}
                </span>
              </button>

              <a
                href={`tel:${activeVehicle.driverPhone}`}
                className="py-2.5 px-4 rounded-xl text-xs font-bold bg-teal-900 hover:bg-teal-800 text-white border border-teal-500/30 transition flex items-center justify-center gap-2"
              >
                <Phone size={14} className="text-teal-400" />
                <span>Radio Comms</span>
              </a>
            </div>

          </div>
        )}

        {/* Right: Fleet Telemetry List Selector */}
        <div className="bg-teal-950/60 backdrop-blur-md rounded-2xl p-6 border border-teal-500/20 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-teal-900/60">
            <h3 className="text-sm font-bold uppercase tracking-wider text-teal-300">
              Active Transponders ({vehicles.length})
            </h3>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          </div>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {vehicles.map((veh) => {
              const isSelected = veh.id === selectedVehId;
              return (
                <div
                  key={veh.id}
                  onClick={() => {
                    soundFx.playClick();
                    setSelectedVehId(veh.id);
                  }}
                  className={`p-3.5 rounded-xl border transition cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-teal-900/70 border-teal-400 shadow-[0_0_15px_rgba(20,184,166,0.3)]'
                      : 'bg-teal-900/30 border-teal-800/40 hover:bg-teal-800/40 hover:border-teal-700/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white font-mono flex items-center gap-1.5">
                      <Truck size={14} className="text-teal-400" />
                      {veh.callsign}
                    </span>
                    {getStatusBadge(veh.status)}
                  </div>
                  
                  <div className="text-[11px] text-teal-200/70 truncate">
                    {veh.payloadDescription}
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-teal-400/80 pt-1 border-t border-teal-900/60">
                    <span>⚡ {veh.speedKmH} km/h</span>
                    <span>⛽ {veh.fuelPct}%</span>
                    <span>⏱️ {veh.etaMinutes}m ETA</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
