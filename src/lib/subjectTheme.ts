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
    iconBox: 'bg-[#FDF3E3] text-[#9A5B13]',
    pill: 'bg-[#FDF3E3] text-[#8F5310] border-[#EBD2A7]',
    ringHex: '#C2852A',
    hoverGlow: 'hover:shadow-[0_12px_28px_-10px_rgba(194,133,42,0.28)] hover:border-[#D9AE68]',
    borderAccent: 'border-[#EBD2A7]'
  },
  teksos: {
    rumpun: 'teksos',
    label: 'Teknologi & Sosial',
    iconBox: 'bg-[#F9EAEC] text-[#7A1C2A]',
    pill: 'bg-[#F9EAEC] text-[#7A1C2A] border-[#E4B8BF]',
    ringHex: '#7A1C2A',
    hoverGlow: 'hover:shadow-[0_12px_28px_-10px_rgba(122,28,42,0.22)] hover:border-[#C97B86]',
    borderAccent: 'border-[#E4B8BF]'
  },
  pai: {
    rumpun: 'pai',
    label: 'PAI & Keagamaan',
    iconBox: 'bg-[#F3ECF8] text-[#5B2E7A]',
    pill: 'bg-[#F3ECF8] text-[#5B2E7A] border-[#D9C6E8]',
    ringHex: '#6B368F',
    hoverGlow: 'hover:shadow-[0_12px_28px_-10px_rgba(107,54,143,0.22)] hover:border-[#B693D4]',
    borderAccent: 'border-[#D9C6E8]'
  },
  bahasa: {
    rumpun: 'bahasa',
    label: 'Bahasa & Umum',
    iconBox: 'bg-[#EBF4EE] text-[#1F5E3B]',
    pill: 'bg-[#EBF4EE] text-[#1F5E3B] border-[#C1DFCB]',
    ringHex: '#256B45',
    hoverGlow: 'hover:shadow-[0_12px_28px_-10px_rgba(37,107,69,0.20)] hover:border-[#8DC1A0]',
    borderAccent: 'border-[#C1DFCB]'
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
