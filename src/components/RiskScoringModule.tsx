"use client";

import React, { useState } from 'react';
import { HazardZone, RouteOption, Language } from '@/types';
import { TRANSLATIONS } from '@/lib/translations';
import { PRESET_ROUTES } from '@/lib/mockData';
import { 
  calculateAccessibilityScore, 
  INITIAL_ROAD_SEGMENTS, 
  TerrainType, 
  RoadSegmentModel 
} from '@/lib/accessibilityModel';
import { soundFx } from '@/lib/soundEffects';
import { 
  AlertTriangle, 
  ShieldCheck, 
  Sliders, 
  Navigation, 
  CloudRain, 
  Mountain, 
  Droplets, 
  Activity, 
  ArrowRight,
  TrendingUp,
  MapPin,
  Clock,
  Compass,
  Calculator,
  RefreshCw,
  Layers,
  FileCode
} from 'lucide-react';

interface RiskScoringModuleProps {
  hazards: HazardZone[];
  currentLang: Language;
  onSelectHazard?: (hazard: HazardZone) => void;
  onSelectRoute?: (route: RouteOption) => void;
}

export default function RiskScoringModule({
  hazards,
  currentLang,
  onSelectHazard,
  onSelectRoute,
}: RiskScoringModuleProps) {
  const t = TRANSLATIONS[currentLang];

  // Exact Model Parameters from https://nerve-gules.vercel.app/
  const [terrainType, setTerrainType] = useState<TerrainType>('landslide_prone');
  const [forecastRainfallMm, setForecastRainfallMm] = useState<number>(65);
  const [unresolvedIncidents, setUnresolvedIncidents] = useState<number>(2);
  const [daysSinceLastIncident, setDaysSinceLastIncident] = useState<number>(3);

  // Road Segments state
  const [roadSegments, setRoadSegments] = useState<RoadSegmentModel[]>(INITIAL_ROAD_SEGMENTS);
  const [isRecalculating, setIsRecalculating] = useState<boolean>(false);

  // Compute live accessibility & risk score using the exact formula
  const modelResult = calculateAccessibilityScore({
    terrainType,
    forecastRainfallMm,
    unresolvedIncidents,
    daysSinceLastIncident,
  });

  const { score, riskScore, status, color, contributing_factors } = modelResult;

  // "Recalculate Scores" handler
  const handleRecalculateAll = () => {
    setIsRecalculating(true);
    soundFx.playClick();
    setTimeout(() => {
      setRoadSegments((prev) =>
        prev.map((seg) => {
          const res = calculateAccessibilityScore({
            terrainType: seg.terrainType,
            forecastRainfallMm: seg.forecastRainfallMm,
            unresolvedIncidents: seg.unresolvedIncidents,
            daysSinceLastIncident: seg.daysSinceLastIncident,
          });
          return {
            ...seg,
            computedScore: res.score,
            contributingFactors: res.contributing_factors,
            lastComputedAt: 'Just now',
          };
        })
      );
      setIsRecalculating(false);
      soundFx.playDispatchSuccess();
    }, 600);
  };

  // Route Inspector State
  const [selectedRouteId, setSelectedRouteId] = useState<string>(PRESET_ROUTES[0].id);
  const activeRoute = PRESET_ROUTES.find((r) => r.id === selectedRouteId) || PRESET_ROUTES[0];

  return (
    <div className="space-y-6">
      
      {/* Top Header Card */}
      <div className="bg-teal-950/70 backdrop-blur-xl rounded-2xl p-6 border border-teal-500/20 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-lg bg-teal-500/20 text-teal-400 border border-teal-500/30">
              <Calculator size={20} />
            </span>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Logistics Accessibility &amp; Risk Scoring Model
            </h2>
          </div>
          <p className="text-teal-200/70 text-sm max-w-2xl">
            Mathematical model: <code className="bg-teal-900/60 px-2 py-0.5 rounded text-teal-300 font-mono text-xs">Score = 100 - (Rainfall×0.4 + Terrain×0.3 + Incident×0.3)</code>
          </p>
        </div>

        <button
          onClick={handleRecalculateAll}
          disabled={isRecalculating}
          className="px-4 py-2.5 rounded-xl text-xs font-black bg-teal-500 hover:bg-teal-400 text-teal-950 shadow-[0_0_20px_rgba(20,184,166,0.4)] transition flex items-center gap-2"
        >
          <RefreshCw size={14} className={isRecalculating ? 'animate-spin' : ''} />
          <span>{isRecalculating ? 'Recalculating Scores…' : 'Recalculate Scores'}</span>
        </button>
      </div>

      {/* Grid: Interactive Model Controls + Live Calculated Output */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Model Input Variables */}
        <div className="lg:col-span-2 bg-teal-950/60 backdrop-blur-md rounded-2xl p-6 border border-teal-500/20 shadow-xl space-y-5">
          
          <div className="flex items-center justify-between pb-3 border-b border-teal-900/60">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sliders size={18} className="text-teal-400" />
              Scoring Model Variables
            </h3>
            <span className="text-xs text-teal-300/70 font-mono">Weight: 40% Rain / 30% Terrain / 30% Incidents</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            
            {/* Terrain Type Selection */}
            <div className="bg-teal-900/30 p-4 rounded-xl border border-teal-500/10 space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-teal-200 flex items-center gap-1.5">
                  <Mountain size={15} className="text-amber-400" /> Terrain Classification
                </span>
                <span className="text-amber-300 font-mono font-bold">
                  Weight: {terrainType === 'landslide_prone' ? '80' : terrainType === 'hilly' ? '45' : '10'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {(['plain', 'hilly', 'landslide_prone'] as TerrainType[]).map((tType) => {
                  const isSelected = terrainType === tType;
                  const labels = { plain: 'Plain (10)', hilly: 'Hilly (45)', landslide_prone: 'Landslide (80)' };
                  return (
                    <button
                      key={tType}
                      type="button"
                      onClick={() => {
                        soundFx.playClick();
                        setTerrainType(tType);
                      }}
                      className={`py-2 rounded-lg text-[11px] font-bold border transition ${
                        isSelected
                          ? 'bg-amber-500 text-teal-950 border-amber-400 shadow'
                          : 'bg-teal-950/60 text-teal-300/70 border-teal-800/40 hover:bg-teal-800/40'
                      }`}
                    >
                      {labels[tType]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Forecast Rainfall (mm) */}
            <div className="bg-teal-900/30 p-4 rounded-xl border border-teal-500/10 space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-teal-200 flex items-center gap-1.5">
                  <CloudRain size={15} className="text-cyan-400" /> Forecast Rainfall
                </span>
                <span className="text-cyan-300 font-mono font-bold">{forecastRainfallMm} mm</span>
              </div>
              <input
                type="range"
                min="0"
                max="120"
                value={forecastRainfallMm}
                onChange={(e) => {
                  setForecastRainfallMm(Number(e.target.value));
                  soundFx.playClick();
                }}
                className="w-full accent-cyan-400 bg-teal-950 rounded-lg cursor-pointer h-2"
              />
              <div className="flex justify-between text-[10px] text-teal-300/50">
                <span>0 mm (Factor: 0)</span>
                <span>50 mm (Factor: 50)</span>
                <span>100+ mm (Factor: 100)</span>
              </div>
            </div>

            {/* Unresolved Incidents on Road */}
            <div className="bg-teal-900/30 p-4 rounded-xl border border-teal-500/10 space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-teal-200 flex items-center gap-1.5">
                  <AlertTriangle size={15} className="text-rose-400" /> Unresolved Incidents
                </span>
                <span className="text-rose-300 font-mono font-bold">{unresolvedIncidents} active</span>
              </div>
              <input
                type="range"
                min="0"
                max="5"
                value={unresolvedIncidents}
                onChange={(e) => {
                  setUnresolvedIncidents(Number(e.target.value));
                  soundFx.playClick();
                }}
                className="w-full accent-rose-400 bg-teal-950 rounded-lg cursor-pointer h-2"
              />
              <div className="flex justify-between text-[10px] text-teal-300/50">
                <span>0 (Clear road)</span>
                <span>2 (Moderate blocks)</span>
                <span>5+ (Severe disruption)</span>
              </div>
            </div>

            {/* Days Since Last Incident */}
            <div className="bg-teal-900/30 p-4 rounded-xl border border-teal-500/10 space-y-2">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-teal-200 flex items-center gap-1.5">
                  <Clock size={15} className="text-emerald-400" /> Days Since Last Incident
                </span>
                <span className="text-emerald-300 font-mono font-bold">{daysSinceLastIncident} days</span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                value={daysSinceLastIncident}
                onChange={(e) => {
                  setDaysSinceLastIncident(Number(e.target.value));
                  soundFx.playClick();
                }}
                className="w-full accent-emerald-400 bg-teal-950 rounded-lg cursor-pointer h-2"
              />
              <div className="flex justify-between text-[10px] text-teal-300/50">
                <span>0 days (Recent hazard)</span>
                <span>15 days</span>
                <span>30+ days (Stable baseline)</span>
              </div>
            </div>

          </div>
        </div>

        {/* Right 1 Col: Live Calculated Output */}
        <div className="bg-teal-950/60 backdrop-blur-md rounded-2xl p-6 border border-teal-500/20 shadow-xl flex flex-col justify-between space-y-5">
          
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                Accessibility Score
              </span>
              <span
                className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase"
                style={{
                  backgroundColor: `${color}25`,
                  color: color,
                  border: `1px solid ${color}50`,
                }}
              >
                {status === 'safe' ? 'Safe (High)' : status === 'caution' ? 'Caution (Medium)' : 'Critical (Low)'}
              </span>
            </div>

            <div className="my-3 text-center">
              <div className="text-6xl font-black tracking-tight" style={{ color: color }}>
                {score}<span className="text-2xl text-slate-400"> / 100</span>
              </div>
              <div className="text-xs text-teal-200/70 mt-1">
                Risk Hazard Index: <strong className="text-rose-400">{riskScore}%</strong>
              </div>
            </div>

            {/* Contributing Factors Math Formula Breakdown */}
            <div className="bg-teal-900/40 p-3.5 rounded-xl border border-teal-500/15 space-y-2 text-xs">
              <div className="text-[10px] uppercase font-bold text-teal-400 tracking-wider">
                Contributing Factor Penalties:
              </div>
              <div className="flex justify-between text-teal-200/80">
                <span>Rainfall (40%):</span>
                <span className="font-mono font-bold text-cyan-300">
                  -{(contributing_factors.rainfall_factor * 0.4).toFixed(1)} pts
                </span>
              </div>
              <div className="flex justify-between text-teal-200/80">
                <span>Terrain (30%):</span>
                <span className="font-mono font-bold text-amber-300">
                  -{(contributing_factors.terrain_factor * 0.3).toFixed(1)} pts
                </span>
              </div>
              <div className="flex justify-between text-teal-200/80">
                <span>Incidents (30%):</span>
                <span className="font-mono font-bold text-rose-300">
                  -{(contributing_factors.incident_factor * 0.3).toFixed(1)} pts
                </span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-teal-300/70 font-mono bg-teal-950/80 p-2.5 rounded-lg border border-teal-800/40">
            Formula: <span className="text-white">{contributing_factors.formula}</span>
          </div>

        </div>

      </div>

      {/* Road Segments Dataset Table */}
      <div className="bg-teal-950/60 backdrop-blur-md rounded-2xl p-6 border border-teal-500/20 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-teal-900/60">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Layers size={18} className="text-teal-400" />
            Road Segment Accessibility Ledger ({roadSegments.length})
          </h3>
          <span className="text-xs text-teal-400 font-mono">Dynamic Multi-Segment Feed</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {roadSegments.map((seg) => {
            const segResult = calculateAccessibilityScore({
              terrainType: seg.terrainType,
              forecastRainfallMm: seg.forecastRainfallMm,
              unresolvedIncidents: seg.unresolvedIncidents,
              daysSinceLastIncident: seg.daysSinceLastIncident,
            });

            return (
              <div
                key={seg.id}
                className="p-4 rounded-xl bg-teal-900/30 border border-teal-700/40 hover:border-teal-400/60 transition space-y-2 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold uppercase text-teal-400">
                    {seg.region}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-black uppercase"
                    style={{
                      backgroundColor: `${segResult.color}25`,
                      color: segResult.color,
                      border: `1px solid ${segResult.color}50`,
                    }}
                  >
                    Score: {segResult.score}
                  </span>
                </div>

                <h4 className="text-xs font-bold text-white leading-snug">
                  {seg.name}
                </h4>

                <div className="grid grid-cols-2 gap-2 text-[10px] text-teal-200/70 pt-1 border-t border-teal-900/60">
                  <div>Terrain: <strong className="text-white capitalize">{seg.terrainType.replace('_', ' ')}</strong></div>
                  <div>Rain: <strong className="text-cyan-300">{seg.forecastRainfallMm} mm</strong></div>
                  <div>Incidents: <strong className="text-rose-300">{seg.unresolvedIncidents}</strong></div>
                  <div>Status: <strong style={{ color: segResult.color }}>{segResult.status.toUpperCase()}</strong></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
