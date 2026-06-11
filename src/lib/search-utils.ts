import { Paper } from '@/types/paper';

/**
 * Normalize a string for deduplication: lowercase, strip punctuation, collapse whitespace
 */
function normalizeStr(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/\s+/g, '');
}

/**
 * Generate a dedup key from a paper title
 */
function dedupKey(title: string): string {
  return normalizeStr(title);
}

/**
 * Deduplicate papers from multiple sources.
 * Keep the one with the most metadata (prefer arXiv for PDF links).
 */
export function deduplicatePapers(papers: Paper[]): Paper[] {
  const map = new Map<string, Paper>();

  for (const paper of papers) {
    const key = dedupKey(paper.title);
    const existing = map.get(key);

    if (!existing) {
      map.set(key, paper);
    } else {
      // Merge: keep the version with more info
      const merged: Paper = {
        ...existing,
        // Prefer PDF from arXiv
        pdfUrl: paper.pdfUrl || existing.pdfUrl,
        // Prefer arXiv source label
        source: existing.source,
        // Keep longer abstract
        abstract: paper.abstract.length > existing.abstract.length ? paper.abstract : existing.abstract,
        // Keep DOI if one has it
        doi: paper.doi || existing.doi,
        // Max citations
        citations: Math.max(paper.citations ?? 0, existing.citations ?? 0),
        // Combine categories
        categories: [...new Set([...existing.categories, ...paper.categories])],
      };
      map.set(key, merged);
    }
  }

  return Array.from(map.values());
}

/**
 * Rank papers based on sort criteria
 */
export function rankPapers(
  papers: Paper[],
  sortBy: 'relevance' | 'newest' | 'citations' = 'relevance'
): Paper[] {
  const sorted = [...papers];

  switch (sortBy) {
    case 'newest':
      sorted.sort((a, b) => {
        const dateA = a.publishedDate ? new Date(a.publishedDate).getTime() : 0;
        const dateB = b.publishedDate ? new Date(b.publishedDate).getTime() : 0;
        return dateB - dateA;
      });
      break;

    case 'citations':
      sorted.sort((a, b) => {
        const citA = a.citations ?? 0;
        const citB = b.citations ?? 0;
        return citB - citA;
      });
      break;

    case 'relevance':
    default:
      // Keep original order from APIs (they sort by relevance)
      break;
  }

  return sorted;
}

/**
 * Topic expansion: given a query, generate related search suggestions
 */
const TOPIC_EXPANSIONS: Record<string, string[]> = {
  quantum: ['quantum field theory', 'quantum computing', 'quantum entanglement', 'quantum gravity', 'quantum information'],
  gravity: ['general relativity', 'gravitational waves', 'quantum gravity', 'modified gravity', 'dark matter'],
  dark: ['dark matter', 'dark energy', 'dark photon', 'dark sector', 'primordial black holes'],
  black: ['black hole', 'black hole thermodynamics', 'black hole entropy', 'black hole information', 'superradiance'],
  super: ['supersymmetry', 'superconductivity', 'superconductor', 'superfluid', 'supergravity'],
  condensed: ['condensed matter', 'topological insulator', 'quantum hall effect', 'strongly correlated systems'],
  particle: ['standard model', 'higgs boson', 'neutrino physics', 'quark', 'gauge theory'],
  astro: ['astrophysics', 'cosmology', 'gravitational waves', 'exoplanet', 'supernova'],
  nuclear: ['nuclear structure', 'nuclear reactions', 'heavy ion collisions', 'nuclear astrophysics'],
  plasma: ['plasma physics', 'fusion', 'magnetohydrodynamics', 'tokamak', 'laser plasma'],
  computational: ['numerical methods', 'molecular dynamics', 'density functional theory', 'monte carlo', 'lattice QCD'],
  nano: ['nanomaterials', 'graphene', 'carbon nanotubes', 'quantum dots', 'nanophotonics'],
  tensor: ['tensor networks', 'tensor calculus', 'energy-momentum tensor', 'diffusion tensor'],
  neural: ['neural networks', 'machine learning physics', 'physics-informed neural networks'],
  machine: ['machine learning physics', 'physics-informed ML', 'deep learning applications'],
  climate: ['climate physics', 'atmospheric dynamics', 'ocean circulation', 'climate modeling'],
};

export function getTopicSuggestions(query: string): string[] {
  const lower = query.toLowerCase().trim();
  const words = lower.split(/\s+/);

  const suggestions: string[] = [];
  const seen = new Set<string>();

  for (const word of words) {
    const expansions = TOPIC_EXPANSIONS[word];
    if (expansions) {
      for (const exp of expansions) {
        if (!seen.has(exp) && exp !== lower) {
          suggestions.push(exp);
          seen.add(exp);
        }
      }
    }
  }

  return suggestions.slice(0, 5);
}

/**
 * Popular physics search terms for the homepage
 */
export const POPULAR_SEARCHES: string[] = [
  'quantum computing',
  'gravitational waves',
  'dark matter',
  'superconductivity',
  'machine learning physics',
  'topological insulator',
  'higgs boson',
  'climate modeling',
  'fusion energy',
  'black holes',
];
