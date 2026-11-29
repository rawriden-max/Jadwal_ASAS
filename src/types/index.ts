export type ClassId =
  | 'XI-A'
  | 'XI-B'
  | 'XI-C'
  | 'XI-D'
  | 'XI-E'
  | 'XI-F'
  | 'XI-G'
  | 'XI-H';

export const ALL_CLASSES: ClassId[] = [
  'XI-A',
  'XI-B',
  'XI-C',
  'XI-D',
  'XI-E',
  'XI-F',
  'XI-G',
  'XI-H'
];

export type SubjectSlug =
  | 'bahasa-indonesia'
  | 'al-quran-hadis'
  | 'sejarah'
  | 'bahasa-inggris'
  | 'akidah-akhlak'
  | 'informatika'
  | 'sosiologi'
  | 'matematika'
  | 'fikih'
  | 'biologi'
  | 'ushul-fikih'
  | 'matematika-tl'
  | 'sejarah-tl'
  | 'ilmu-tafsir'
  | 'ski'
  | 'kimia'
  | 'geografi'
  | 'ilmu-hadis'
  | 'pendidikan-pancasila'
  | 'fisika'
  | 'ekonomi'
  | 'bahasa-arab';

export type SubjectCategory = 'wajib' | 'pai' | 'pilihan-sains' | 'pilihan-sosial' | 'pilihan-agama';

export interface ScheduleSession {
  id: string;
  date: string; // YYYY-MM-DD
  dayLabel: string;
  shortDate: string;
  startTime: string;
  endTime: string;
  subjectSlug: SubjectSlug;
  classes: ClassId[];
}

export interface ScheduleDay {
  date: string;
  dayName: string;
  fullLabel: string;
  shortLabel: string;
  sessions: ScheduleSession[];
}

export interface KisiKisiItem {
  id: string;
  code: string;
  topic: string;
  indicator: string;
}

export type ChapterBlockType = 'concept' | 'cause-effect' | 'formula' | 'example';

export interface ChapterBlock {
  type: ChapterBlockType;
  title: string;
  content: string;
  formula?: string;
  points?: string[];
  answer?: string;
  images?: string[];
}

export interface Chapter {
  id: string;
  code: string;
  title: string;
  summary: string;
  blocks: ChapterBlock[];
}

export interface QuizQuestion {
  id: string;
  type?: 'mcq' | 'tf';
  points?: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  kisiCode?: string;
}

export interface SubjectData {
  slug: SubjectSlug;
  name: string;
  shortName: string;
  category: SubjectCategory;
  classes: ClassId[];
  iconName: string;
  isDemo?: boolean;
  sourceNote?: string;
  kisiKisi: KisiKisiItem[];
  chapters: Chapter[];
  quizzes: QuizQuestion[];
  tips: string[];
}

export interface QuizHistoryEntry {
  id: string;
  subjectSlug: SubjectSlug;
  mode: 'practice' | 'exam';
  score: number;
  earnedPoints?: number;
  maxPoints?: number;
  correctCount: number;
  totalCount: number;
  durationSec: number;
  timestamp: string;
}

export interface ImportedSubjectContent {
  chapters: Chapter[];
  quizzes: QuizQuestion[];
  kisiKisi: KisiKisiItem[];
}

export interface MaterialPack {
  id: string;
  origin: 'builtin' | 'local' | 'community';
  subjectSlug: SubjectSlug;
  title: string;
  authorName: string;
  classId?: ClassId | 'ALL';
  roleNote?: string;
  createdAt?: string;
  kisiKisi: KisiKisiItem[];
  chapters: Chapter[];
  quizzes: QuizQuestion[];
}

export interface UserProgress {
  selectedClass: ClassId;
  theme: 'dark' | 'light';
  checkedKisiIds: string[];
  bookmarkedSlugs: SubjectSlug[];
  pinnedSlugs: SubjectSlug[];
  quizHistory: QuizHistoryEntry[];
  importedContent: Partial<Record<SubjectSlug, ImportedSubjectContent>>;
  importedPacks?: Partial<Record<SubjectSlug, MaterialPack[]>>;
  selectedPackBySubject?: Partial<Record<SubjectSlug, string>>;
  ownedCommunityIds?: string[];
  chatDisplayName?: string;
  ownedDiscussionIds?: string[];
  h1Checklist: string[];
}

export interface SharedQuizPayload {
  v: 1;
  title: string;
  subjectSlug: SubjectSlug;
  author?: string;
  classId?: ClassId | 'ALL';
  roleNote?: string;
  quizzes: QuizQuestion[];
  chapters?: Chapter[];
  kisiKisi?: KisiKisiItem[];
}

export interface CommunityItem {
  id: string;
  subject_slug: SubjectSlug;
  type: 'quiz' | 'chapter' | 'kisi';
  title: string;
  author_name: string;
  payload_json: {
    classId?: ClassId | 'ALL';
    roleNote?: string;
    quizzes?: QuizQuestion[];
    chapters?: Chapter[];
    kisiKisi?: KisiKisiItem[];
  };
  created_at: string;
}

export interface DiscussionMessage {
  id: string;
  room_id: string;
  author_name: string;
  class_id: ClassId;
  content: string;
  reply_to_id?: string | null;
  reply_to_author?: string | null;
  reply_to_excerpt?: string | null;
  created_at: string;
}

export type BadgeTone = 'emerald' | 'gold' | 'maroon' | 'cream';

export interface DiscussionUserRole {
  normalized_name: string;
  display_name: string;
  badge_label?: string | null;
  badge_tone?: BadgeTone;
  muted_until?: string | null;
  updated_at: string;
}
