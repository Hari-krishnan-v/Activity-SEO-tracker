import { app, BrowserWindow, Tray, Menu, nativeImage } from 'electron';
import { PulseTracker, HttpTransport } from '@pulse-track/core';
import { WindowTracker } from './trackers/window-tracker';
import { KeyboardGlobalTracker } from './trackers/keyboard-global-tracker';
import { IdleTracker } from './trackers/idle-tracker';
import { SystemTracker } from './trackers/system-tracker';

let tray: Tray | null = null;
let mainWindow: BrowserWindow | null = null;

const tracker = new PulseTracker({
  endpoint: process.env.PULSE_ENDPOINT ?? 'http://localhost:3001/api/events',
  apiKey: process.env.PULSE_API_KEY,
  batchSize: 50,
  flushInterval: 10000,
  debug: process.env.NODE_ENV === 'development',
});

const windowTracker = new WindowTracker(tracker);
const keyboardTracker = new KeyboardGlobalTracker(tracker);
const idleTracker = new IdleTracker(tracker);
const systemTracker = new SystemTracker(tracker);

function createTray(): void {
  const icon = nativeImage.createEmpty();
  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    { label: 'Pulse Activity Tracker', enabled: false },
    { type: 'separator' },
    {
      label: 'Tracking: ON',
      click: (menuItem) => {
        if (tracker.isEnabled()) {
          tracker.disable();
          menuItem.label = 'Tracking: OFF';
        } else {
          tracker.enable();
          menuItem.label = 'Tracking: ON';
        }
      },
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.quit();
      },
    },
  ]);

  tray.setToolTip('Pulse Activity Tracker');
  tray.setContextMenu(contextMenu);
}

app.whenReady().then(async () => {
  createTray();

  tracker.init();
  await windowTracker.start();
  keyboardTracker.start();
  idleTracker.start();
  systemTracker.start();

  tracker.track('agent:start', 'system', {
    platform: process.platform,
    arch: process.arch,
    nodeVersion: process.version,
  });

  console.log('[Pulse Desktop] Agent started');
});

app.on('before-quit', async () => {
  tracker.track('agent:stop', 'system', {});
  await tracker.flush();
  windowTracker.stop();
  keyboardTracker.stop();
  idleTracker.stop();
  systemTracker.stop();
  tracker.destroy();
});

app.on('window-all-closed', (e: Event) => {
  e.preventDefault(); // Keep running in tray
});
