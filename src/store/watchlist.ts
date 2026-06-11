import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Paper } from '@/types/paper';

interface WatchlistState {
  papers: Paper[];
  addPaper: (paper: Paper) => void;
  removePaper: (id: string) => void;
  hasPaper: (id: string) => boolean;
  clearAll: () => void;
  paperCount: () => number;
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      papers: [],

      addPaper: (paper: Paper) => {
        set((state) => {
          if (state.papers.some((p) => p.id === paper.id)) return state;
          return { papers: [paper, ...state.papers] };
        });
      },

      removePaper: (id: string) => {
        set((state) => ({
          papers: state.papers.filter((p) => p.id !== id),
        }));
      },

      hasPaper: (id: string) => {
        return get().papers.some((p) => p.id === id);
      },

      clearAll: () => {
        set({ papers: [] });
      },

      paperCount: () => {
        return get().papers.length;
      },
    }),
    {
      name: 'physics-watchlist',
    }
  )
);
