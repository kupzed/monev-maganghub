/**
 * MagangHub AI Assistant - Storage Utilities
 * Centralized chrome.storage helper with default configurations
 */

const DEFAULT_SETTINGS = {
  geminiApiKey: '',
  apiBaseUrl: 'https://generativelanguage.googleapis.com/v1beta',
  selectedModel: 'gemini-3.1-flash-lite',
  customModelName: '',
  reportTone: 'formal', // 'formal', 'detailed', 'concise', 'casual_polite'
  customInstructions: '',
  reportLanguage: 'en',
  weeklyTraineeName: '',
  weeklyBusinessUnit: '',
  weeklyInstructor: '',
  weeklyManager: '',
  weeklyLeader: '',
  weeklyTrainee: '',
  reminderEnabled: true,
  reminderTime: '17:00',
  reminderSkipWeekends: true,
  minCharLimit: 100,
  enableMemoryContext: true,
  memoryContextCount: 3,
  autoFillDirectly: false,
  fabPosition: { right: 24, bottom: 24 },
  lastBullets: ''
};

const StorageUtil = {
  /**
   * Get all extension settings with defaults applied
   */
  async getSettings() {
    return new Promise((resolve) => {
      chrome.storage.local.get(null, (items) => {
        const settings = { ...DEFAULT_SETTINGS };
        for (const key in DEFAULT_SETTINGS) {
          if (items[key] !== undefined) {
            settings[key] = items[key];
          }
        }
        resolve(settings);
      });
    });
  },

  /**
   * Update settings in chrome.storage.local
   */
  async saveSettings(partialSettings) {
    return new Promise((resolve, reject) => {
      chrome.storage.local.set(partialSettings, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(true);
        }
      });
    });
  },

  /**
   * Get history logs
   */
  async getHistory() {
    return new Promise((resolve) => {
      chrome.storage.local.get(['reportHistory'], (res) => {
        resolve(res.reportHistory || []);
      });
    });
  },

  /**
   * Add a report to history (keeps max 100 recent entries)
   */
  async addHistoryEntry(entry) {
    const history = await this.getHistory();
    const now = new Date();
    const localDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const suppliedDate = /^\d{4}-\d{2}-\d{2}$/.test(entry.dateStr || '') ? entry.dateStr : localDate;
    const newEntry = {
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
      timestamp: new Date().toISOString(),
      dateStr: suppliedDate,
      bullets: entry.bullets || '',
      aktivitas: entry.aktivitas || '',
      pembelajaran: entry.pembelajaran || '',
      kendala: entry.kendala || '',
      modelUsed: entry.modelUsed || 'gemini-3.1-flash-lite',
      source: entry.source || 'ai'
    };

    history.unshift(newEntry);
    const trimmedHistory = history.slice(0, 100);

    return new Promise((resolve) => {
      chrome.storage.local.set({ reportHistory: trimmedHistory }, () => {
        resolve(newEntry);
      });
    });
  },

  /**
   * Delete single history entry by id
   */
  async deleteHistoryEntry(id) {
    const history = await this.getHistory();
    const filtered = history.filter((item) => item.id !== id);
    return new Promise((resolve) => {
      chrome.storage.local.set({ reportHistory: filtered }, () => {
        resolve(true);
      });
    });
  },

  /**
   * Clear all history logs
   */
  async clearHistory() {
    return new Promise((resolve) => {
      chrome.storage.local.set({ reportHistory: [] }, () => {
        resolve(true);
      });
    });
  },

  async getWeeklyReports() {
    return new Promise((resolve) => {
      chrome.storage.local.get(['weeklyReports'], (res) => resolve(res.weeklyReports || []));
    });
  },

  async saveWeeklyReport(entry) {
    const reports = await this.getWeeklyReports();
    const index = reports.findIndex((item) => item.weekKey === entry.weekKey);
    const report = {
      id: index >= 0 ? reports[index].id : 'weekly_' + Date.now(),
      createdAt: index >= 0 ? reports[index].createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...entry
    };
    if (index >= 0) reports[index] = report;
    else reports.unshift(report);
    await chrome.storage.local.set({ weeklyReports: reports.slice(0, 52) });
    return report;
  },

  /** Get locally queued one-time report deliveries. */
  async getScheduledReports() {
    return new Promise((resolve) => {
      chrome.storage.local.get(['scheduledReports'], (res) => {
        resolve(res.scheduledReports || []);
      });
    });
  },

  /** Create a one-time scheduled report. The background worker creates its alarm. */
  async addScheduledReport(entry) {
    const reports = await this.getScheduledReports();
    const report = {
      id: 'schedule_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
      createdAt: new Date().toISOString(),
      scheduledAt: entry.scheduledAt,
      reportDate: entry.reportDate,
      aktivitas: entry.aktivitas || '',
      pembelajaran: entry.pembelajaran || '',
      kendala: entry.kendala || '',
      status: 'scheduled',
      error: ''
    };
    reports.unshift(report);
    await chrome.storage.local.set({ scheduledReports: reports.slice(0, 50) });
    return report;
  },

  /** Patch one scheduled report without replacing the rest of the queue. */
  async updateScheduledReport(id, updates) {
    const reports = await this.getScheduledReports();
    const index = reports.findIndex((item) => item.id === id);
    if (index === -1) return null;
    reports[index] = { ...reports[index], ...updates };
    await chrome.storage.local.set({ scheduledReports: reports });
    return reports[index];
  },

  async deleteScheduledReport(id) {
    const reports = await this.getScheduledReports();
    await chrome.storage.local.set({
      scheduledReports: reports.filter((item) => item.id !== id)
    });
    return true;
  },

  /**
   * Get custom templates stored by user
   */
  async getCustomTemplates() {
    return new Promise((resolve) => {
      chrome.storage.local.get(['customTemplates'], (res) => {
        resolve(res.customTemplates || []);
      });
    });
  },

  /**
   * Save a new custom template
   */
  async saveCustomTemplate(title, bullets) {
    const templates = await this.getCustomTemplates();
    const newTemplate = {
      id: 'tpl_' + Date.now(),
      title,
      bullets,
      createdAt: new Date().toISOString()
    };
    templates.unshift(newTemplate);
    return new Promise((resolve) => {
      chrome.storage.local.set({ customTemplates: templates }, () => {
        resolve(newTemplate);
      });
    });
  },

  /**
   * Delete custom template
   */
  async deleteCustomTemplate(id) {
    const templates = await this.getCustomTemplates();
    const filtered = templates.filter((item) => item.id !== id);
    return new Promise((resolve) => {
      chrome.storage.local.set({ customTemplates: filtered }, () => {
        resolve(true);
      });
    });
  }
};

// Export to global / module scope
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { DEFAULT_SETTINGS, StorageUtil };
}
