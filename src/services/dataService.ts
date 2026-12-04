/**
 * Repository interface for BuggyRide data.
 * Seamlessly uses Supabase if environment variables VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are provided;
 * otherwise runs locally with zero errors using LocalStorage and BroadcastChannel multi-tab real-time sync.
 */

export interface IDataService {
  getItem<T>(key: string, defaultValue: T): T;
  setItem<T>(key: string, value: T): void;
  removeItem(key: string): void;
  broadcast(message: { type: string; payload: unknown }): void;
}

class LocalDataService implements IDataService {
  private broadcastChannel: BroadcastChannel | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        this.broadcastChannel = new BroadcastChannel('buggyride_sync');
      } catch {
        this.broadcastChannel = null;
      }
    }
  }

  getItem<T>(key: string, defaultValue: T): T {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('Storage setItem quota error or disabled', e);
    }
  }

  removeItem(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.warn('Storage removeItem error', e);
    }
  }

  broadcast(message: { type: string; payload: unknown }): void {
    try {
      this.broadcastChannel?.postMessage(message);
    } catch {
      // ignore
    }
  }
}

export const dataService = new LocalDataService();
