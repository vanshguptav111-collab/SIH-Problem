"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  SparklesCore 
} from "@/components/ui/sparkles";
import KineticGrid from "@/components/ui/kinetic-grid";
import Navbar from "@/components/Navbar";
import LiveMap from "@/components/LiveMap";
import RiskScoringModule from "@/components/RiskScoringModule";
import VehicleTrackingModule from "@/components/VehicleTrackingModule";
import OfflineFieldReportingModule from "@/components/OfflineFieldReportingModule";
import SupplyPriorityModule from "@/components/SupplyPriorityModule";
import EmergencyModal from "@/components/EmergencyModal";

import { 
  Language, 
  Vehicle, 
  HazardZone, 
  SupplyItem, 
  FieldReport 
} from "@/types";
import { TRANSLATIONS } from "@/lib/translations";
import { 
  INITIAL_HAZARDS, 
  INITIAL_VEHICLES, 
  INITIAL_SUPPLIES, 
  INITIAL_SYNCED_REPORTS 
} from "@/lib/mockData";
import { offlineQueue } from "@/lib/offlineQueue";
import { soundFx } from "@/lib/soundEffects";

import { 
  Lock, 
  ArrowRight, 
  Truck, 
  CloudLightning, 
  Brain, 
  Bell, 
  Radio, 
  Package, 
  ChevronRight
} from "lucide-react";

export default function Dashboard() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentTab, setCurrentTab] = useState<string>("overview");
  const [currentLang, setCurrentLang] = useState<Language>("en");
  const [isMuted, setIsMuted] = useState(false);

  // Data states
  const [hazards] = useState<HazardZone[]>(INITIAL_HAZARDS);
  const [vehicles, setVehicles] = useState<Vehicle[]>(INITIAL_VEHICLES);
  const [supplies, setSupplies] = useState<SupplyItem[]>(INITIAL_SUPPLIES);
  
  // Offline queue states
  const [isOnline, setIsOnline] = useState(true);
  const [isSimulatedOffline, setIsSimulatedOffline] = useState(false);
  const [pendingReports, setPendingReports] = useState<FieldReport[]>([]);
  const [syncedReports, setSyncedReports] = useState<FieldReport[]>(INITIAL_SYNCED_REPORTS);

  // Interactive selection & modal states
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [selectedHazardId, setSelectedHazardId] = useState<string | null>(null);
  const [isSOSOpen, setIsSOSOpen] = useState(false);
  const [isAlertsDrawerOpen, setIsAlertsDrawerOpen] = useState(false);
  const [isSimRunning, setIsSimRunning] = useState(true);

  const t = TRANSLATIONS[currentLang];

  // Initialize Language & Offline State from LocalStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedLang = localStorage.getItem("ner_logisense_lang") as Language;
      if (savedLang && ["en", "hi", "as", "bn", "mn"].includes(savedLang)) {
        setCurrentLang(savedLang);
      }
      setIsSimulatedOffline(offlineQueue.isSimulatedOffline());
      setIsOnline(offlineQueue.isOnline());
      setPendingReports(offlineQueue.getPendingReports());
      setSyncedReports(offlineQueue.getSyncedReports(INITIAL_SYNCED_REPORTS));
    }

    const unsubscribe = offlineQueue.subscribe(() => {
      setIsSimulatedOffline(offlineQueue.isSimulatedOffline());
      setIsOnline(offlineQueue.isOnline());
      setPendingReports(offlineQueue.getPendingReports());
      setSyncedReports(offlineQueue.getSyncedReports(INITIAL_SYNCED_REPORTS));
    });

    return () => unsubscribe();
  }, []);

  // Language Change Handler
  const handleLanguageChange = (lang: Language) => {
    setCurrentLang(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem("ner_logisense_lang", lang);
    }
  };

  // Toggle Simulated Network Drop
  const handleToggleOffline = () => {
    const nextState = !isSimulatedOffline;
    offlineQueue.setSimulatedOffline(nextState);
    setIsSimulatedOffline(nextState);
    setIsOnline(!nextState);
  };

  // Toggle Sound FX
  const handleToggleMute = () => {
    const nextState = !isMuted;
    setIsMuted(nextState);
    soundFx.setMuted(nextState);
  };

  // Vehicle Simulation Engine (moves vehicles along waypoint paths in real-time)
  useEffect(() => {
    if (!isSimRunning) return;

    const interval = setInterval(() => {
      setVehicles((prev) =>
        prev.map((veh) => {
          if (!veh.routePath || veh.routePath.length <= 1) return veh;

          const totalPoints = veh.routePath.length;
          const nextIndex = (veh.currentPathIndex + 1) % totalPoints;
          const nextCoords = veh.routePath[nextIndex];

          // Decrement ETA or distance slightly
          const newEta = Math.max(5, veh.etaMinutes - 1);
          const newFuel = Math.max(15, veh.fuelPct - 0.1);

          return {
            ...veh,
            currentPathIndex: nextIndex,
            currentLocation: nextCoords,
            etaMinutes: newEta,
            fuelPct: Number(newFuel.toFixed(1)),
          };
        })
      );
    }, 4500);

    return () => clearInterval(interval);
  }, [isSimRunning]);

  // Convoy dispatch action
  const handleDispatchSupply = (supplyId: string) => {
    setSupplies((prev) =>
      prev.map((s) => (s.id === supplyId ? { ...s, status: "dispatched" } : s))
    );
  };

  // Reroute vehicle action
  const handleRerouteVehicle = (vehId: string) => {
    setVehicles((prev) =>
      prev.map((v) => (v.id === vehId ? { ...v, status: "rerouted" } : v))
    );
  };

  const criticalShortageCount = supplies.filter((s) => s.priority === "P1").length;

  return (
    <>
      {/* Login Screen Modal with Sparkles Core */}
      <AnimatePresence>
        {!isLoggedIn && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-teal-950/95 backdrop-blur-xl p-4"
          >
            <div className="bg-teal-900/50 border border-teal-500/30 p-8 rounded-3xl shadow-2xl w-full max-w-md relative overflow-hidden flex flex-col items-center">
              <div className="absolute inset-0 -z-10 opacity-70">
                <SparklesCore particleColor="#14b8a6" particleDensity={50} speed={0.4} />
              </div>

              <div className="w-16 h-16 bg-teal-500/20 text-teal-400 rounded-2xl flex items-center justify-center mb-4 border border-teal-500/40 shadow-[0_0_20px_rgba(20,184,166,0.5)]">
                <Lock size={28} />
              </div>

              <h2 className="text-2xl font-black text-white mb-1 tracking-tight">
                {t.loginTitle}
              </h2>
              <p className="text-teal-200/70 text-xs mb-6 text-center">
                {t.loginSubtitle}
              </p>

              <div className="space-y-4 w-full">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-teal-300 block mb-1">
                    {t.operatorId}
                  </label>
                  <input
                    type="text"
                    defaultValue="NER-CMD-ALPHA-01"
                    className="w-full bg-teal-950/80 border border-teal-500/40 rounded-xl px-4 py-3 text-white placeholder:text-teal-500/50 focus:outline-none focus:border-teal-400 font-mono text-sm shadow-inner"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-teal-300 block mb-1">
                    {t.passcode}
                  </label>
                  <input
                    type="password"
                    defaultValue="••••••••••••"
                    className="w-full bg-teal-950/80 border border-teal-500/40 rounded-xl px-4 py-3 text-white placeholder:text-teal-500/50 focus:outline-none focus:border-teal-400 font-mono text-sm shadow-inner"
                  />
                </div>

                <button
                  onClick={() => {
                    soundFx.playDispatchSuccess();
                    setIsLoggedIn(true);
                  }}
                  className="w-full bg-teal-500 hover:bg-teal-400 text-teal-950 font-extrabold rounded-xl px-4 py-3.5 mt-2 transition shadow-[0_0_25px_rgba(20,184,166,0.4)] flex items-center justify-center gap-2 group text-sm"
                >
                  <span>{t.enterDashboard}</span>
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Platform Application */}
      <div className={`transition-all duration-700 ${!isLoggedIn ? "blur-md scale-[0.98] opacity-20 pointer-events-none h-screen overflow-hidden" : ""}`}>
        <KineticGrid globalColor="default" className="text-gray-100 font-sans min-h-screen pb-24">
          
          {/* Top Sticky Navigation */}
          <Navbar
            currentTab={currentTab}
            onTabChange={(tab) => setCurrentTab(tab)}
            currentLang={currentLang}
            onLanguageChange={handleLanguageChange}
            isOnline={isOnline}
            isSimulatedOffline={isSimulatedOffline}
            onToggleOffline={handleToggleOffline}
            pendingReportCount={pendingReports.length}
            criticalAlertCount={criticalShortageCount}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onOpenSOS={() => setIsSOSOpen(true)}
            onOpenAlerts={() => setIsAlertsDrawerOpen(true)}
          />

          {/* Main Content Area */}
          <main className="pt-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 relative z-10">
            
            {/* TAB 1: COMMAND CENTER OVERVIEW */}
            {currentTab === "overview" && (
              <div className="space-y-8 animate-in fade-in">
                
                {/* Hero Header with Sparkles */}
                <div className="relative flex flex-col md:flex-row justify-between items-start md:items-end p-6 sm:p-8 rounded-3xl bg-teal-900/40 border border-teal-500/20 overflow-hidden shadow-2xl">
                  <div className="absolute inset-0 z-0 opacity-70">
                    <SparklesCore
                      background="transparent"
                      minSize={0.4}
                      maxSize={1.4}
                      particleDensity={45}
                      className="w-full h-full"
                      particleColor="#14b8a6"
                      speed={0.4}
                    />
                  </div>

                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                        {isOnline ? "SATLINK ONLINE" : "OFFLINE CACHE ACTIVE"}
                      </span>
                      <span className="text-xs text-teal-300/60 font-mono">
                        8 States Integrated
                      </span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight">
                      {t.commandCenter}
                    </h1>
                    <p className="text-teal-100/70 text-sm md:text-base max-w-2xl mt-2 leading-relaxed">
                      AI-based smart route intelligence, vehicle telemetry, offline field incident dispatch, and critical supply shortage matrix for the North Eastern Region.
                    </p>
                  </div>

                  <div className="mt-5 md:mt-0 flex gap-2.5 text-xs font-bold relative z-10">
                    <button 
                      onClick={() => { soundFx.playClick(); setCurrentTab("reports"); }}
                      className="bg-teal-950/80 px-4 py-2.5 rounded-xl text-white hover:bg-teal-900 transition border border-teal-500/30 flex items-center gap-2"
                    >
                      <Radio size={15} /> Field Report
                    </button>
                    <button 
                      onClick={() => { soundFx.playClick(); setCurrentTab("supply"); }}
                      className="bg-teal-500 hover:bg-teal-400 px-4 py-2.5 rounded-xl text-teal-950 transition shadow-[0_0_20px_rgba(20,184,166,0.4)] flex items-center gap-2"
                    >
                      <Package size={15} /> Essential Supplies
                    </button>
                  </div>
                </div>

                {/* 4 Core KPI Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  <MetricCard
                    title={t.activeFleetConvoys}
                    value={`${vehicles.length} Active`}
                    subtitle="5 Satellite Monitored"
                    icon={<Truck />}
                    color="teal"
                    onClick={() => setCurrentTab("fleet")}
                  />
                  <MetricCard
                    title={t.criticalHazardAlerts}
                    value={`${hazards.filter((h) => h.severity === "critical").length} Critical`}
                    subtitle="42.5° Avg Slope Stress"
                    icon={<CloudLightning />}
                    color="rose"
                    onClick={() => setCurrentTab("map")}
                  />
                  <MetricCard
                    title={t.p1ShortageFacilities}
                    value={`${criticalShortageCount} Priority`}
                    subtitle="Oxygen & Trauma Kits"
                    icon={<Package />}
                    color="amber"
                    onClick={() => setCurrentTab("supply")}
                  />
                  <MetricCard
                    title={t.aiOptimizationScore}
                    value="94.2%"
                    subtitle="Bypass Corridor Ready"
                    icon={<Brain />}
                    color="emerald"
                    onClick={() => setCurrentTab("map")}
                  />
                </div>

                {/* Main Interactive Overview Grid: Live Map + AI Intel & Dispatch */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Live Interactive Map Column */}
                  <div className="lg:col-span-2">
                    <LiveMap
                      hazards={hazards}
                      vehicles={vehicles}
                      supplies={supplies}
                      currentLang={currentLang}
                      selectedVehicleId={selectedVehicleId}
                      onSelectVehicle={(veh) => {
                        setSelectedVehicleId(veh.id);
                        setCurrentTab("fleet");
                      }}
                      selectedHazardId={selectedHazardId}
                      onSelectHazard={(haz) => {
                        setSelectedHazardId(haz.id);
                        setCurrentTab("map");
                      }}
                    />
                  </div>

                  {/* Right Column: AI Action Dispatch & Critical Alerts */}
                  <div className="space-y-6 flex flex-col justify-between">
                    
                    {/* AI Insights Engine Feed */}
                    <div className="bg-teal-950/60 backdrop-blur-md rounded-2xl p-6 border border-teal-500/20 shadow-xl flex-grow space-y-4">
                      <div className="flex items-center justify-between pb-2 border-b border-teal-900/60">
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                          <Brain size={18} className="text-amber-400" /> AI Insights Engine
                        </h3>
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      </div>

                      <div className="space-y-3">
                        <div 
                          onClick={() => setCurrentTab("map")}
                          className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/30 hover:border-amber-400/60 transition cursor-pointer space-y-1"
                        >
                          <div className="flex items-center justify-between text-[10px] font-bold text-amber-400">
                            <span>REROUTE ADVISORY</span>
                            <span className="text-slate-400">2m ago</span>
                          </div>
                          <p className="text-xs text-amber-100 font-medium">
                            NH-6 Sonapur Landslide Risk at 92%. Rerouting <strong className="text-white">OXY-CRYOGEN-09</strong> via Lumding Corridor to save 3.5 hrs.
                          </p>
                        </div>

                        <div 
                          onClick={() => setCurrentTab("supply")}
                          className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/30 hover:border-rose-400/60 transition cursor-pointer space-y-1"
                        >
                          <div className="flex items-center justify-between text-[10px] font-bold text-rose-400">
                            <span>P1 SHORTAGE ALERT</span>
                            <span className="text-slate-400">12m ago</span>
                          </div>
                          <p className="text-xs text-rose-100 font-medium">
                            Silchar Civil Hospital oxygen supply down to 4.0 hours. 1-Click dispatch available.
                          </p>
                        </div>

                        <div 
                          onClick={() => setCurrentTab("fleet")}
                          className="p-3.5 rounded-xl bg-teal-900/30 border border-teal-700/40 hover:border-teal-400/60 transition cursor-pointer space-y-1"
                        >
                          <div className="flex items-center justify-between text-[10px] font-bold text-teal-300">
                            <span>TELEMETRY UPDATE</span>
                            <span className="text-slate-400">28m ago</span>
                          </div>
                          <p className="text-xs text-teal-100 font-medium">
                            MED-CONVOY-01 maintaining 3.4°C cold-chain for 1,250kg vaccines en route to Shillong.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Quick Offline Status & Queue Summary */}
                    <div className="bg-teal-950/60 backdrop-blur-md rounded-2xl p-5 border border-teal-500/20 shadow-xl">
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Radio size={15} className="text-teal-400" />
                          Offline Field Reporting Suite
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isOnline ? "bg-emerald-950 text-emerald-300 border border-emerald-500/30" : "bg-amber-950 text-amber-300 border border-amber-500/30"
                        }`}>
                          {pendingReports.length} in Queue
                        </span>
                      </div>
                      <p className="text-xs text-teal-200/70 mb-3">
                        Works 100% offline in high mountain passes without cellular signals.
                      </p>
                      <button
                        onClick={() => setCurrentTab("reports")}
                        className="w-full py-2 rounded-xl text-xs font-bold bg-teal-800/80 hover:bg-teal-700 text-teal-100 border border-teal-500/30 transition flex items-center justify-center gap-1.5"
                      >
                        <span>Open Field Reporting Station</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>

                  </div>
                </div>

              </div>
            )}

            {/* TAB 2: LIVE GIS & RISK MAP */}
            {currentTab === "map" && (
              <div className="space-y-8 animate-in fade-in">
                <div className="space-y-6">
                  <LiveMap
                    hazards={hazards}
                    vehicles={vehicles}
                    supplies={supplies}
                    currentLang={currentLang}
                    selectedVehicleId={selectedVehicleId}
                    selectedHazardId={selectedHazardId}
                  />
                  <RiskScoringModule
                    hazards={hazards}
                    currentLang={currentLang}
                    onSelectHazard={(haz) => setSelectedHazardId(haz.id)}
                  />
                </div>
              </div>
            )}

            {/* TAB 3: VEHICLE TRACKING & FLEET TELEMETRY */}
            {currentTab === "fleet" && (
              <div className="space-y-8 animate-in fade-in">
                <VehicleTrackingModule
                  vehicles={vehicles}
                  currentLang={currentLang}
                  onFocusVehicleOnMap={(veh) => {
                    setSelectedVehicleId(veh.id);
                    setCurrentTab("map");
                  }}
                  onRerouteVehicle={handleRerouteVehicle}
                  onToggleSim={() => setIsSimRunning(!isSimRunning)}
                  isSimRunning={isSimRunning}
                />
              </div>
            )}

            {/* TAB 4: OFFLINE FIELD REPORTING */}
            {currentTab === "reports" && (
              <div className="space-y-8 animate-in fade-in">
                <OfflineFieldReportingModule
                  currentLang={currentLang}
                  isOnline={isOnline}
                  pendingReports={pendingReports}
                  syncedReports={syncedReports}
                />
              </div>
            )}

            {/* TAB 5: SUPPLY PRIORITY MATRIX */}
            {currentTab === "supply" && (
              <div className="space-y-8 animate-in fade-in">
                <SupplyPriorityModule
                  supplies={supplies}
                  currentLang={currentLang}
                  onDispatchSupply={handleDispatchSupply}
                />
              </div>
            )}

          </main>

          {/* Emergency SOS Modal */}
          <EmergencyModal
            isOpen={isSOSOpen}
            onClose={() => setIsSOSOpen(false)}
            currentLang={currentLang}
          />

          {/* Alerts Drawer / Notification Slide-over */}
          {isAlertsDrawerOpen && (
            <div className="fixed inset-0 z-[140] flex justify-end bg-black/70 backdrop-blur-sm animate-in fade-in">
              <div className="bg-teal-950 border-l border-teal-500/30 w-full max-w-md h-full p-6 shadow-2xl flex flex-col justify-between overflow-y-auto">
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-teal-800/60">
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Bell size={18} className="text-amber-400" />
                      Priority Operations Dispatch Feed
                    </h3>
                    <button
                      onClick={() => setIsAlertsDrawerOpen(false)}
                      className="text-slate-400 hover:text-white text-xs font-bold"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="space-y-3">
                    {supplies
                      .filter((s) => s.priority === "P1")
                      .map((item) => (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="px-2 py-0.2 rounded text-[9px] font-bold bg-rose-500 text-white">
                              CRITICAL SHORTAGE
                            </span>
                            <span className="text-[10px] text-rose-300 font-mono">
                              {item.hoursUntilDepleted.toFixed(1)}h reserve left
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-white">{item.facilityName}</h4>
                          <p className="text-[11px] text-rose-200/80">
                            {item.itemName[currentLang] || item.itemName.en} stock at {item.currentStock} {item.unit}.
                          </p>
                          <button
                            onClick={() => {
                              handleDispatchSupply(item.id);
                              setIsAlertsDrawerOpen(false);
                            }}
                            className="mt-2 w-full py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold transition shadow"
                          >
                            Auto-Dispatch Relief Convoy
                          </button>
                        </div>
                      ))}
                  </div>
                </div>

                <button
                  onClick={() => setIsAlertsDrawerOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-teal-900 text-teal-200 text-xs font-bold hover:bg-teal-800 transition mt-4"
                >
                  Close Notification Feed
                </button>
              </div>
            </div>
          )}

        </KineticGrid>
      </div>
    </>
  );
}

function MetricCard({
  title,
  value,
  subtitle,
  icon,
  color,
  onClick,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  color: "teal" | "amber" | "rose" | "emerald";
  onClick?: () => void;
}) {
  const colorMap = {
    teal: "text-teal-400 border-teal-500/20 bg-teal-500/10 hover:border-teal-500/50 shadow-teal-500/5",
    amber: "text-amber-400 border-amber-500/20 bg-amber-500/10 hover:border-amber-500/50 shadow-amber-500/5",
    rose: "text-rose-400 border-rose-500/20 bg-rose-500/10 hover:border-rose-500/50 shadow-rose-500/5",
    emerald: "text-emerald-400 border-emerald-500/20 bg-emerald-500/10 hover:border-emerald-500/50 shadow-emerald-500/5",
  };

  return (
    <div
      onClick={() => {
        soundFx.playClick();
        onClick?.();
      }}
      className={`bg-teal-950/60 backdrop-blur-md rounded-2xl p-5 relative overflow-hidden transition-all duration-300 border shadow-lg hover:scale-[1.02] cursor-pointer ${colorMap[color]}`}
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="text-teal-200/60 text-[11px] font-bold uppercase tracking-wider">{title}</p>
          <h3 className="text-2xl sm:text-3xl font-black text-white mt-1">{value}</h3>
          <p className="text-[11px] text-teal-400/80 mt-0.5">{subtitle}</p>
        </div>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-teal-900/60 border border-teal-500/30">
          {icon}
        </div>
      </div>
    </div>
  );
}
