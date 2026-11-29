import { getSessionsForClass } from '../data/schedule';
import { getSubjectsForClass } from '../data/subjects';
import { parseAuthorBadge } from '../components/CreatorBadge';
import {
  Chapter,
  ClassId,
  CommunityItem,
  KisiKisiItem,
  MaterialPack,
  QuizQuestion,
  ScheduleSession,
  SubjectCategory,
  SubjectData,
  UserProgress
} from '../types';

function dedupById<T extends { id: string }>(items: T[]): T[] {
  const map = new Map<string, T>();
  items.forEach((item) => {
    if (item && item.id) map.set(item.id, item);
  });
  return Array.from(map.values());
}

export function getSubjectPacks(
  subject: SubjectData,
  progress: UserProgress,
  communityItems: CommunityItem[] = []
): MaterialPack[] {
  const packs: MaterialPack[] = [];

  const hasBuiltin =
    subject.kisiKisi.length > 0 || subject.chapters.length > 0 || subject.quizzes.length > 0;
  if (hasBuiltin) {
    packs.push({
      id: 'builtin',
      origin: 'builtin',
      subjectSlug: subject.slug,
      title: 'Materi Bawaan ASAS Hub',
      authorName: 'Tim ASAS Hub',
      classId: 'XI-B',
      roleNote: subject.sourceNote || 'Sumber bawaan kelas XI-B',
      kisiKisi: subject.kisiKisi,
      chapters: subject.chapters,
      quizzes: subject.quizzes
    });
  }

  const legacy = progress.importedContent[subject.slug];
  if (
    legacy &&
    ((legacy.kisiKisi && legacy.kisiKisi.length > 0) ||
      (legacy.chapters && legacy.chapters.length > 0) ||
      (legacy.quizzes && legacy.quizzes.length > 0))
  ) {
    packs.push({
      id: 'legacy-local',
      origin: 'local',
      subjectSlug: subject.slug,
      title: 'Paket Impor Tersimpan',
      authorName: 'Impor Perangkat Ini',
      classId: progress.selectedClass,
      kisiKisi: legacy.kisiKisi || [],
      chapters: legacy.chapters || [],
      quizzes: legacy.quizzes || []
    });
  }

  const localPacks = progress.importedPacks?.[subject.slug] || [];
  localPacks.forEach((lp) => {
    packs.push(lp);
  });

  communityItems
    .filter((c) => c.subject_slug === subject.slug)
    .forEach((c) => {
      packs.push({
        id: `community-${c.id}`,
        origin: 'community',
        subjectSlug: subject.slug,
        title: c.title,
        authorName: c.author_name,
        classId: c.payload_json?.classId,
        roleNote: c.payload_json?.roleNote,
        createdAt: c.created_at,
        kisiKisi: c.payload_json?.kisiKisi || [],
        chapters: c.payload_json?.chapters || [],
        quizzes: c.payload_json?.quizzes || []
      });
    });

  return packs;
}

export function getActivePackId(
  subject: SubjectData,
  progress: UserProgress,
  communityItems: CommunityItem[] = []
): string | null {
  const packs = getSubjectPacks(subject, progress, communityItems);
  if (packs.length === 0) return null;

  const saved = progress.selectedPackBySubject?.[subject.slug];
  if (saved === 'all' && packs.length > 1) return 'all';
  if (saved && packs.some((p) => p.id === saved)) return saved;

  const builtin = packs.find((p) => p.id === 'builtin');
  if (builtin) return builtin.id;

  const classMatch = packs.find((p) => p.classId === progress.selectedClass);
  if (classMatch) return classMatch.id;

  const allClassMatch = packs.find((p) => p.classId === 'ALL');
  if (allClassMatch) return allClassMatch.id;

  return packs[0].id;
}

export function getResolvedSubject(
  subject: SubjectData,
  progress: UserProgress,
  communityItems: CommunityItem[] = []
): SubjectData {
  const packs = getSubjectPacks(subject, progress, communityItems);
  const activeId = getActivePackId(subject, progress, communityItems);

  if (!activeId) return subject;

  if (activeId === 'all') {
    const kisiAll = dedupById<KisiKisiItem>(packs.flatMap((p) => p.kisiKisi));
    const chaptersAll = dedupById<Chapter>(packs.flatMap((p) => p.chapters));
    const quizzesAll = dedupById<QuizQuestion>(packs.flatMap((p) => p.quizzes));
    return {
      ...subject,
      kisiKisi: kisiAll,
      chapters: chaptersAll,
      quizzes: quizzesAll,
      sourceNote: `Menampilkan gabungan ${packs.length} sumber materi/kisi-kisi yang tersedia.`
    };
  }

  const activePack = packs.find((p) => p.id === activeId);
  if (!activePack) return subject;

  const parsedAuthor = parseAuthorBadge(activePack.authorName);
  const metaParts = [parsedAuthor.displayName];
  if (activePack.classId) {
    metaParts.push(activePack.classId === 'ALL' ? 'Semua Kelas' : activePack.classId);
  }
  if (activePack.roleNote) {
    metaParts.push(activePack.roleNote);
  }

  return {
    ...subject,
    kisiKisi: activePack.kisiKisi,
    chapters: activePack.chapters,
    quizzes: activePack.quizzes,
    sourceNote:
      activePack.id === 'builtin'
        ? subject.sourceNote
        : `Sumber aktif: "${activePack.title}" oleh ${metaParts.join(' · ')}. Cocokkan kembali dengan guru kelasmu bila perlu.`
  };
}

export function getSubjectReadiness(
  subject: SubjectData,
  progress: UserProgress
): {
  percent: number;
  checkedCount: number;
  totalKisi: number;
  hasContent: boolean;
} {
  const totalKisi = subject.kisiKisi.length;
  const hasContent =
    totalKisi > 0 || subject.chapters.length > 0 || subject.quizzes.length > 0;

  if (totalKisi === 0) {
    return {
      percent: 0,
      checkedCount: 0,
      totalKisi: 0,
      hasContent
    };
  }

  const checkedCount = subject.kisiKisi.filter((k) =>
    progress.checkedKisiIds.includes(k.id)
  ).length;

  return {
    percent: Math.round((checkedCount / totalKisi) * 100),
    checkedCount,
    totalKisi,
    hasContent
  };
}

export function getClassOverallReadiness(
  classId: ClassId,
  progress: UserProgress,
  communityItems: CommunityItem[] = []
): {
  percent: number;
  subjectsReadyCount: number;
  totalSubjects: number;
  checkedKisiTotal: number;
  totalKisi: number;
} {
  const subjects = getSubjectsForClass(classId).map((s) =>
    getResolvedSubject(s, progress, communityItems)
  );
  let totalKisi = 0;
  let checkedKisiTotal = 0;
  let subjectsReadyCount = 0;

  subjects.forEach((s) => {
    const r = getSubjectReadiness(s, progress);
    totalKisi += r.totalKisi;
    checkedKisiTotal += r.checkedCount;
    if (r.hasContent) subjectsReadyCount++;
  });

  const percent = totalKisi > 0 ? Math.round((checkedKisiTotal / totalKisi) * 100) : 0;

  return {
    percent,
    subjectsReadyCount,
    totalSubjects: subjects.length,
    checkedKisiTotal,
    totalKisi
  };
}

export function getNearestUpcomingSession(
  classId: ClassId,
  nowMs: number = Date.now()
): {
  session: ScheduleSession | null;
  status: 'upcoming' | 'ongoing' | 'finished';
  diffMs: number;
} {
  const sessions = getSessionsForClass(classId);

  for (const s of sessions) {
    const startMs = new Date(`${s.date}T${s.startTime}:00+07:00`).getTime();
    const endMs = new Date(`${s.date}T${s.endTime}:00+07:00`).getTime();

    if (nowMs >= startMs && nowMs <= endMs) {
      return { session: s, status: 'ongoing', diffMs: endMs - nowMs };
    }
    if (nowMs < startMs) {
      return { session: s, status: 'upcoming', diffMs: startMs - nowMs };
    }
  }

  return {
    session: sessions[sessions.length - 1] || null,
    status: 'finished',
    diffMs: 0
  };
}

export function formatCountdownParts(diffMs: number): {
  days: number;
  hours: string;
  minutes: string;
  seconds: string;
} {
  const safe = Math.max(0, Math.floor(diffMs / 1000));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return {
    days,
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0')
  };
}

export function getCategoryLabel(category: SubjectCategory): string {
  switch (category) {
    case 'wajib':
      return 'Umum';
    case 'pai':
      return 'PAI';
    case 'pilihan-sains':
      return 'Pilihan A-C';
    case 'pilihan-sosial':
      return 'Pilihan D-H';
    case 'pilihan-agama':
      return 'Keagamaan';
  }
}

export function getCategoryDotClass(category: SubjectCategory): string {
  switch (category) {
    case 'wajib':
      return 'bg-sky-400';
    case 'pai':
      return 'bg-emerald-400';
    case 'pilihan-sains':
      return 'bg-teal-300';
    case 'pilihan-sosial':
      return 'bg-amber-400';
    case 'pilihan-agama':
      return 'bg-zinc-400';
  }
}
