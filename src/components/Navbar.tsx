"use client";

import React, { useState } from 'react';
import { 
  Map as MapIcon, 
  Truck, 
  Radio, 
  Package, 
  LayoutDashboard, 
  ShieldAlert, 
  Wifi, 
  WifiOff, 
  Volume2, 
  VolumeX, 
  Globe, 
  ChevronDown,
  Bell
} from 'lucide-react';
import { Language } from '@/types';
import { LANGUAGES, TRANSLATIONS } from '@/lib/translations';
import { soundFx } from '@/lib/soundEffects';

interface NavbarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  isOnline: boolean;
  isSimulatedOffline: boolean;
  onToggleOffline: () => void;
  pendingReportCount: number;
  criticalAlertCount: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenSOS: () => void;
  onOpenAlerts: () => void;
}

export default function Navbar({
  currentTab,
  onTabChange,
  currentLang,
  onLanguageChange,
  isOnline,
  isSimulatedOffline,
  onToggleOffline,
  pendingReportCount,
  criticalAlertCount,
  isMuted,
  onToggleMute,
  onOpenSOS,
  onOpenAlerts,
}: NavbarProps) {
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const t = TRANSLATIONS[currentLang];

  const navTabs = [
    { id: 'overview', label: t.commandCenter, icon: LayoutDashboard },
    { id: 'map', label: t.liveMap, icon: MapIcon },
    { id: 'fleet', label: t.fleetTelemetry, icon: Truck },
    { id: 'reports', label: t.fieldReporting, icon: Radio, badge: pendingReportCount > 0 ? pendingReportCount : null },
    { id: 'supply', label: t.supplyPriority, icon: Package, alert: criticalAlertCount > 0 },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-teal-950/85 backdrop-blur-xl border-b border-teal-500/20 shadow-2xl transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          
          {/* Logo */}
          <div 
            onClick={() => { soundFx.playClick(); onTabChange('overview'); }}
            className="flex items-center gap-3 cursor-pointer group shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-teal-700 p-0.5 shadow-[0_0_15px_rgba(20,184,166,0.5)] group-hover:scale-105 transition-transform flex items-center justify-center">
              <div className="w-full h-full bg-teal-950 rounded-[10px] flex items-center justify-center">
                <MapIcon className="text-teal-400 w-5 h-5 group-hover:rotate-6 transition-transform" />
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-wider text-white">
                  NER <span className="text-teal-400 font-light">LogiSense</span>
                </span>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  AI v2.4
                </span>
              </div>
              <span className="text-[10px] text-teal-300/60 hidden sm:block">
                {t.platformSubtitle}
              </span>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <div className="hidden lg:flex items-center space-x-1 bg-teal-900/40 p-1 rounded-xl border border-teal-500/10">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    soundFx.playClick();
                    onTabChange(tab.id);
                  }}
                  className={`relative flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-teal-500 text-teal-950 shadow-[0_0_15px_rgba(20,184,166,0.4)]'
                      : 'text-teal-200/70 hover:text-white hover:bg-teal-800/40'
                  }`}
                >
                  <Icon size={15} />
                  <span>{tab.label}</span>
                  
                  {tab.badge && (
                    <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-500 text-teal-950 animate-pulse">
                      {tab.badge}
                    </span>
                  )}
                  {tab.alert && (
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping ml-1" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Control Actions & Status */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Online/Offline Network Toggle */}
            <button
              onClick={() => {
                soundFx.playClick();
                onToggleOffline();
              }}
              title={isOnline ? t.toggleOffline : t.toggleOnline}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                isOnline
                  ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30 hover:bg-emerald-900/50 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                  : 'bg-amber-950/80 text-amber-300 border-amber-500/50 hover:bg-amber-900/60 animate-pulse shadow-[0_0_15px_rgba(245,158,11,0.3)]'
              }`}
            >
              {isOnline ? (
                <>
                  <Wifi size={14} className="text-emerald-400" />
                  <span className="hidden md:inline">{t.onlineStatus}</span>
                </>
              ) : (
                <>
                  <WifiOff size={14} className="text-amber-400" />
                  <span className="hidden md:inline">{t.offlineStatus}</span>
                  {pendingReportCount > 0 && (
                    <span className="px-1 py-0.2 rounded text-[10px] bg-amber-500 text-teal-950 font-bold">
                      {pendingReportCount}
                    </span>
                  )}
                </>
              )}
            </button>

            {/* Multilingual Selector */}
            <div className="relative">
              <button
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-teal-900/60 text-teal-200 border border-teal-500/20 hover:bg-teal-800/60 hover:text-white transition"
              >
                <Globe size={14} className="text-teal-400" />
                <span className="uppercase">{currentLang}</span>
                <ChevronDown size={12} className={`transition-transform ${langDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-teal-950/95 backdrop-blur-xl border border-teal-500/30 rounded-xl shadow-2xl py-1.5 z-50">
                  <div className="px-3 py-1 text-[10px] font-bold text-teal-400 uppercase tracking-wider border-b border-teal-900/60">
                    Select Language
                  </div>
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        soundFx.playClick();
                        onLanguageChange(lang.code);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-teal-900/60 transition ${
                        currentLang === lang.code ? 'text-teal-300 font-bold bg-teal-900/40' : 'text-slate-300'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{lang.flag}</span>
                        <span>{lang.nativeName}</span>
                      </span>
                      <span className="text-[10px] text-teal-400/60 uppercase">{lang.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Sound Mute Toggle */}
            <button
              onClick={() => {
                onToggleMute();
              }}
              title={isMuted ? t.audioMuted : t.audioEnabled}
              className="p-2 rounded-lg bg-teal-900/50 text-teal-300 hover:text-white hover:bg-teal-800/60 border border-teal-500/20 transition"
            >
              {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>

            {/* Alerts Drawer Button */}
            <button
              onClick={() => {
                soundFx.playClick();
                onOpenAlerts();
              }}
              className="relative p-2 rounded-lg bg-teal-900/50 text-teal-300 hover:text-white hover:bg-teal-800/60 border border-teal-500/20 transition"
            >
              <Bell size={15} />
              {criticalAlertCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[9px] font-bold flex items-center justify-center shadow-lg animate-pulse">
                  {criticalAlertCount}
                </span>
              )}
            </button>

            {/* Emergency SOS Button */}
            <button
              onClick={() => {
                soundFx.playAlertBeep();
                onOpenSOS();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold bg-rose-600 hover:bg-rose-500 text-white border border-rose-400/40 shadow-[0_0_20px_rgba(225,29,72,0.5)] transition hover:scale-105 active:scale-95 animate-pulse"
            >
              <ShieldAlert size={15} />
              <span className="hidden sm:inline">{t.emergencySOS}</span>
            </button>
          </div>
        </div>

        {/* Mobile Tab Bar */}
        <div className="flex lg:hidden overflow-x-auto py-2 border-t border-teal-900/60 gap-1 scrollbar-none">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  soundFx.playClick();
                  onTabChange(tab.id);
                }}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap transition ${
                  isActive
                    ? 'bg-teal-500 text-teal-950 font-bold'
                    : 'text-teal-200/70 hover:bg-teal-900/40'
                }`}
              >
                <Icon size={12} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="ml-0.5 px-1 rounded text-[9px] bg-amber-500 text-teal-950 font-bold">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
