import type { Paper } from '@/types/paper';

/**
 * Extracts the last name from an author string.
 * Handles formats: "Last, First", "First Last", "Last, F. M."
 */
function extractLastName(author: string): string {
  if (author.includes(',')) {
    return author.split(',')[0].trim();
  }
  const parts = author.trim().split(/\s+/);
  return parts[parts.length - 1];
}

/**
 * Formats a single author for BibTeX in "Last, First" format.
 */
function formatAuthorBibtex(author: string): string {
  if (author.includes(',')) {
    return author.trim();
  }
  const parts = author.trim().split(/\s+/);
  if (parts.length === 1) return author;
  const last = parts[parts.length - 1];
  const first = parts.slice(0, -1).join(' ');
  return `${last}, ${first}`;
}

/**
 * Sanitizes a string for use in a BibTeX cite key.
 * Removes non-alphanumeric characters and converts to lowercase.
 */
function sanitizeForCiteKey(str: string): string {
  return str
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .join('')
    .toLowerCase();
}

/**
 * Generates a citation key in the format "authorYEARtitleword".
 */
function generateCiteKey(paper: Paper): string {
  const firstAuthor = paper.authors[0] || 'unknown';
  const lastName = sanitizeForCiteKey(extractLastName(firstAuthor));
  const year = paper.year || new Date().getFullYear();
  const titleWords = paper.title
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean);
  const firstTitleWord = sanitizeForCiteKey(titleWords[0] || 'untitled');

  return `${lastName}${year}${firstTitleWord}`.substring(0, 60);
}

/**
 * Determines the BibTeX entry type based on the paper's journal reference or categories.
 */
function getEntryType(paper: Paper): string {
  const journalLower = (paper.journalRef || '').toLowerCase();
  if (journalLower.includes('phys. rev. lett')) return 'article';
  if (journalLower.includes('phys. rev')) return 'article';
  if (journalLower.includes('jhep')) return 'article';
  if (journalLower.includes('journal')) return 'article';
  if (journalLower.includes('proceedings') || journalLower.includes('conference')) return 'inproceedings';
  if (paper.categories.some(c => c.includes('physics'))) return 'article';

  // Default: use arXiv as "unpublished" preprint indicator
  if (paper.source === 'arXiv') return 'misc';
  return 'article';
}

/**
 * Wraps a BibTeX field value in braces if it contains special characters.
 */
function wrapField(value: string): string {
  if (!value) return '{}';
  if (value.includes('&') || value.includes('%') || value.includes('#')) {
    return `{${value}}`;
  }
  return `{${value}}`;
}

/**
 * Generates a BibTeX entry from a single Paper.
 */
export function paperToBibtex(paper: Paper): string {
  const entryType = getEntryType(paper);
  const citeKey = generateCiteKey(paper);

  const authors = paper.authors
    .map(formatAuthorBibtex)
    .join(' and ');

  const title = paper.title;
  const year = paper.year || new Date().getFullYear();
  const journal = paper.journalRef || '';
  const doi = paper.doi || '';

  const fields: string[] = [];
  fields.push(`  author    = ${wrapField(authors)}`);
  fields.push(`  title     = ${wrapField(title)}`);
  fields.push(`  year      = {${year}}`);

  if (journal) {
    fields.push(`  journal   = ${wrapField(journal)}`);
  }

  if (doi) {
    fields.push(`  doi       = ${wrapField(doi)}`);
  }

  if (paper.source === 'arXiv' && paper.id) {
    fields.push(`  eprint    = {${paper.id}}`);
    fields.push(`  archivePrefix = {arXiv}`);
  }

  if (paper.url || paper.sourceUrl) {
    fields.push(`  url       = ${wrapField(paper.url || paper.sourceUrl || '')}`);
  }

  if (paper.abstract) {
    const truncatedAbstract = paper.abstract.length > 500
      ? paper.abstract.substring(0, 497) + '...'
      : paper.abstract;
    fields.push(`  abstract  = ${wrapField(truncatedAbstract)}`);
  }

  if (paper.categories.length > 0) {
    fields.push(`  keywords  = ${wrapField(paper.categories.join(', '))}`);
  }

  return `@${entryType}{${citeKey},\n${fields.join(',\n')}\n}`;
}

/**
 * Generates BibTeX entries for multiple papers.
 */
export function papersToBibtex(papers: Paper[]): string {
  return papers.map(paperToBibtex).join('\n\n');
}

/**
 * Triggers a browser download of a .bib file containing BibTeX entries for the given papers.
 */
export function downloadBibtex(papers: Paper[]): void {
  const content = papersToBibtex(papers);
  const blob = new Blob([content], { type: 'application/x-bibtex;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `physics-papers-${new Date().toISOString().split('T')[0]}.bib`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}