import { SubjectSlug } from '../types';

export type RumpunKey = 'sains' | 'teksos' | 'pai' | 'bahasa';

export interface SubjectPastelTheme {
  rumpun: RumpunKey;
  label: string;
  iconBox: string;
  pill: string;
  ringHex: string;
  hoverGlow: string;
  borderAccent: string;
}

const THEMES: Record<RumpunKey, SubjectPastelTheme> = {
  sains: {
    rumpun: 'sains',
    label: 'Sains & Hitungan',
    iconBox: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
    pill: 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/25',
    ringHex: '#D97706',
    hoverGlow: 'hover:shadow-[0_12px_28px_-10px_rgba(245,158,11,0.28)] hover:border-amber-300/80 dark:hover:border-amber-400/40',
    borderAccent: 'border-amber-400/50'
  },
  teksos: {
    rumpun: 'teksos',
    label: 'Teknologi & Sosial',
    iconBox: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300',
    pill: 'bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/25',
    ringHex: '#4F46E5',
    hoverGlow: 'hover:shadow-[0_12px_28px_-10px_rgba(79,70,229,0.24)] hover:border-indigo-300/80 dark:hover:border-indigo-400/40',
    borderAccent: 'border-indigo-400/50'
  },
  pai: {
    rumpun: 'pai',
    label: 'PAI & Keagamaan',
    iconBox: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300',
    pill: 'bg-violet-50 text-violet-700 border-violet-200/80 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/25',
    ringHex: '#7C3AED',
    hoverGlow: 'hover:shadow-[0_12px_28px_-10px_rgba(124,58,237,0.24)] hover:border-violet-300/80 dark:hover:border-violet-400/40',
    borderAccent: 'border-violet-400/50'
  },
  bahasa: {
    rumpun: 'bahasa',
    label: 'Bahasa & Umum',
    iconBox: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/25',
    ringHex: '#059669',
    hoverGlow: 'hover:shadow-[0_12px_28px_-10px_rgba(16,185,129,0.24)] hover:border-emerald-300/80 dark:hover:border-emerald-400/40',
    borderAccent: 'border-emerald-400/50'
  }
};

const SLUG_RUMPUN: Record<SubjectSlug, RumpunKey> = {
  matematika: 'sains',
  'matematika-tl': 'sains',
  fisika: 'sains',
  kimia: 'sains',
  biologi: 'sains',
  informatika: 'teksos',
  sejarah: 'teksos',
  'sejarah-tl': 'teksos',
  sosiologi: 'teksos',
  geografi: 'teksos',
  ekonomi: 'teksos',
  'al-quran-hadis': 'pai',
  'akidah-akhlak': 'pai',
  fikih: 'pai',
  'ushul-fikih': 'pai',
  ski: 'pai',
  'ilmu-tafsir': 'pai',
  'ilmu-hadis': 'pai',
  'bahasa-indonesia': 'bahasa',
  'bahasa-inggris': 'bahasa',
  'bahasa-arab': 'bahasa',
  'pendidikan-pancasila': 'bahasa'
};

export function getSubjectTheme(slug: SubjectSlug): SubjectPastelTheme {
  return THEMES[SLUG_RUMPUN[slug] || 'teksos'];
}
