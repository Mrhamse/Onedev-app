import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

type Preferences = {
  jobAlerts: boolean;
  textSize: 'normal' | 'large';
  theme: 'light' | 'dark' | 'system';
};

const storageKey = 'onedev-felt-preferences-v1';
const defaults: Preferences = { jobAlerts: true, textSize: 'normal', theme: 'system' };

function readPreferences(): Preferences {
  try {
    const saved: Partial<Preferences> = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    return {
      jobAlerts: typeof saved.jobAlerts === 'boolean' ? saved.jobAlerts : defaults.jobAlerts,
      textSize: saved.textSize === 'large' ? 'large' : defaults.textSize,
      theme: saved.theme === 'light' || saved.theme === 'dark' ? saved.theme : defaults.theme,
    };
  } catch {
    return defaults;
  }
}

const PreferencesContext = createContext<{
  preferences: Preferences;
  update: (change: Partial<Preferences>) => void;
} | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(readPreferences);

  useEffect(() => {
    // Bare valgene i Meg lagres her. Ingen brukerdata eller oppdrag.
    try { localStorage.setItem(storageKey, JSON.stringify(preferences)); } catch { /* valgene virker fortsatt i fanen */ }
  }, [preferences]);

  useEffect(() => {
    document.documentElement.dataset.textSize = preferences.textSize;
  }, [preferences.textSize]);

  useEffect(() => {
    const system = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      const dark = preferences.theme === 'dark' || (preferences.theme === 'system' && system.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    };
    applyTheme();
    system.addEventListener('change', applyTheme);
    return () => system.removeEventListener('change', applyTheme);
  }, [preferences.theme]);

  const update = (change: Partial<Preferences>) => setPreferences(current => ({ ...current, ...change }));
  return <PreferencesContext.Provider value={{ preferences, update }}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error('usePreferences må brukes inni PreferencesProvider');
  return context;
}
