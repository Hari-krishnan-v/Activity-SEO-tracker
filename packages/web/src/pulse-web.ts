import { PulseTracker, type PulseConfig } from '@pulse-track/core';
import { ClickTracker } from './trackers/click-tracker';
import { KeyboardTracker } from './trackers/keyboard-tracker';
import { NavigationTracker } from './trackers/navigation-tracker';
import { ScrollTracker } from './trackers/scroll-tracker';
import { VisibilityTracker } from './trackers/visibility-tracker';
import { ErrorTracker } from './trackers/error-tracker';
import { NetworkTracker } from './trackers/network-tracker';
import { PerformanceTracker } from './trackers/performance-tracker';
import { CopyPasteTracker } from './trackers/copy-paste-tracker';
import { IndexedDBStorage } from './storage/indexeddb-storage';

export interface WebSDKConfig extends PulseConfig {
  trackClicks?: boolean;
  trackKeyboard?: boolean;
  trackNavigation?: boolean;
  trackScroll?: boolean;
  trackVisibility?: boolean;
  trackErrors?: boolean;
  trackNetwork?: boolean;
  trackPerformance?: boolean;
  trackCopyPaste?: boolean;
  useIndexedDB?: boolean;
}

export class PulseWeb {
  private tracker: PulseTracker;
  private trackers: { stop(): void }[] = [];
  private config: WebSDKConfig;

  constructor(config: WebSDKConfig = {}) {
    this.config = {
      trackClicks: true,
      trackKeyboard: true,
      trackNavigation: true,
      trackScroll: true,
      trackVisibility: true,
      trackErrors: true,
      trackNetwork: true,
      trackPerformance: true,
      trackCopyPaste: true,
      useIndexedDB: true,
      ...config,
    };

    this.tracker = new PulseTracker(this.config);

    if (this.config.useIndexedDB && typeof indexedDB !== 'undefined') {
      this.tracker.setStorage(new IndexedDBStorage());
    }
  }

  init(): void {
    this.tracker.init();

    const trackersMap: [boolean | undefined, new (t: PulseTracker) => { start(): void; stop(): void }][] = [
      [this.config.trackClicks, ClickTracker],
      [this.config.trackKeyboard, KeyboardTracker],
      [this.config.trackNavigation, NavigationTracker],
      [this.config.trackScroll, ScrollTracker],
      [this.config.trackVisibility, VisibilityTracker],
      [this.config.trackErrors, ErrorTracker],
      [this.config.trackNetwork, NetworkTracker],
      [this.config.trackPerformance, PerformanceTracker],
      [this.config.trackCopyPaste, CopyPasteTracker],
    ];

    for (const [enabled, TrackerClass] of trackersMap) {
      if (enabled) {
        const instance = new TrackerClass(this.tracker);
        instance.start();
        this.trackers.push(instance);
      }
    }

    // Track page meta on init
    this.tracker.track('session:start', 'system', {
      url: window.location.href,
      userAgent: navigator.userAgent,
      language: navigator.language,
      screenWidth: screen.width,
      screenHeight: screen.height,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio,
    });
  }

  track(type: string, data?: Record<string, unknown>): void {
    this.tracker.track(type, 'custom', data ?? {});
  }

  getTracker(): PulseTracker {
    return this.tracker;
  }

  async flush(): Promise<void> {
    await this.tracker.flush();
  }

  destroy(): void {
    this.trackers.forEach(t => t.stop());
    this.trackers = [];
    this.tracker.destroy();
  }
}

// Global init function for script tag usage
let globalInstance: PulseWeb | null = null;

export function init(config?: WebSDKConfig): PulseWeb {
  if (globalInstance) {
    globalInstance.destroy();
  }
  globalInstance = new PulseWeb(config);
  globalInstance.init();
  return globalInstance;
}

export function getInstance(): PulseWeb | null {
  return globalInstance;
}
