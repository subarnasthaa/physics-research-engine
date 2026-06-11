import { CategoryInfo } from '@/types/paper';

export const categories: CategoryInfo[] = [
  {
    id: 'quantum-field-theory',
    name: 'Quantum Field Theory',
    description: 'Fundamental framework combining quantum mechanics and special relativity',
    icon: '⚛️',
    arXivCategories: ['hep-th', 'quant-ph'],
    inspireQuery: 'quantum field theory',
    color: 'from-purple-500/20 to-violet-500/20',
  },
  {
    id: 'quantum-mechanics',
    name: 'Quantum Mechanics',
    description: 'Foundations of quantum physics, wave functions, and measurements',
    icon: '🌀',
    arXivCategories: ['quant-ph'],
    inspireQuery: 'quantum mechanics',
    color: 'from-cyan-500/20 to-teal-500/20',
  },
  {
    id: 'condensed-matter',
    name: 'Condensed Matter Physics',
    description: 'Study of matter in its solid and liquid phases',
    icon: '🔬',
    arXivCategories: ['cond-mat'],
    inspireQuery: 'condensed matter',
    color: 'from-amber-500/20 to-orange-500/20',
  },
  {
    id: 'astrophysics-cosmology',
    name: 'Astrophysics & Cosmology',
    description: 'Physics of celestial objects, universe origin and evolution',
    icon: '🌌',
    arXivCategories: ['astro-ph'],
    inspireQuery: 'astrophysics cosmology',
    color: 'from-indigo-500/20 to-blue-500/20',
  },
  {
    id: 'particle-physics',
    name: 'Particle Physics',
    description: 'Study of fundamental particles and their interactions',
    icon: '💥',
    arXivCategories: ['hep-ph', 'hep-ex'],
    inspireQuery: 'particle physics',
    color: 'from-rose-500/20 to-pink-500/20',
  },
  {
    id: 'nuclear-physics',
    name: 'Nuclear Physics',
    description: 'Structure and behavior of atomic nuclei',
    icon: '☢️',
    arXivCategories: ['nucl-th', 'nucl-ex'],
    inspireQuery: 'nuclear physics',
    color: 'from-green-500/20 to-emerald-500/20',
  },
  {
    id: 'plasma-physics',
    name: 'Plasma Physics',
    description: 'Study of ionized gases and plasma phenomena',
    icon: '⚡',
    arXivCategories: ['physics.plasm-ph'],
    inspireQuery: 'plasma physics',
    color: 'from-yellow-500/20 to-lime-500/20',
  },
  {
    id: 'statistical-physics',
    name: 'Statistical Physics',
    description: 'Statistical methods applied to physical systems',
    icon: '📊',
    arXivCategories: ['cond-mat.stat-mech', 'physics.stat-mech'],
    inspireQuery: 'statistical physics',
    color: 'from-sky-500/20 to-blue-500/20',
  },
  {
    id: 'nanotechnology',
    name: 'Nanotechnology',
    description: 'Manipulation of matter at atomic and molecular scales',
    icon: '🧪',
    arXivCategories: ['cond-mat.mes-hall', 'cond-mat.mtrl-sci'],
    inspireQuery: 'nanotechnology',
    color: 'from-fuchsia-500/20 to-purple-500/20',
  },
  {
    id: 'general-relativity',
    name: 'General Relativity',
    description: 'Einstein\'s theory of gravity and spacetime curvature',
    icon: '🕳️',
    arXivCategories: ['gr-qc', 'hep-th'],
    inspireQuery: 'general relativity',
    color: 'from-stone-500/20 to-neutral-500/20',
  },
  {
    id: 'computational-physics',
    name: 'Computational Physics',
    description: 'Numerical methods and simulations in physics',
    icon: '💻',
    arXivCategories: ['physics.comp-ph'],
    inspireQuery: 'computational physics',
    color: 'from-teal-500/20 to-cyan-500/20',
  },
  {
    id: 'biomedical-physics',
    name: 'Biomedical Physics',
    description: 'Physics applications in medicine and biology',
    icon: '🧬',
    arXivCategories: ['physics.med-ph', 'q-bio'],
    inspireQuery: 'biomedical physics',
    color: 'from-emerald-500/20 to-green-500/20',
  },
  {
    id: 'atmospheric-physics',
    name: 'Atmospheric Physics',
    description: 'Physics of Earth\'s atmosphere and climate',
    icon: '🌤️',
    arXivCategories: ['physics.ao-ph'],
    inspireQuery: 'atmospheric physics',
    color: 'from-blue-500/20 to-sky-500/20',
  },
];

export function getCategoryById(id: string): CategoryInfo | undefined {
  return categories.find(c => c.id === id);
}

export function getArXivQuery(categoryId: string): string {
  const cat = getCategoryById(categoryId);
  if (!cat) return '';
  return cat.arXivCategories.map(c => `cat:${c}`).join('+OR+');
}

export function getInspireQuery(categoryId: string): string {
  const cat = getCategoryById(categoryId);
  if (!cat) return '';
  return cat.inspireQuery;
}
