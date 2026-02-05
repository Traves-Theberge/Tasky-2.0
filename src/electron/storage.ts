/**
 * Storage (electron-store backed)
 *
 * Persists reminders and UI/settings using electron-store with safe defaults.
 * Exposes CRUD helpers for reminders and settings, plus simple import/export
 * and migration helpers. Used by main process to apply and persist user prefs.
 */
const Store = require('electron-store');
import { Settings } from '../types';


import * as path from 'path';
import * as fs from 'fs';



interface StoreSchema {

  settings: Settings;
}

export class Storage {
  private store: any;


  constructor() {
    // Initialize electron-store with minimal schema to avoid validation issues
    this.store = new Store({
      name: 'tasky-config-v2', // New name to avoid cached schema issues
      defaults: {

        settings: {

          enableAssistant: true,
          autoStart: false,

          selectedAvatar: 'Tasky',
          darkMode: false,
          enableAnimation: true,
          timeFormat: '24h',
          timezone: '',
          enableDragging: true,
          assistantLayer: 'above',

          customAvatarPath: '',
          customAvatars: [],

          enableTasks: true,
          taskNotifications: true,
          autoArchiveCompleted: false,
          taskSortBy: 'dueDate',
          showTaskStats: true
        },
      }
    });
  }



  // Settings methods
  getSetting<K extends keyof Settings>(key: K): Settings[K] | undefined {
    try {
      const value = this.store.get(`settings.${key}` as any);
      return value;
    } catch (error) {

      return undefined;
    }
  }

  setSetting<K extends keyof Settings>(key: K, value: Settings[K]): boolean {
    try {
      this.store.set(`settings.${key}` as any, value);
      return true;
    } catch (error) {

      return false;
    }
  }

  getAllSettings(): Settings {
    try {
      const settings = this.store.get('settings') || {};
      // Normalize legacy values and fill defaults
      let changed = false;
      // timeFormat: coerce '24'/'12' to '24h'/'12h'
      if (settings.timeFormat === '24') { settings.timeFormat = '24h'; changed = true; }
      if (settings.timeFormat === '12') { settings.timeFormat = '12h'; changed = true; }
      // timezone default to system if missing/empty
      if (!settings.timezone || typeof settings.timezone !== 'string' || settings.timezone.length === 0) {
        try {
          const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
          if (tz) { settings.timezone = tz; changed = true; }
        } catch { }
      }
      if (changed) {
        this.store.set('settings', settings);
      }

      return settings;
    } catch (error) {

      // Return default settings
      return {

        enableAssistant: true,
        autoStart: false,

        selectedAvatar: 'Tasky',
        darkMode: false,
        enableAnimation: true,
        timeFormat: '24h',
        timezone: ((): string => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return 'UTC'; } })(),
        enableDragging: true,
        assistantLayer: 'above',

        customAvatarPath: '',
        customAvatars: [],

        enableTasks: true,
        taskNotifications: true,
        autoArchiveCompleted: false,
        taskSortBy: 'dueDate',
        showTaskStats: true,
        // Default theme settings - Dark theme to match UI
        themeMode: 'custom',
        customTheme: {
          background: '#1F1F23',  // Dark background matching the image
          foreground: '#FFFFFF',  // White text for good contrast
          border: '#2F2F35',      // Slightly lighter dark border
          button: '#FFFFFF',      // White button color by default
          accent: '#5B57D9',      // Same purple for accents/progress
          success: '#10B981',     // Green for success/completed
          warning: '#F59E0B',     // Orange for warning/pending
          checkbox: '#5B57D9',    // Purple for checkboxes
          weekday: '#EC4899',     // Pink for weekday highlights
          pomodoro: '#EF4444'     // Red for Pomodoro timer
        }
      };
    }
  }

  updateSettings(newSettings: Partial<Settings>): boolean {
    try {
      const currentSettings = this.getAllSettings();
      const updatedSettings = { ...currentSettings, ...newSettings };
      this.store.set('settings', updatedSettings);
      return true;
    } catch (error) {

      return false;
    }
  }

  // Cache management
  clearCache(): boolean {
    try {
      this.store.clear();
      return true;
    } catch (error) {

      return false;
    }
  }

  getCacheSize(): number {
    try {
      return JSON.stringify(this.store.store).length;
    } catch (error) {

      return 0;
    }
  }

  // Backup and restore
  exportData(): string | null {
    try {
      const data = {

        settings: this.getAllSettings()
      };
      return JSON.stringify(data, null, 2);
    } catch (error) {

      return null;
    }
  }

  importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);



      if (data.settings && typeof data.settings === 'object') {
        this.store.set('settings', data.settings);
      }


      return true;
    } catch (error) {

      return false;
    }
  }

  // Pomodoro state methods


  // Pomodoro task methods


  // Migration helper
  migrate(): boolean {
    try {
      const version = this.store.get('version', '1.0.0');

      // Add migration logic here if needed


      this.store.set('version', '2.0.0');
      return true;
    } catch (error) {

      return false;
    }
  }
}

// Export the PomodoroState type for use in other files

