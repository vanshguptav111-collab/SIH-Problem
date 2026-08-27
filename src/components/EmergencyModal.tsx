"use client";

import React, { useState, useEffect } from 'react';
import { Language } from '@/types';
import { TRANSLATIONS } from '@/lib/translations';
import { soundFx } from '@/lib/soundEffects';
import { 
  ShieldAlert, 
  PhoneCall, 
  Radio, 
  Volume2, 
  VolumeX, 
  CheckCircle2, 
  Flame, 
  Plane, 
  ShieldCheck 
} from 'lucide-react';

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLang: Language;
}

export default function EmergencyModal({
  isOpen,
  onClose,
  currentLang,
}: EmergencyModalProps) {
  const t = TRANSLATIONS[currentLang];
  const [sirenPlaying, setSirenPlaying] = useState(false);
  const [beaconTransmitted, setBeaconTransmitted] = useState(false);

  useEffect(() => {
    return () => {
      soundFx.stopSiren();
    };
  }, []);

  if (!isOpen) return null;

  const handleToggleSiren = () => {
    if (!sirenPlaying) {
      soundFx.startSiren();
      setSirenPlaying(true);
    } else {
      soundFx.stopSiren();
      setSirenPlaying(false);
    }
  };

  const handleDistressBeacon = () => {
    soundFx.playAlertBeep();
    setBeaconTransmitted(true);
    setTimeout(() => setBeaconTransmitted(false), 5000);
  };

  const handleClose = () => {
    soundFx.stopSiren();
    setSirenPlaying(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/85 backdrop-blur-xl p-4 animate-in fade-in">
      <div className="bg-teal-950/95 border-2 border-rose-500/50 rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-[0_0_50px_rgba(225,29,72,0.5)] relative overflow-hidden space-y-6">
        
        {/* Animated red header pulse */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-rose-600 via-amber-500 to-rose-600 animate-pulse" />

        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-600/30 text-rose-400 border border-rose-500/40 flex items-center justify-center shadow-[0_0_20px_rgba(225,29,72,0.4)]">
              <ShieldAlert size={26} className="animate-bounce" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide">
                {t.emergencyTitle}
              </h2>
              <p className="text-xs text-rose-200/70 mt-0.5">
                {t.emergencySubtitle}
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-white text-sm font-bold bg-teal-900/60 p-2 rounded-xl"
          >
            ✕
          </button>
        </div>

        {/* Distress Beacon Banner */}
        {beaconTransmitted && (
          <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 size={16} className="text-emerald-400" />
            <span>Tactical Distress Beacon Broadcasted to Indian Armed Forces Eastern Command &amp; NDRF.</span>
          </div>
        )}

        {/* Emergency Hotlines Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          
          <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
                <Flame size={14} className="text-rose-400" /> NDRF Quick Response
              </div>
              <div className="text-[11px] text-rose-200/60">Disaster Force Control</div>
            </div>
            <a
              href="tel:1078"
              onClick={() => soundFx.playClick()}
              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black transition shadow-md flex items-center gap-1"
            >
              <PhoneCall size={12} /> 1078
            </a>
          </div>

          <div className="p-4 rounded-2xl bg-teal-900/40 border border-teal-500/30 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
                <Plane size={14} className="text-cyan-400" /> IAF Tactical Airlift
              </div>
              <div className="text-[11px] text-teal-200/60">Medevac &amp; Air Drop</div>
            </div>
            <a
              href="tel:1077"
              onClick={() => soundFx.playClick()}
              className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-black transition shadow-md flex items-center gap-1"
            >
              <PhoneCall size={12} /> 1077
            </a>
          </div>

          <div className="p-4 rounded-2xl bg-teal-900/40 border border-teal-500/30 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-amber-400" /> NER Highway Patrol
              </div>
              <div className="text-[11px] text-teal-200/60">Transit Corridor Security</div>
            </div>
            <a
              href="tel:1073"
              onClick={() => soundFx.playClick()}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-teal-950 text-xs font-black transition shadow-md flex items-center gap-1"
            >
              <PhoneCall size={12} /> 1073
            </a>
          </div>

          <div className="p-4 rounded-2xl bg-teal-900/40 border border-teal-500/30 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
                <Radio size={14} className="text-emerald-400" /> State SDRF Command
              </div>
              <div className="text-[11px] text-teal-200/60">Inter-State Relief Network</div>
            </div>
            <a
              href="tel:1070"
              onClick={() => soundFx.playClick()}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black transition shadow-md flex items-center gap-1"
            >
              <PhoneCall size={12} /> 1070
            </a>
          </div>

        </div>

        {/* Action Controls: Siren Toggle + Distress Beacon */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={handleToggleSiren}
            className={`flex-1 py-3 rounded-2xl text-xs font-black transition flex items-center justify-center gap-2 border ${
              sirenPlaying
                ? 'bg-rose-600 text-white border-rose-400 animate-pulse shadow-[0_0_20px_rgba(225,29,72,0.6)]'
                : 'bg-teal-900/80 hover:bg-teal-800 text-teal-200 border-teal-500/30'
            }`}
          >
            {sirenPlaying ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span>{sirenPlaying ? t.stopSiren : t.triggerSiren}</span>
          </button>

          <button
            onClick={handleDistressBeacon}
            className="flex-1 py-3 rounded-2xl text-xs font-black bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white shadow-[0_0_25px_rgba(225,29,72,0.4)] transition flex items-center justify-center gap-2"
          >
            <Radio size={16} />
            <span>{t.broadcastDistress}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
