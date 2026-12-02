import type { PlayMode } from '../api/types';

export interface AppSettings {
  playMode: PlayMode;
  maskInactiveInSplitscreen: boolean;
  postPowerUpGlimpse: boolean;
  sfxMuted: boolean;
  sfxVolume: number; // 0..1
  apiBaseUrl: string;
  debugInspectorEnabled: boolean;
}

const STORAGE_KEY = 'pup.settings.v1';

export const DEFAULT_SETTINGS: AppSettings = {
  playMode: 'hotseat',
  maskInactiveInSplitscreen: false,
  postPowerUpGlimpse: true,
  sfxMuted: false,
  sfxVolume: 0.6,
  apiBaseUrl: '/api',
  debugInspectorEnabled: false,
};

function loadInitialSettings(): AppSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      playMode: parsed.playMode === 'splitscreen' ? 'splitscreen' : 'hotseat',
      maskInactiveInSplitscreen: Boolean(parsed.maskInactiveInSplitscreen),
      postPowerUpGlimpse:
        typeof parsed.postPowerUpGlimpse === 'boolean'
          ? parsed.postPowerUpGlimpse
          : DEFAULT_SETTINGS.postPowerUpGlimpse,
      sfxMuted: Boolean(parsed.sfxMuted),
      sfxVolume:
        typeof parsed.sfxVolume === 'number' && !Number.isNaN(parsed.sfxVolume)
          ? Math.min(1, Math.max(0, parsed.sfxVolume))
          : DEFAULT_SETTINGS.sfxVolume,
      apiBaseUrl:
        typeof parsed.apiBaseUrl === 'string' && parsed.apiBaseUrl.trim().length > 0
          ? parsed.apiBaseUrl.trim()
          : DEFAULT_SETTINGS.apiBaseUrl,
      debugInspectorEnabled: Boolean(parsed.debugInspectorEnabled),
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(next: AppSettings) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
}

function createSettingsStore() {
  let state = $state<AppSettings>(loadInitialSettings());

  function update(patch: Partial<AppSettings>) {
    state = { ...state, ...patch };
    saveSettings(state);
  }

  function resetApiBaseUrl() {
    update({ apiBaseUrl: DEFAULT_SETTINGS.apiBaseUrl });
  }

  return {
    get current() {
      return state;
    },
    get playMode() {
      return state.playMode;
    },
    get maskInactiveInSplitscreen() {
      return state.maskInactiveInSplitscreen;
    },
    get postPowerUpGlimpse() {
      return state.postPowerUpGlimpse;
    },
    get sfxMuted() {
      return state.sfxMuted;
    },
    get sfxVolume() {
      return state.sfxVolume;
    },
    get apiBaseUrl() {
      return state.apiBaseUrl;
    },
    get debugInspectorEnabled() {
      return state.debugInspectorEnabled;
    },
    update,
    resetApiBaseUrl,
  };
}

export const settingsStore = createSettingsStore();
