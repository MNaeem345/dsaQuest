export type LanguageId = 'python' | 'javascript' | 'java' | 'cpp' | 'csharp';

export type Language = {
  id: LanguageId;
  label: string;
  /** Short text shown inside the coloured badge. */
  badge: string;
  color: string;
};

/** Keep this list in sync with the CHECK constraints in supabase/migrations/0002_languages.sql. */
export const LANGUAGES: Language[] = [
  { id: 'python', label: 'Python', badge: 'Py', color: '#4B8BBE' },
  { id: 'javascript', label: 'JavaScript', badge: 'JS', color: '#F7DF1E' },
  { id: 'java', label: 'Java', badge: 'Java', color: '#F89820' },
  { id: 'cpp', label: 'C++', badge: 'C++', color: '#659AD2' },
  { id: 'csharp', label: 'C#', badge: 'C#', color: '#B07CD8' },
];

export const DEFAULT_LANGUAGE: LanguageId = 'python';

export function isLanguageId(value: unknown): value is LanguageId {
  return LANGUAGES.some((l) => l.id === value);
}

export function getLanguage(id: LanguageId): Language {
  return LANGUAGES.find((l) => l.id === id) ?? LANGUAGES[0];
}