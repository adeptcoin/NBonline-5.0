// Service Worker Registration and Auto-Update Lifecycle Manager

export type SWStatus = 'idle' | 'installing' | 'ready' | 'update_available' | 'offline' | 'online';

interface SWCallbacks {
  onUpdateAvailable?: (reload: () => void) => void;
  onInstalled?: () => void;
  onOnlineStatusChange?: (isOnline: boolean) => void;
}

class ServiceWorkerManager {
  private registration: ServiceWorkerRegistration | null = null;
  private callbacks: SWCallbacks = {};
  private updateCheckInterval: any = null;
  private isOnline: boolean = typeof navigator !== 'undefined' ? navigator.onLine : true;

  public init(callbacks: SWCallbacks = {}) {
    this.callbacks = callbacks;

    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    // Register online/offline listeners
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.callbacks.onOnlineStatusChange?.(true);
      this.checkForUpdates();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.callbacks.onOnlineStatusChange?.(false);
    });

    // Register SW on load
    window.addEventListener('load', () => {
      this.registerSW();
    });

    // Check for updates on tab focus
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        this.checkForUpdates();
      }
    });
  }

  private async registerSW() {
    try {
      // In dev mode, service worker might be optional or registered with scope
      const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
      this.registration = reg;

      // Handle updates found
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        if (!newWorker) return;

        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            // New update is ready and waiting!
            this.callbacks.onUpdateAvailable?.(() => this.applyUpdate());
          } else if (newWorker.state === 'activated') {
            this.callbacks.onInstalled?.();
          }
        });
      });

      // Check if there is already a waiting worker
      if (reg.waiting) {
        this.callbacks.onUpdateAvailable?.(() => this.applyUpdate());
      }

      // Reload page when new SW takes control
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!refreshing) {
          refreshing = true;
          window.location.reload();
        }
      });

      // Setup periodic update check every 5 minutes
      if (this.updateCheckInterval) clearInterval(this.updateCheckInterval);
      this.updateCheckInterval = setInterval(() => {
        this.checkForUpdates();
      }, 5 * 60 * 1000);

      // Trigger initial check
      this.checkForUpdates();
    } catch (error) {
      console.warn('[SWManager] Service Worker registration failed:', error);
    }
  }

  public async checkForUpdates(): Promise<boolean> {
    if (!this.registration) return false;
    try {
      await this.registration.update();
      if (this.registration.waiting) {
        this.callbacks.onUpdateAvailable?.(() => this.applyUpdate());
        return true;
      }
    } catch (e) {
      console.debug('[SWManager] Update check error:', e);
    }
    return false;
  }

  public applyUpdate() {
    if (this.registration && this.registration.waiting) {
      this.registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    } else {
      window.location.reload();
    }
  }

  public getIsOnline(): boolean {
    return this.isOnline;
  }
}

export const swManager = new ServiceWorkerManager();
