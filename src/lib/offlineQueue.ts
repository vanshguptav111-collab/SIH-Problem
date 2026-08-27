import { FieldReport } from '@/types';
import { soundFx } from './soundEffects';

const STORAGE_KEY_PENDING = 'ner_offline_reports_pending';
const STORAGE_KEY_SYNCED = 'ner_offline_reports_synced';
const STORAGE_KEY_OFFLINE_SIM = 'ner_simulated_offline_mode';

export class OfflineQueueManager {
  private listeners: Array<() => void> = [];

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.handleNetworkRestored());
      window.addEventListener('offline', () => this.notifyListeners());
    }
  }

  public subscribe(callback: () => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== callback);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((cb) => cb());
  }

  public isSimulatedOffline(): boolean {
    if (typeof window === 'undefined') return false;
    const val = localStorage.getItem(STORAGE_KEY_OFFLINE_SIM);
    return val === 'true';
  }

  public setSimulatedOffline(offline: boolean) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY_OFFLINE_SIM, offline ? 'true' : 'false');
    this.notifyListeners();
    if (!offline) {
      this.syncPendingReports();
    }
  }

  public isOnline(): boolean {
    if (typeof window === 'undefined') return true;
    if (this.isSimulatedOffline()) return false;
    return navigator.onLine;
  }

  public getPendingReports(): FieldReport[] {
    if (typeof window === 'undefined') return [];
    try {
      const data = localStorage.getItem(STORAGE_KEY_PENDING);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  public getSyncedReports(initialDefault: FieldReport[] = []): FieldReport[] {
    if (typeof window === 'undefined') return initialDefault;
    try {
      const data = localStorage.getItem(STORAGE_KEY_SYNCED);
      if (data) {
        return JSON.parse(data);
      }
      localStorage.setItem(STORAGE_KEY_SYNCED, JSON.stringify(initialDefault));
      return initialDefault;
    } catch {
      return initialDefault;
    }
  }

  public addReport(report: Omit<FieldReport, 'id' | 'timestamp' | 'syncStatus' | 'localCreatedTime'>): FieldReport {
    const isNetworkActive = this.isOnline();
    const newReport: FieldReport = {
      ...report,
      id: `rep-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: Date.now(),
      syncStatus: isNetworkActive ? 'synced' : 'pending',
      localCreatedTime: 'Just now',
    };

    if (typeof window !== 'undefined') {
      if (isNetworkActive) {
        // Direct save to synced
        const synced = this.getSyncedReports();
        const updated = [newReport, ...synced];
        localStorage.setItem(STORAGE_KEY_SYNCED, JSON.stringify(updated));
        soundFx.playDispatchSuccess();
      } else {
        // Enqueue to offline pending
        const pending = this.getPendingReports();
        const updated = [newReport, ...pending];
        localStorage.setItem(STORAGE_KEY_PENDING, JSON.stringify(updated));
        soundFx.playClick();
      }
    }

    this.notifyListeners();
    return newReport;
  }

  public syncPendingReports(): Promise<number> {
    return new Promise((resolve) => {
      if (!this.isOnline()) {
        resolve(0);
        return;
      }

      const pending = this.getPendingReports();
      if (pending.length === 0) {
        resolve(0);
        return;
      }

      // Simulate network request latency
      setTimeout(() => {
        const synced = this.getSyncedReports();
        const markedSynced = pending.map((rep) => ({
          ...rep,
          syncStatus: 'synced' as const,
          localCreatedTime: 'Synced just now',
        }));

        const combined = [...markedSynced, ...synced];
        localStorage.setItem(STORAGE_KEY_SYNCED, JSON.stringify(combined));
        localStorage.removeItem(STORAGE_KEY_PENDING);

        soundFx.playDispatchSuccess();
        this.notifyListeners();
        resolve(markedSynced.length);
      }, 700);
    });
  }

  public deletePendingReport(id: string) {
    if (typeof window === 'undefined') return;
    const pending = this.getPendingReports().filter((r) => r.id !== id);
    localStorage.setItem(STORAGE_KEY_PENDING, JSON.stringify(pending));
    this.notifyListeners();
  }

  private handleNetworkRestored() {
    if (!this.isSimulatedOffline()) {
      this.syncPendingReports();
    }
  }
}

export const offlineQueue = new OfflineQueueManager();
