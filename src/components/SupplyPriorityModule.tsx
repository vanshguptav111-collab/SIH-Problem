"use client";

import React, { useState } from 'react';
import { SupplyItem, Language } from '@/types';
import { TRANSLATIONS } from '@/lib/translations';
import { soundFx } from '@/lib/soundEffects';
import { 
  Package, 
  AlertTriangle, 
  Clock, 
  Send, 
  Radio, 
  CheckCircle2, 
  Filter, 
  Sparkles, 
  TrendingDown, 
  Building2,
  Copy,
  Check
} from 'lucide-react';

interface SupplyPriorityProps {
  supplies: SupplyItem[];
  currentLang: Language;
  onDispatchSupply?: (supplyId: string) => void;
}

export default function SupplyPriorityModule({
  supplies,
  currentLang,
  onDispatchSupply,
}: SupplyPriorityProps) {
  const t = TRANSLATIONS[currentLang];
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [dispatchedIds, setDispatchedIds] = useState<Record<string, boolean>>({});
  const [broadcastModalItem, setBroadcastModalItem] = useState<SupplyItem | null>(null);
  const [copiedBroadcast, setCopiedBroadcast] = useState(false);

  const filteredSupplies = supplies.filter((s) => {
    if (filterCategory === 'all') return true;
    return s.itemCategory === filterCategory;
  });

  const handleDispatch = (item: SupplyItem) => {
    soundFx.playDispatchSuccess();
    setDispatchedIds((prev) => ({ ...prev, [item.id]: true }));
    onDispatchSupply?.(item.id);
  };

  const handleCopyBroadcast = (text: string) => {
    soundFx.playClick();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedBroadcast(true);
      setTimeout(() => setCopiedBroadcast(false), 2500);
    }
  };

  const categories = [
    { id: 'all', label: 'All Supplies' },
    { id: 'oxygen', label: 'Medical Oxygen' },
    { id: 'trauma_kit', label: 'Trauma & Blood' },
    { id: 'water', label: 'Clean Water' },
    { id: 'medicine', label: 'Vaccines/Cold-Chain' },
    { id: 'food', label: 'Rations' },
    { id: 'generator', label: 'Generators/Fuel' },
  ];

  return (
    <div className="space-y-6">
      
      {/* Top Header Card */}
      <div className="bg-teal-950/70 backdrop-blur-xl rounded-2xl p-6 border border-teal-500/20 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <Package size={20} />
            </span>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {t.supplyMatrixTitle}
            </h2>
          </div>
          <p className="text-teal-200/70 text-sm max-w-2xl">
            {t.supplyMatrixSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-rose-950/70 border border-rose-500/30 text-right">
            <div className="text-[10px] uppercase font-bold text-rose-400">P1 Critical Shortages</div>
            <div className="text-xl font-extrabold text-white">
              {supplies.filter((s) => s.priority === 'P1').length} Facilities
            </div>
          </div>
        </div>
      </div>

      {/* Filter Category Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <Filter size={15} className="text-teal-400 shrink-0 mr-1" />
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              soundFx.playClick();
              setFilterCategory(cat.id);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition border ${
              filterCategory === cat.id
                ? 'bg-teal-500 text-teal-950 border-teal-400 shadow-[0_0_12px_rgba(20,184,166,0.3)]'
                : 'bg-teal-900/40 text-teal-200/80 border-teal-700/40 hover:bg-teal-800/40'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Supply Matrix Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredSupplies.map((item) => {
          const isDispatched = dispatchedIds[item.id] || item.status === 'dispatched';
          const isP1 = item.priority === 'P1';
          const itemName = item.itemName[currentLang] || item.itemName.en;

          return (
            <div
              key={item.id}
              className={`rounded-2xl p-5 border backdrop-blur-md shadow-xl flex flex-col justify-between transition group ${
                isP1
                  ? 'bg-rose-950/30 border-rose-500/30 hover:border-rose-400/60'
                  : 'bg-teal-950/60 border-teal-500/20 hover:border-teal-400/50'
              }`}
            >
              <div>
                {/* Header Badge */}
                <div className="flex items-center justify-between mb-3">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                    isP1
                      ? 'bg-rose-500 text-white shadow-[0_0_10px_rgba(244,63,94,0.5)]'
                      : 'bg-amber-500 text-teal-950'
                  }`}>
                    {item.priority} PRIORITY
                  </span>

                  <div className="flex items-center gap-1 text-xs font-mono font-bold text-rose-400 bg-rose-950/80 px-2 py-0.5 rounded border border-rose-500/30">
                    <Clock size={12} />
                    <span>{item.hoursUntilDepleted.toFixed(1)}h Left</span>
                  </div>
                </div>

                {/* Facility Name & Location */}
                <h4 className="text-base font-bold text-white group-hover:text-teal-300 transition flex items-center gap-1.5">
                  <Building2 size={16} className="text-teal-400 shrink-0" />
                  {item.facilityName}
                </h4>
                <p className="text-xs text-teal-300/60 mt-0.5 mb-3">{item.location}</p>

                {/* Supply Item Detail */}
                <div className="bg-teal-900/30 p-3.5 rounded-xl border border-teal-500/10 space-y-2 mb-4">
                  <div className="text-xs font-bold text-teal-200">
                    {itemName}
                  </div>
                  
                  {/* Stock Gauge */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-teal-300/70">Current Reserve:</span>
                      <span className="font-bold text-white">
                        {item.currentStock} / {item.minimumThreshold} {item.unit}
                      </span>
                    </div>
                    <div className="w-full bg-teal-950 h-2 rounded-full overflow-hidden border border-teal-800/40">
                      <div
                        className={`h-full rounded-full ${isP1 ? 'bg-rose-500' : 'bg-amber-400'}`}
                        style={{ width: `${Math.min(100, (item.currentStock / item.minimumThreshold) * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-teal-400/80 pt-1">
                    <span className="flex items-center gap-1">
                      <TrendingDown size={12} /> Burn Rate: {item.depletionRatePerHour} {item.unit}/h
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2 border-t border-teal-900/60">
                <button
                  onClick={() => handleDispatch(item)}
                  disabled={isDispatched}
                  className={`w-full py-2.5 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-2 ${
                    isDispatched
                      ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 cursor-default'
                      : isP1
                      ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-[0_0_15px_rgba(225,29,72,0.4)]'
                      : 'bg-teal-500 hover:bg-teal-400 text-teal-950'
                  }`}
                >
                  {isDispatched ? (
                    <>
                      <CheckCircle2 size={14} className="text-emerald-400" />
                      <span>{t.dispatchedAlert} Node</span>
                    </>
                  ) : (
                    <>
                      <Send size={14} />
                      <span>{t.autoDispatchConvoy}</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => {
                    soundFx.playClick();
                    setBroadcastModalItem(item);
                  }}
                  className="w-full py-2 rounded-xl text-xs font-semibold bg-teal-900/60 hover:bg-teal-800/60 text-teal-200 border border-teal-500/20 transition flex items-center justify-center gap-1.5"
                >
                  <Radio size={13} className="text-amber-400" />
                  <span>{t.broadcastAlert}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Citizen SMS / Radio Broadcast Preview Modal */}
      {broadcastModalItem && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-teal-950/90 backdrop-blur-md p-4 animate-in fade-in">
          <div className="bg-teal-900/90 border border-teal-500/30 p-6 rounded-2xl shadow-2xl max-w-lg w-full space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-teal-700/50">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Radio size={18} className="text-amber-400" />
                Emergency Citizen &amp; Media Alert Dispatch
              </h3>
              <button
                onClick={() => setBroadcastModalItem(null)}
                className="text-teal-400 hover:text-white text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-teal-200/80">
              Generated satellite cell-broadcast and All India Radio emergency text for public awareness:
            </p>

            {/* Generated Broadcast Body */}
            {(() => {
              const itemName = broadcastModalItem.itemName[currentLang] || broadcastModalItem.itemName.en;
              const broadcastText = `[NER LOGISENSE CRITICAL ALERT] Priority allocation active for ${broadcastModalItem.facilityName} (${broadcastModalItem.location}). Emergency replenishment of ${itemName} is en route. Citizens requested to keep designated emergency transit corridor clear for medical convoys. Contact NDRF Command at 1078 for urgent triage.`;

              return (
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-teal-950/90 border border-teal-500/30 text-xs font-mono text-amber-200 leading-relaxed">
                    {broadcastText}
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleCopyBroadcast(broadcastText)}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-teal-950 transition flex items-center gap-1.5"
                    >
                      {copiedBroadcast ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copiedBroadcast ? 'Copied to Clipboard' : 'Copy Broadcast Text'}</span>
                    </button>
                    <button
                      onClick={() => {
                        soundFx.playDispatchSuccess();
                        alert('Broadcast transmitted across NER Emergency Radio & SMS Gateway.');
                        setBroadcastModalItem(null);
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-teal-950 transition flex items-center gap-1.5"
                    >
                      <Send size={14} />
                      <span>Transmit Gateway Alert</span>
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

    </div>
  );
}
