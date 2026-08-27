"use client";

import React, { useState } from 'react';
import { FieldReport, Language, PriorityLevel } from '@/types';
import { TRANSLATIONS } from '@/lib/translations';
import { offlineQueue } from '@/lib/offlineQueue';
import { soundFx } from '@/lib/soundEffects';
import { 
  Radio, 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  Send, 
  Camera, 
  Mic, 
  Square, 
  MapPin, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Trash2,
  FileText
} from 'lucide-react';

interface OfflineFieldReportingProps {
  currentLang: Language;
  isOnline: boolean;
  pendingReports: FieldReport[];
  syncedReports: FieldReport[];
  onReportCreated?: () => void;
  onSyncTriggered?: () => void;
}

export default function OfflineFieldReportingModule({
  currentLang,
  isOnline,
  pendingReports,
  syncedReports,
  onReportCreated,
  onSyncTriggered,
}: OfflineFieldReportingProps) {
  const t = TRANSLATIONS[currentLang];

  // Form State
  const [reporterName, setReporterName] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');
  const [incidentType, setIncidentType] = useState<FieldReport['incidentType']>('landslide');
  const [severity, setSeverity] = useState<PriorityLevel>('P1');
  const [locationName, setLocationName] = useState('');
  const [coords, setCoords] = useState<[number, number]>([25.3200, 92.3500]);
  const [description, setDescription] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  
  // Voice Recording Simulator State
  const [isRecording, setIsRecording] = useState(false);
  const [voiceSeconds, setVoiceSeconds] = useState(0);
  const [hasVoiceMemo, setHasVoiceMemo] = useState(false);
  const [recordTimer, setRecordTimer] = useState<NodeJS.Timeout | null>(null);

  // Sync animation state
  const [isSyncing, setIsSyncing] = useState(false);
  const [submitSuccessMsg, setSubmitSuccessMsg] = useState<string | null>(null);

  // GPS Detection Handler
  const handleDetectGPS = () => {
    soundFx.playClick();
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords([Number(pos.coords.latitude.toFixed(4)), Number(pos.coords.longitude.toFixed(4))]);
          setLocationName(`GPS Fix: ${pos.coords.latitude.toFixed(3)}°N, ${pos.coords.longitude.toFixed(3)}°E`);
        },
        () => {
          // Fallback to Sonapur Gorge
          setCoords([25.3200, 92.3500]);
          setLocationName('NH-6 Sonapur Landslide Corridor (Auto-Fix)');
        }
      );
    } else {
      setCoords([25.3200, 92.3500]);
      setLocationName('NH-6 Sonapur Landslide Corridor (Auto-Fix)');
    }
  };

  // Photo Attachment Handler
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
        soundFx.playClick();
      };
      reader.readAsDataURL(file);
    }
  };

  // Voice Memo Simulator
  const handleToggleVoiceRecord = () => {
    if (!isRecording) {
      soundFx.playClick();
      setIsRecording(true);
      setVoiceSeconds(0);
      setHasVoiceMemo(false);
      const timer = setInterval(() => {
        setVoiceSeconds((prev) => prev + 1);
      }, 1000);
      setRecordTimer(timer);
    } else {
      soundFx.playClick();
      setIsRecording(false);
      if (recordTimer) clearInterval(recordTimer);
      setHasVoiceMemo(true);
    }
  };

  // Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reporterName.trim() || !description.trim()) {
      alert('Please enter your name and incident details.');
      return;
    }

    offlineQueue.addReport({
      reporterName,
      reporterPhone: reporterPhone || '+91 94350-00000',
      incidentType,
      severity,
      coordinates: coords,
      locationName: locationName || 'Field Sector Point Alpha',
      description,
      photoUrl: photoPreview || undefined,
      hasVoiceMemo: hasVoiceMemo,
      voiceMemoDurationSec: voiceSeconds || 15,
    });

    // Reset Form
    setDescription('');
    setPhotoPreview(null);
    setHasVoiceMemo(false);
    setVoiceSeconds(0);

    setSubmitSuccessMsg(
      isOnline
        ? 'Report transmitted directly to Command Server.'
        : 'Report saved securely to Local Offline Queue.'
    );
    setTimeout(() => setSubmitSuccessMsg(null), 4000);

    onReportCreated?.();
  };

  // Manual Sync Handler
  const handleSyncAll = async () => {
    if (!isOnline) {
      alert('Cannot sync: System is currently in offline mode. Enable network first.');
      return;
    }
    setIsSyncing(true);
    soundFx.playClick();
    await offlineQueue.syncPendingReports();
    setIsSyncing(false);
    onSyncTriggered?.();
  };

  const handleDeletePending = (id: string) => {
    soundFx.playClick();
    offlineQueue.deletePendingReport(id);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header Card with Network Connectivity Status */}
      <div className={`rounded-2xl p-6 border shadow-2xl transition-all ${
        isOnline
          ? 'bg-teal-950/70 border-teal-500/20'
          : 'bg-amber-950/40 border-amber-500/30'
      }`}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`p-2 rounded-lg border ${
                isOnline
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-400 border-amber-500/30 animate-pulse'
              }`}>
                <Radio size={20} />
              </span>
              <h2 className="text-2xl font-bold text-white tracking-tight">
                {t.fieldReportTitle}
              </h2>
            </div>
            <p className="text-teal-200/70 text-sm max-w-2xl">
              {t.fieldReportSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className={`px-4 py-2 rounded-xl border flex items-center gap-2 ${
              isOnline
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                : 'bg-amber-950/90 text-amber-300 border-amber-500/50 animate-pulse'
            }`}>
              {isOnline ? <Wifi size={16} /> : <WifiOff size={16} />}
              <div className="text-xs font-bold">
                {isOnline ? t.onlineStatus : t.offlineStatus}
              </div>
            </div>

            {pendingReports.length > 0 && isOnline && (
              <button
                onClick={handleSyncAll}
                disabled={isSyncing}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-teal-950 shadow-[0_0_15px_rgba(20,184,166,0.4)] transition flex items-center gap-1.5"
              >
                <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />
                <span>{isSyncing ? 'Syncing...' : t.syncAllNow} ({pendingReports.length})</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Success Notification Banner */}
      {submitSuccessMsg && (
        <div className="bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 p-4 rounded-xl flex items-center gap-3 shadow-lg animate-in fade-in">
          <CheckCircle2 size={20} className="text-emerald-400 shrink-0" />
          <span className="text-sm font-semibold">{submitSuccessMsg}</span>
        </div>
      )}

      {/* Main Grid: Form on Left + Queues on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Offline-First Report Input Form */}
        <div className="lg:col-span-2 bg-teal-950/60 backdrop-blur-md rounded-2xl p-6 border border-teal-500/20 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Reporter Name */}
              <div>
                <label className="text-xs font-bold text-teal-300 uppercase tracking-wider block mb-1.5">
                  {t.reporterName} *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Officer D. Borah"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  className="w-full bg-teal-900/40 border border-teal-500/30 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-teal-500/50 focus:outline-none focus:border-teal-400"
                />
              </div>

              {/* Reporter Phone */}
              <div>
                <label className="text-xs font-bold text-teal-300 uppercase tracking-wider block mb-1.5">
                  {t.reporterPhone}
                </label>
                <input
                  type="text"
                  placeholder="+91 98765-43210"
                  value={reporterPhone}
                  onChange={(e) => setReporterPhone(e.target.value)}
                  className="w-full bg-teal-900/40 border border-teal-500/30 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-teal-500/50 focus:outline-none focus:border-teal-400"
                />
              </div>
            </div>

            {/* Incident Type & Severity Rating */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-teal-300 uppercase tracking-wider block mb-1.5">
                  {t.incidentType}
                </label>
                <select
                  value={incidentType}
                  onChange={(e) => setIncidentType(e.target.value as FieldReport['incidentType'])}
                  className="w-full bg-teal-900/60 border border-teal-500/30 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-teal-400"
                >
                  <option value="landslide">Landslide / Mudflow Obstruction</option>
                  <option value="bridge_damage">Bridge / Culvert Structural Damage</option>
                  <option value="flash_flood">Flash Flood Inundation</option>
                  <option value="supply_shortage">Critical Hospital Supply Exhaustion</option>
                  <option value="road_blocked">Fallen Trees / Debris Blockage</option>
                  <option value="stranded_civilians">Stranded Civilian Evacuation Request</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-teal-300 uppercase tracking-wider block mb-1.5">
                  {t.severityLevel}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['P1', 'P2', 'P3', 'P4'] as PriorityLevel[]).map((level) => {
                    const isSelected = severity === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => { soundFx.playClick(); setSeverity(level); }}
                        className={`py-2 rounded-xl text-xs font-bold border transition ${
                          isSelected
                            ? level === 'P1'
                              ? 'bg-rose-600 text-white border-rose-400 shadow-md'
                              : level === 'P2'
                              ? 'bg-amber-500 text-teal-950 border-amber-400 shadow-md'
                              : 'bg-teal-500 text-teal-950 border-teal-400'
                            : 'bg-teal-900/30 text-teal-300/70 border-teal-800/40 hover:bg-teal-800/50'
                        }`}
                      >
                        {level}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* GPS Geotagging */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-teal-300 uppercase tracking-wider">
                  {t.locationCoordinates}
                </label>
                <button
                  type="button"
                  onClick={handleDetectGPS}
                  className="text-xs text-teal-400 hover:text-teal-200 flex items-center gap-1 font-semibold underline underline-offset-2"
                >
                  <MapPin size={12} /> {t.useCurrentGps}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Location / Milestone Name (e.g. NH-6 Km 44)"
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  className="w-full bg-teal-900/40 border border-teal-500/30 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-teal-500/50 focus:outline-none focus:border-teal-400"
                />
                <input
                  type="text"
                  readOnly
                  value={`${coords[0]}° N, ${coords[1]}° E (Geo-locked)`}
                  className="w-full bg-teal-950/80 border border-teal-800/50 rounded-xl px-3.5 py-2.5 text-sm font-mono text-teal-300 cursor-not-allowed"
                />
              </div>
            </div>

            {/* Description / Ground Notes */}
            <div>
              <label className="text-xs font-bold text-teal-300 uppercase tracking-wider block mb-1.5">
                {t.description} *
              </label>
              <textarea
                required
                rows={3}
                placeholder="Describe current road condition, vehicle queues, medical urgency, or civilian assistance needed..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-teal-900/40 border border-teal-500/30 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-teal-500/50 focus:outline-none focus:border-teal-400 resize-none"
              />
            </div>

            {/* Media: Photo Camera + Voice Memo Audio */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              
              {/* Photo Upload Attachment */}
              <div className="bg-teal-900/30 p-3.5 rounded-xl border border-teal-500/20 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-teal-300">
                  <span>{t.attachPhoto}</span>
                  <Camera size={16} className="text-teal-400" />
                </div>
                
                {photoPreview ? (
                  <div className="relative rounded-lg overflow-hidden border border-teal-500/30 h-24 bg-teal-950">
                    <img src={photoPreview} alt="Field Evidence" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setPhotoPreview(null)}
                      className="absolute top-1 right-1 p-1 rounded-full bg-rose-600/90 text-white hover:bg-rose-500 text-xs"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center h-24 border-2 border-dashed border-teal-500/30 hover:border-teal-400 rounded-lg cursor-pointer bg-teal-950/40 transition">
                    <Camera size={22} className="text-teal-400/60 mb-1" />
                    <span className="text-[11px] text-teal-300/70">Click to Snap / Upload</span>
                    <input type="file" accept="image/*" capture="environment" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                )}
              </div>

              {/* Voice Memo Recording */}
              <div className="bg-teal-900/30 p-3.5 rounded-xl border border-teal-500/20 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-teal-300">
                  <span>{t.recordVoice}</span>
                  <Mic size={16} className="text-teal-400" />
                </div>

                <div className="flex flex-col items-center justify-center h-24 border border-teal-500/20 rounded-lg bg-teal-950/40 p-2">
                  {isRecording ? (
                    <div className="text-center space-y-1.5">
                      <div className="flex items-center justify-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                        <span className="text-xs font-bold text-rose-400">REC: {voiceSeconds}s</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleToggleVoiceRecord}
                        className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-md"
                      >
                        <Square size={12} /> {t.stopRecording}
                      </button>
                    </div>
                  ) : hasVoiceMemo ? (
                    <div className="text-center space-y-1">
                      <div className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 size={13} /> Voice Note Attached ({voiceSeconds}s)
                      </div>
                      <button
                        type="button"
                        onClick={() => { setHasVoiceMemo(false); setVoiceSeconds(0); }}
                        className="text-[10px] text-rose-400 hover:underline"
                      >
                        Delete & Re-record
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleToggleVoiceRecord}
                      className="px-4 py-2 bg-teal-800 hover:bg-teal-700 text-teal-100 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
                    >
                      <Mic size={14} className="text-teal-300" />
                      <span>Start Voice Note</span>
                    </button>
                  )}
                </div>
              </div>

            </div>

            {/* Submit Button */}
            <div className="pt-3">
              <button
                type="submit"
                className="w-full py-3 rounded-xl font-extrabold text-sm bg-teal-500 hover:bg-teal-400 text-teal-950 shadow-[0_0_20px_rgba(20,184,166,0.4)] transition flex items-center justify-center gap-2"
              >
                <Send size={16} />
                <span>{t.submitReport}</span>
              </button>
            </div>

          </form>
        </div>

        {/* Right 1 Col: Queue Status (Pending & Synced Ledgers) */}
        <div className="space-y-6">
          
          {/* Pending Offline Queue */}
          <div className="bg-teal-950/60 backdrop-blur-md rounded-2xl p-5 border border-amber-500/30 shadow-xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-teal-900/60">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Clock size={14} /> {t.offlineReportsQueue} ({pendingReports.length})
              </h3>
              {pendingReports.length > 0 && isOnline && (
                <button
                  onClick={handleSyncAll}
                  className="text-[10px] text-teal-300 hover:underline font-semibold"
                >
                  Sync Now
                </button>
              )}
            </div>

            {pendingReports.length === 0 ? (
              <div className="p-4 text-center text-xs text-teal-300/60 bg-teal-900/20 rounded-xl">
                {t.noPendingReports}
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                {pendingReports.map((report) => (
                  <div
                    key={report.id}
                    className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.2 rounded text-[9px] font-bold bg-amber-500 text-teal-950">
                        {report.severity} • {report.incidentType.toUpperCase()}
                      </span>
                      <button
                        onClick={() => handleDeletePending(report.id)}
                        className="text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <div className="text-xs font-bold text-white">{report.locationName}</div>
                    <p className="text-[11px] text-teal-200/80 line-clamp-2">{report.description}</p>
                    <div className="text-[10px] text-amber-300/70 font-mono">
                      ⏳ {t.pendingSync}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Synced Reports Ledger */}
          <div className="bg-teal-950/60 backdrop-blur-md rounded-2xl p-5 border border-teal-500/20 shadow-xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-teal-900/60">
              <h3 className="text-xs font-bold uppercase tracking-wider text-teal-300 flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-400" /> {t.syncedLedger}
              </h3>
              <span className="text-[10px] text-teal-400 font-mono">{syncedReports.length} Active</span>
            </div>

            <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
              {syncedReports.map((report) => (
                <div
                  key={report.id}
                  className="p-3 rounded-xl bg-teal-900/30 border border-teal-700/40 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-teal-300">
                      {report.reporterName}
                    </span>
                    <span className="text-[9px] text-emerald-400 font-bold bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-500/30">
                      ✓ SYNCED
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-white">{report.locationName}</div>
                  <p className="text-[11px] text-slate-300 line-clamp-2">{report.description}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
