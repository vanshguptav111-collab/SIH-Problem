"use client";

import React, { useEffect, useRef, useState } from 'react';
import { HazardZone, Vehicle, SupplyItem, Language } from '@/types';
import { TRANSLATIONS } from '@/lib/translations';
import { INITIAL_ROAD_SEGMENTS, calculateAccessibilityScore } from '@/lib/accessibilityModel';
import { Layers, Eye, RefreshCw, AlertTriangle, Truck, ShieldAlert } from 'lucide-react';
import { soundFx } from '@/lib/soundEffects';

interface LiveMapProps {
  hazards: HazardZone[];
  vehicles: Vehicle[];
  supplies: SupplyItem[];
  currentLang: Language;
  selectedVehicleId?: string | null;
  onSelectVehicle?: (vehicle: Vehicle) => void;
  selectedHazardId?: string | null;
  onSelectHazard?: (hazard: HazardZone) => void;
}

export default function LiveMap({
  hazards,
  vehicles,
  supplies,
  currentLang,
  selectedVehicleId,
  onSelectVehicle,
  selectedHazardId,
  onSelectHazard,
}: LiveMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Layer filters
  const [showLandslides, setShowLandslides] = useState(true);
  const [showFloods, setShowFloods] = useState(true);
  const [showVehicles, setShowVehicles] = useState(true);
  const [showSupplyHubs, setShowSupplyHubs] = useState(true);
  const [showRoadSegments, setShowRoadSegments] = useState(true);

  const t = TRANSLATIONS[currentLang];

  // Initialize Leaflet Map
  useEffect(() => {
    let isMounted = true;

    const initMap = async () => {
      if (typeof window === 'undefined' || !mapContainerRef.current || mapInstanceRef.current) return;

      const L = (await import('leaflet')).default;

      if (!isMounted || !mapContainerRef.current) return;

      // Center around Assam / Meghalaya / Central NER: [25.8, 92.5], Zoom: 7
      const map = L.map(mapContainerRef.current, {
        center: [25.8, 92.5],
        zoom: 7,
        zoomControl: true,
        attributionControl: false,
      });

      // Add CartoDB Dark Matter Tiles
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd',
      }).addTo(map);

      // Attribution
      L.control.attribution({ position: 'bottomright' })
        .addAttribution('&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap')
        .addTo(map);

      const markersGroup = L.layerGroup().addTo(map);
      markersGroupRef.current = markersGroup;
      mapInstanceRef.current = map;
      setMapLoaded(true);
    };

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Markers and Overlays when dependencies change
  useEffect(() => {
    if (!mapLoaded || !mapInstanceRef.current || !markersGroupRef.current) return;

    const renderLayers = async () => {
      const L = (await import('leaflet')).default;
      const markersGroup = markersGroupRef.current;
      if (!markersGroup) return;

      markersGroup.clearLayers();

      // 1. Render Road Segments with Accessibility Score colors
      if (showRoadSegments) {
        INITIAL_ROAD_SEGMENTS.forEach((seg) => {
          const segScore = calculateAccessibilityScore({
            terrainType: seg.terrainType,
            forecastRainfallMm: seg.forecastRainfallMm,
            unresolvedIncidents: seg.unresolvedIncidents,
            daysSinceLastIncident: seg.daysSinceLastIncident,
          });

          const polyline = L.polyline(seg.coordinates, {
            color: segScore.color,
            weight: 5,
            opacity: 0.85,
          });

          const popupContent = `
            <div style="padding: 4px; min-width: 220px; font-family: system-ui, sans-serif;">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
                <span style="font-size: 11px; font-weight: 800; color: #2dd4bf;">${seg.name}</span>
                <span style="font-size: 10px; font-weight: 800; background: ${segScore.color}25; color: ${segScore.color}; padding: 2px 6px; border-radius: 4px; border: 1px solid ${segScore.color}50;">
                  Score: ${segScore.score}
                </span>
              </div>
              <div style="font-size: 10px; color: #94a3b8; margin-bottom: 6px;">Region: ${seg.region}</div>
              <div style="background: rgba(15, 23, 42, 0.6); border-radius: 6px; padding: 6px; font-size: 10px; display: grid; grid-template-columns: 1fr 1fr; gap: 4px;">
                <div>🌧️ Rain: <strong>${seg.forecastRainfallMm} mm</strong></div>
                <div>⛰️ Terrain: <strong style="text-transform: capitalize;">${seg.terrainType.replace('_', ' ')}</strong></div>
                <div>⚠️ Incidents: <strong>${seg.unresolvedIncidents}</strong></div>
                <div>⏱️ Last Hazard: <strong>${seg.daysSinceLastIncident}d ago</strong></div>
              </div>
            </div>
          `;

          polyline.bindPopup(popupContent);
          polyline.addTo(markersGroup);
        });
      }

      // 2. Render Hazard Zones (Polygons & Pulsing circles)
      hazards.forEach((hazard) => {
        if (hazard.type === 'landslide' && !showLandslides) return;
        if (hazard.type === 'flood' && !showFloods) return;

        const isCritical = hazard.severity === 'critical';
        const color = hazard.type === 'flood' ? '#06b6d4' : isCritical ? '#f43f5e' : '#f59e0b';

        // Circle overlay representing hazard impact zone
        const circle = L.circle(hazard.coordinates, {
          radius: hazard.radius,
          color: color,
          fillColor: color,
          fillOpacity: 0.18,
          weight: 2,
          dashArray: isCritical ? '6, 6' : undefined,
        });

        // Pulsing HTML Marker
        const iconHtml = `
          <div style="position: relative; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
            <div style="position: absolute; width: 100%; height: 100%; border-radius: 50%; background: ${color}; opacity: 0.4; animation: pulse-glow 2s infinite;"></div>
            <div style="width: 24px; height: 24px; border-radius: 50%; background: #042f2e; border: 2px solid ${color}; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 10px ${color};">
              <span style="font-size: 11px; font-weight: bold; color: ${color};">${hazard.riskScore}</span>
            </div>
          </div>
        `;

        const customIcon = L.divIcon({
          html: iconHtml,
          className: 'custom-hazard-marker',
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        const marker = L.marker(hazard.coordinates, { icon: customIcon });

        // Popup with rich metrics
        const descText = hazard.description[currentLang] || hazard.description.en;
        const popupContent = `
          <div style="padding: 4px; min-width: 220px; font-family: system-ui, sans-serif;">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px;">
              <span style="font-size: 11px; font-weight: 800; text-transform: uppercase; background: ${color}22; color: ${color}; border: 1px solid ${color}44; padding: 2px 6px; border-radius: 4px;">
                ${hazard.severity.toUpperCase()} RISK (${hazard.riskScore}%)
              </span>
              <span style="font-size: 10px; color: #94a3b8;">${hazard.lastUpdated}</span>
            </div>
            <h4 style="font-size: 13px; font-weight: 700; color: #ffffff; margin: 0 0 4px 0;">${hazard.name}</h4>
            <p style="font-size: 11px; color: #cbd5e1; margin: 0 0 8px 0; line-height: 1.3;">${descText}</p>
            <div style="background: rgba(15, 23, 42, 0.6); border-radius: 6px; padding: 6px; font-size: 10px; display: grid; grid-template-columns: 1fr 1fr; gap: 4px;">
              <div>🌧️ Rain: <strong style="color: #38bdf8;">${hazard.metrics.rainfallMmPerHr} mm/h</strong></div>
              <div>📐 Slope: <strong style="color: #facc15;">${hazard.metrics.slopeGradientDeg}°</strong></div>
              <div>💧 Moisture: <strong style="color: #4ade80;">${hazard.metrics.soilMoisturePct}%</strong></div>
              <div>📊 Seismic: <strong style="color: #f87171;">${hazard.metrics.seismicActivity} Mag</strong></div>
            </div>
          </div>
        `;

        marker.bindPopup(popupContent);
        marker.on('click', () => {
          soundFx.playClick();
          onSelectHazard?.(hazard);
        });

        circle.addTo(markersGroup);
        marker.addTo(markersGroup);
      });

      // 3. Render Vehicle Convoys and Routes
      if (showVehicles) {
        vehicles.forEach((veh) => {
          const isSelected = selectedVehicleId === veh.id;
          const routeColor = veh.status === 'delayed' ? '#f59e0b' : veh.status === 'sos' ? '#f43f5e' : '#14b8a6';

          // Vehicle icon symbol
          const symbolMap: Record<string, string> = {
            medical: '🚑',
            oxygen: '🧪',
            rations: '🚛',
            rescue: '🚜',
            drone: '🛸',
          };

          const iconHtml = `
            <div style="position: relative; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; cursor: pointer;">
              <div style="position: absolute; width: 100%; height: 100%; border-radius: 50%; background: ${routeColor}; opacity: ${isSelected ? '0.7' : '0.3'}; animation: ${isSelected ? 'pulse-glow 1.2s infinite' : 'none'};"></div>
              <div style="width: 26px; height: 26px; border-radius: 50%; background: #022c22; border: 2px solid ${routeColor}; display: flex; align-items: center; justify-content: center; font-size: 13px; box-shadow: 0 0 12px ${routeColor};">
                ${symbolMap[veh.type] || '🚚'}
              </div>
            </div>
          `;

          const vehIcon = L.divIcon({
            html: iconHtml,
            className: 'custom-vehicle-marker',
            iconSize: [34, 34],
            iconAnchor: [17, 17],
          });

          const marker = L.marker(veh.currentLocation, { icon: vehIcon });

          const popupContent = `
            <div style="padding: 4px; min-width: 230px; font-family: system-ui, sans-serif;">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
                <span style="font-size: 12px; font-weight: 800; color: #2dd4bf;">${veh.callsign}</span>
                <span style="font-size: 10px; font-weight: 700; background: ${routeColor}33; color: ${routeColor}; padding: 2px 6px; border-radius: 4px;">
                  ${veh.status.toUpperCase()}
                </span>
              </div>
              <div style="font-size: 11px; color: #94a3b8; margin-bottom: 6px;">
                Cargo: <strong>${veh.type}</strong><br/>
                Status: <strong>${veh.status}</strong>
              </div>
              <div style="background: rgba(15, 23, 42, 0.6); border-radius: 6px; padding: 6px; font-size: 10px; display: grid; grid-template-columns: 1fr 1fr; gap: 4px;">
                <div>⚡ Speed: <strong>${veh.speedKmH} km/h</strong></div>
                <div>⛽ Fuel: <strong>${veh.fuelPct}%</strong></div>
                <div>⏱️ ETA: <strong>${veh.etaMinutes}m</strong></div>
                <div>📡 SatLink: <strong>${veh.satelliteSignalDb} dBm</strong></div>
              </div>
            </div>
          `;

          marker.bindPopup(popupContent);
          marker.on('click', () => {
            soundFx.playClick();
            onSelectVehicle?.(veh);
          });

          marker.addTo(markersGroup);
        });
      }

      // 4. Render Supply Hubs & Critical Hospitals
      if (showSupplyHubs) {
        supplies.forEach((sup) => {
          const isP1 = sup.priority === 'P1';
          const hubColor = isP1 ? '#f43f5e' : '#f59e0b';

          const iconHtml = `
            <div style="width: 22px; height: 22px; border-radius: 6px; background: #042f2e; border: 2px solid ${hubColor}; display: flex; align-items: center; justify-content: center; font-size: 11px; box-shadow: 0 0 8px ${hubColor}; cursor: pointer;">
              🏥
            </div>
          `;

          const hubIcon = L.divIcon({
            html: iconHtml,
            className: 'custom-hub-marker',
            iconSize: [22, 22],
            iconAnchor: [11, 11],
          });

          const marker = L.marker(sup.coordinates, { icon: hubIcon });

          const itemName = sup.itemName[currentLang] || sup.itemName.en;
          const popupContent = `
            <div style="padding: 4px; min-width: 210px; font-family: system-ui, sans-serif;">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px;">
                <span style="font-size: 10px; font-weight: 800; background: ${hubColor}22; color: ${hubColor}; padding: 1px 5px; border-radius: 4px;">
                  ${sup.priority} SHORTAGE
                </span>
                <span style="font-size: 10px; color: #f87171;">${sup.hoursUntilDepleted.toFixed(1)}h Left</span>
              </div>
              <h4 style="font-size: 12px; font-weight: 700; color: #ffffff; margin: 0 0 2px 0;">${sup.facilityName}</h4>
              <p style="font-size: 11px; color: #cbd5e1; margin: 0 0 6px 0;">Item: <strong>${itemName}</strong></p>
              <div style="font-size: 10px; color: #94a3b8;">
                Current Stock: <span style="color: #fbbf24; font-weight: bold;">${sup.currentStock} / ${sup.minimumThreshold} ${sup.unit}</span>
              </div>
            </div>
          `;

          marker.bindPopup(popupContent);
          marker.addTo(markersGroup);
        });
      }
    };

    renderLayers();
  }, [
    mapLoaded,
    hazards,
    vehicles,
    supplies,
    showLandslides,
    showFloods,
    showVehicles,
    showSupplyHubs,
    showRoadSegments,
    selectedVehicleId,
    selectedHazardId,
    currentLang,
    onSelectVehicle,
    onSelectHazard,
  ]);

  // Center map on selected vehicle if changed
  useEffect(() => {
    if (!mapLoaded || !mapInstanceRef.current || !selectedVehicleId) return;
    const veh = vehicles.find((v) => v.id === selectedVehicleId);
    if (veh) {
      mapInstanceRef.current.flyTo(veh.currentLocation, 10, { duration: 1.2 });
    }
  }, [selectedVehicleId, mapLoaded, vehicles]);

  // Reset View to full NER overview
  const handleResetView = () => {
    if (!mapInstanceRef.current) return;
    soundFx.playClick();
    mapInstanceRef.current.flyTo([25.8, 92.5], 7, { duration: 1.0 });
  };

  return (
    <div className="relative w-full h-[550px] lg:h-[650px] rounded-2xl overflow-hidden border border-teal-500/20 shadow-2xl bg-slate-950 flex flex-col group">
      
      {/* Top Map Header & Controls Overlay */}
      <div className="absolute top-3 left-3 right-3 z-[400] flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        
        {/* Title Badge */}
        <div className="pointer-events-auto flex items-center gap-2 bg-teal-950/90 backdrop-blur-md px-3.5 py-2 rounded-xl border border-teal-500/30 shadow-xl">
          <div className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </div>
          <span className="text-xs font-bold text-white tracking-wide">
            {t.liveMap}
          </span>
          <span className="text-[10px] text-teal-400 font-mono bg-teal-900/60 px-1.5 py-0.5 rounded border border-teal-700/50">
            NERVE Accessibility Layer
          </span>
        </div>

        {/* Layer Filter Toggles */}
        <div className="pointer-events-auto flex items-center flex-wrap gap-1.5 bg-teal-950/90 backdrop-blur-md p-1.5 rounded-xl border border-teal-500/30 shadow-xl">
          <button
            onClick={() => { soundFx.playClick(); setShowRoadSegments(!showRoadSegments); }}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition ${
              showRoadSegments
                ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Road Scores</span>
          </button>

          <button
            onClick={() => { soundFx.playClick(); setShowLandslides(!showLandslides); }}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition ${
              showLandslides
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <AlertTriangle size={12} className="text-rose-400" />
            <span>Landslides</span>
          </button>

          <button
            onClick={() => { soundFx.playClick(); setShowFloods(!showFloods); }}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition ${
              showFloods
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="w-2 h-2 rounded-full bg-cyan-400" />
            <span>Floods</span>
          </button>

          <button
            onClick={() => { soundFx.playClick(); setShowVehicles(!showVehicles); }}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition ${
              showVehicles
                ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Truck size={12} className="text-teal-400" />
            <span>Fleet</span>
          </button>

          <button
            onClick={() => { soundFx.playClick(); setShowSupplyHubs(!showSupplyHubs); }}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition ${
              showSupplyHubs
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="text-[10px]">🏥</span>
            <span>Relief Nodes</span>
          </button>

          <button
            onClick={handleResetView}
            title="Reset View"
            className="p-1.5 rounded-lg text-teal-300 hover:bg-teal-900/60 hover:text-white transition"
          >
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Bottom Map Legend */}
      <div className="absolute bottom-3 left-3 z-[400] bg-teal-950/90 backdrop-blur-md px-3.5 py-2 rounded-xl border border-teal-500/30 text-[10px] text-teal-200/80 flex items-center gap-4 shadow-xl pointer-events-auto">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white/40"></span>
          <span>Score ≥ 70 (Safe)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 border border-white/40"></span>
          <span>Score 40-69 (Caution)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 border border-white/40 animate-pulse"></span>
          <span>Score &lt; 40 (Critical Risk)</span>
        </div>
      </div>
    </div>
  );
}
