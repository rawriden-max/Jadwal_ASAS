import {
  ALL_CLASSES,
  Chapter,
  ClassId,
  ImportedSubjectContent,
  KisiKisiItem,
  MaterialPack,
  QuizHistoryEntry,
  QuizQuestion,
  SubjectSlug,
  UserProgress
} from '../types';

const STORAGE_KEY = 'asas_hub_man19_progress_v2';

export const DEFAULT_PROGRESS: UserProgress = {
  selectedClass: 'XI-A',
  theme: 'light',
  checkedKisiIds: [],
  bookmarkedSlugs: [],
  pinnedSlugs: [],
  quizHistory: [],
  importedContent: {},
  importedPacks: {},
  selectedPackBySubject: {},
  ownedCommunityIds: [],
  chatDisplayName: '',
  ownedDiscussionIds: [],
  h1Checklist: []
};

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('asas_hub_man19_progress_v1');
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const validClass = ALL_CLASSES.includes(parsed.selectedClass as ClassId)
      ? (parsed.selectedClass as ClassId)
      : 'XI-A';
    return {
      selectedClass: validClass,
      theme: 'light',
      checkedKisiIds: Array.isArray(parsed.checkedKisiIds) ? parsed.checkedKisiIds : [],
      bookmarkedSlugs: Array.isArray(parsed.bookmarkedSlugs) ? parsed.bookmarkedSlugs : [],
      pinnedSlugs: Array.isArray(parsed.pinnedSlugs) ? parsed.pinnedSlugs : [],
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
      importedContent:
        parsed.importedContent && typeof parsed.importedContent === 'object'
          ? parsed.importedContent
          : {},
      importedPacks:
        parsed.importedPacks && typeof parsed.importedPacks === 'object'
          ? parsed.importedPacks
          : {},
      selectedPackBySubject:
        parsed.selectedPackBySubject && typeof parsed.selectedPackBySubject === 'object'
          ? parsed.selectedPackBySubject
          : {},
      ownedCommunityIds: Array.isArray(parsed.ownedCommunityIds) ? parsed.ownedCommunityIds : [],
      chatDisplayName: typeof parsed.chatDisplayName === 'string' ? parsed.chatDisplayName : '',
      ownedDiscussionIds: Array.isArray(parsed.ownedDiscussionIds) ? parsed.ownedDiscussionIds : [],
      h1Checklist: Array.isArray(parsed.h1Checklist) ? parsed.h1Checklist : []
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function mergeImportedContent(
  current: Partial<Record<SubjectSlug, ImportedSubjectContent>>,
  slug: SubjectSlug,
  incoming: Partial<{
    chapters: Chapter[];
    quizzes: QuizQuestion[];
    kisiKisi: KisiKisiItem[];
  }>
): Partial<Record<SubjectSlug, ImportedSubjectContent>> {
  const existing = current[slug] || { chapters: [], quizzes: [], kisiKisi: [] };

  const dedupById = <T extends { id: string }>(base: T[], extra: T[] = []): T[] => {
    const map = new Map<string, T>();
    base.forEach((item) => map.set(item.id, item));
    extra.forEach((item) => {
      if (item && item.id) map.set(item.id, item);
    });
    return Array.from(map.values());
  };

  return {
    ...current,
    [slug]: {
      chapters: dedupById(existing.chapters, incoming.chapters),
      quizzes: dedupById(existing.quizzes, incoming.quizzes),
      kisiKisi: dedupById(existing.kisiKisi, incoming.kisiKisi)
    }
  };
}

export function appendQuizHistory(
  history: QuizHistoryEntry[],
  entry: QuizHistoryEntry
): QuizHistoryEntry[] {
  return [entry, ...history].slice(0, 60);
}

export function addImportedPack(
  current: Partial<Record<SubjectSlug, MaterialPack[]>> | undefined,
  pack: MaterialPack
): Partial<Record<SubjectSlug, MaterialPack[]>> {
  const existing = current?.[pack.subjectSlug] || [];
  const filtered = existing.filter((p) => p.id !== pack.id);
  return {
    ...(current || {}),
    [pack.subjectSlug]: [pack, ...filtered]
  };
}

export function removeImportedPack(
  current: Partial<Record<SubjectSlug, MaterialPack[]>> | undefined,
  slug: SubjectSlug,
  packId: string
): Partial<Record<SubjectSlug, MaterialPack[]>> {
  const existing = current?.[slug] || [];
  return {
    ...(current || {}),
    [slug]: existing.filter((p) => p.id !== packId)
  };
}
