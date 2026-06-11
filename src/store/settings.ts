import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AIProvider = 'z-ai' | 'openai' | 'anthropic' | 'custom';
export type DisplayDensity = 'compact' | 'comfortable' | 'spacious';
export type DefaultSort = 'relevance' | 'newest' | 'citations';
export type ResultsPerPage = 10 | 20 | 50;

export interface SettingsState {
  // AI Configuration
  aiProvider: AIProvider;
  aiApiKey: string;
  aiApiUrl: string;
  aiModel: string;
  enableSummarizer: boolean;
  enableChat: boolean;
  enableRecommendations: boolean;
  enableTrends: boolean;

  // Display Preferences
  displayDensity: DisplayDensity;
  showAbstracts: boolean;
  resultsPerPage: ResultsPerPage;
  defaultSort: DefaultSort;

  // Actions
  setAIProvider: (provider: AIProvider) => void;
  setAIApiKey: (key: string) => void;
  setAIApiUrl: (url: string) => void;
  setAIModel: (model: string) => void;
  setEnableSummarizer: (enabled: boolean) => void;
  setEnableChat: (enabled: boolean) => void;
  setEnableRecommendations: (enabled: boolean) => void;
  setEnableTrends: (enabled: boolean) => void;
  setDisplayDensity: (density: DisplayDensity) => void;
  setShowAbstracts: (show: boolean) => void;
  setResultsPerPage: (count: ResultsPerPage) => void;
  setDefaultSort: (sort: DefaultSort) => void;
  resetToDefaults: () => void;
  importSettings: (settings: Partial<SettingsState>) => void;
}

const DEFAULT_SETTINGS: Omit<SettingsState, keyof ReturnType<typeof create<SettingsState>>> = {
  aiProvider: 'z-ai',
  aiApiKey: '',
  aiApiUrl: '',
  aiModel: '',
  enableSummarizer: true,
  enableChat: true,
  enableRecommendations: true,
  enableTrends: true,
  displayDensity: 'comfortable',
  showAbstracts: true,
  resultsPerPage: 20,
  defaultSort: 'relevance',
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,

      setAIProvider: (provider) => set({ aiProvider: provider }),
      setAIApiKey: (key) => set({ aiApiKey: key }),
      setAIApiUrl: (url) => set({ aiApiUrl: url }),
      setAIModel: (model) => set({ aiModel: model }),
      setEnableSummarizer: (enabled) => set({ enableSummarizer: enabled }),
      setEnableChat: (enabled) => set({ enableChat: enabled }),
      setEnableRecommendations: (enabled) => set({ enableRecommendations: enabled }),
      setEnableTrends: (enabled) => set({ enableTrends: enabled }),
      setDisplayDensity: (density) => set({ displayDensity: density }),
      setShowAbstracts: (show) => set({ showAbstracts: show }),
      setResultsPerPage: (count) => set({ resultsPerPage: count }),
      setDefaultSort: (sort) => set({ defaultSort: sort }),

      resetToDefaults: () => set(DEFAULT_SETTINGS),

      importSettings: (settings) => {
        const safeSettings: Partial<SettingsState> = {};
        if (settings.aiProvider) safeSettings.aiProvider = settings.aiProvider;
        if (settings.aiApiKey !== undefined) safeSettings.aiApiKey = settings.aiApiKey;
        if (settings.aiApiUrl !== undefined) safeSettings.aiApiUrl = settings.aiApiUrl;
        if (settings.aiModel !== undefined) safeSettings.aiModel = settings.aiModel;
        if (settings.enableSummarizer !== undefined) safeSettings.enableSummarizer = settings.enableSummarizer;
        if (settings.enableChat !== undefined) safeSettings.enableChat = settings.enableChat;
        if (settings.enableRecommendations !== undefined) safeSettings.enableRecommendations = settings.enableRecommendations;
        if (settings.enableTrends !== undefined) safeSettings.enableTrends = settings.enableTrends;
        if (settings.displayDensity) safeSettings.displayDensity = settings.displayDensity;
        if (settings.showAbstracts !== undefined) safeSettings.showAbstracts = settings.showAbstracts;
        if (settings.resultsPerPage) safeSettings.resultsPerPage = settings.resultsPerPage;
        if (settings.defaultSort) safeSettings.defaultSort = settings.defaultSort;
        set(safeSettings);
      },
    }),
    {
      name: 'physics-research-settings',
      version: 1,
    }
  )
);