import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Paper } from '@/types/paper';

export interface Collection {
  id: string;
  name: string;
  color: string;
  papers: Paper[];
  createdAt: string;
}

interface CollectionsState {
  collections: Collection[];
  createCollection: (name: string, color: string) => void;
  deleteCollection: (id: string) => void;
  renameCollection: (id: string, name: string) => void;
  addPaperToCollection: (collectionId: string, paper: Paper) => void;
  removePaperFromCollection: (collectionId: string, paperId: string) => void;
  getCollection: (id: string) => Collection | undefined;
}

function generateId(): string {
  return `col-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

const defaultCollections: Collection[] = [
  {
    id: 'col-favorites',
    name: 'Favorites',
    color: 'amber',
    papers: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'col-to-read',
    name: 'To Read',
    color: 'emerald',
    papers: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'col-important',
    name: 'Important',
    color: 'rose',
    papers: [],
    createdAt: new Date().toISOString(),
  },
];

export const useCollectionsStore = create<CollectionsState>()(
  persist(
    (set, get) => ({
      collections: defaultCollections,

      createCollection: (name: string, color: string) => {
        const newCollection: Collection = {
          id: generateId(),
          name,
          color,
          papers: [],
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          collections: [...state.collections, newCollection],
        }));
      },

      deleteCollection: (id: string) => {
        set((state) => ({
          collections: state.collections.filter((c) => c.id !== id),
        }));
      },

      renameCollection: (id: string, name: string) => {
        set((state) => ({
          collections: state.collections.map((c) =>
            c.id === id ? { ...c, name } : c
          ),
        }));
      },

      addPaperToCollection: (collectionId: string, paper: Paper) => {
        set((state) => ({
          collections: state.collections.map((c) => {
            if (c.id !== collectionId) return c;
            if (c.papers.some((p) => p.id === paper.id)) return c;
            return { ...c, papers: [paper, ...c.papers] };
          }),
        }));
      },

      removePaperFromCollection: (collectionId: string, paperId: string) => {
        set((state) => ({
          collections: state.collections.map((c) => {
            if (c.id !== collectionId) return c;
            return {
              ...c,
              papers: c.papers.filter((p) => p.id !== paperId),
            };
          }),
        }));
      },

      getCollection: (id: string) => {
        return get().collections.find((c) => c.id === id);
      },
    }),
    {
      name: 'physics-collections',
    }
  )
);