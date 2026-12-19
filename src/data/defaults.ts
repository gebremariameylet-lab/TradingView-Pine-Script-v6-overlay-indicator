import type {SiteState} from '../types';

export const DEFAULT_SITE_STATE: SiteState = {
  profile: {
    wordmark: 'Gebremariam Eylet',
    fullName: 'Gebremariam Eylet',
    headline: 'mt4-manager.pine',
    bio: '9.03° N, 38.74° E',
    location: 'UTC+3',
    timezone: 'Africa/Addis_Ababa',
    statusLabel: '2023—2024',
    email: '',
    githubUsername: 'gebremariameylet-lab',
    aboutHeading: 'mt4-manager',
    aboutBody: ['TradingView Pine Script v6 overlay indicator.'],
    secretLine: 'Gebremariam Eylet · mt4-manager.pine',
    heroCaption: 'mt4-manager.pine',
  },
  entries: [
    {
      id: 'entry-01',
      title: 'mt4-manager.pine',
      category: 'Code',
      year: '2024',
      summary:
        'TradingView Pine Script v6 overlay: MAs, PO3 candles, Fisher + RSI strip, sessions, TMA bands, snapshot.',
      detail: 'Pine Script v6 · 540 lines.',
      meta: 'Pine Script v6',
    },
  ],
  notes: [
    {
      id: 'note-01',
      date: '2024.11.14',
      text: 'Added snapshot time-freeze and live-edge TMA bands.',
    },
    {
      id: 'note-02',
      date: '2024.06.28',
      text: 'Added inline Fisher + RSI pane strip with scale anchor.',
    },
    {
      id: 'note-03',
      date: '2023.10.03',
      text: 'Initial MT4 templates (T1–T4) and session boxes.',
    },
  ],
  plates: [],
};

export const STORAGE_KEY = 'quiet_index_state_v7';
export const THEME_STORAGE_KEY = 'quiet_index_theme_v1';
