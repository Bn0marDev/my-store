"use client";

const SETTINGS_KEY = "siyaka_settings_v1";

const defaultSettings = {
  heroTitle: "مرحباً بكم في شياكة",
  heroSubtitle: "أزياء عصرية بأسعار مناسبة وتغليف فاخر",
};

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...defaultSettings };
    const data = JSON.parse(raw);
    return { ...defaultSettings, ...(data && typeof data === 'object' ? data : {}) };
  } catch {
    return { ...defaultSettings };
  }
}

export function saveSettings(settings) {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch {}
  try { window.dispatchEvent(new Event('settings:update')); } catch {}
}


