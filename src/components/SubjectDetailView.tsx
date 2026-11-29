import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  FilePlus2,
  Grid,
  Layers,
  Lightbulb,
  Pin,
  Play,
  RefreshCw,
  RotateCcw,
  Square,
  Trash2,
  UserCheck,
  X,
  XCircle
} from 'lucide-react';
import { getSessionForSubjectAndClass } from '../data/schedule';
import { getSubjectTheme } from '../lib/subjectTheme';
import { getSubjectReadiness } from '../lib/subjectUtils';
import {
  ClassId,
  MaterialPack,
  QuizHistoryEntry,
  SubjectData,
  SubjectSlug,
  UserProgress
} from '../types';
import { MathRenderer } from './MathRenderer';
import { SubjectIcon } from './SubjectIcon';
import { CreatorBadge, parseAuthorBadge } from './CreatorBadge';

interface SubjectDetailViewProps {
  subject: SubjectData;
  selectedClass: ClassId;
  progress: UserProgress;
  initialTab?: 'kisi' | 'materi' | 'kuis';
  packs?: MaterialPack[];
  activePackId?: string | null;
  onSelectPack?: (slug: SubjectSlug, packId: string) => void;
  onDeleteLocalPack?: (slug: SubjectSlug, packId: string) => void;
  ownedCommunityIds?: string[];
  onDeleteCommunityPack?: (slug: SubjectSlug, packId: string) => void;
  onRefreshCommunity?: () => void;
  loadingCommunity?: boolean;
  communityError?: string;
  onBack: () => void;
  onToggleKisi: (kisiId: string) => void;
  onToggleBookmark: (slug: SubjectSlug) => void;
  onTogglePin: (slug: SubjectSlug) => void;
  onRecordQuizResult: (entry: QuizHistoryEntry) => void;
  onOpenImportModal: (slug: SubjectSlug) => void;
}

type StudyTab = 'kisi' | 'materi' | 'kuis';
type QuizMode = 'idle' | 'practice' | 'exam';

export const SubjectDetailView: React.FC<SubjectDetailViewProps> = ({
  subject,
  selectedClass,
  progress,
  initialTab = 'kisi',
  packs = [],
  activePackId = null,
  onSelectPack,
  onDeleteLocalPack,
  ownedCommunityIds = [],
  onDeleteCommunityPack,
  onRefreshCommunity,
  loadingCommunity = false,
  communityError = '',
  onBack,
  onToggleKisi,
  onToggleBookmark,
  onTogglePin,
  onRecordQuizResult,
  onOpenImportModal
}) => {
  const [activeTab, setActiveTab] = useState<StudyTab>(initialTab);
  const [tipsOpen, setTipsOpen] = useState(false);
  const [noteDismissed, setNoteDismissed] = useState(false);
  const [zoomedSlide, setZoomedSlide] = useState<string | null>(null);

  // Quiz state
  const [quizMode, setQuizMode] = useState<QuizMode>('idle');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examSecondsLeft, setExamSecondsLeft] = useState(0);
  const [examStartMs, setExamStartMs] = useState(0);
  const [mobileNumDrawerOpen, setMobileNumDrawerOpen] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, subject.slug]);

  useEffect(() => {
    setQuizMode('idle');
    setCurrentIdx(0);
    setSelectedAnswers({});
    setExamSubmitted(false);
    setNoteDismissed(false);
    setZoomedSlide(null);
  }, [subject.slug]);

  useEffect(() => {
    if (!zoomedSlide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomedSlide(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomedSlide]);

  useEffect(() => {
    if (quizMode !== 'exam' || examSubmitted) return;
    const id = window.setInterval(() => {
      setExamSecondsLeft((prev) => {
        if (prev <= 1) {
          finishExam(selectedAnswers);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizMode, examSubmitted]);

  const pTheme = getSubjectTheme(subject.slug);

  const session = useMemo(
    () => getSessionForSubjectAndClass(subject.slug, selectedClass),
    [subject.slug, selectedClass]
  );

  const readiness = useMemo(
    () => getSubjectReadiness(subject, progress),
    [subject, progress]
  );

  const subjectHistory = useMemo(
    () => progress.quizHistory.filter((h) => h.subjectSlug === subject.slug).slice(0, 5),
    [progress.quizHistory, subject.slug]
  );

  const bookmarked = progress.bookmarkedSlugs.includes(subject.slug);
  const pinned = progress.pinnedSlugs.includes(subject.slug);

  const liveQuizPoints = useMemo(() => {
    let earned = 0;
    let max = 0;
    subject.quizzes.forEach((q, idx) => {
      const pts = q.points ?? 10;
      max += pts;
      if (selectedAnswers[idx] === q.correctIndex) {
        earned += pts;
      }
    });
    return { earned, max };
  }, [subject.quizzes, selectedAnswers]);

  const startQuiz = (mode: 'practice' | 'exam') => {
    if (subject.quizzes.length === 0) return;
    setQuizMode(mode);
    setCurrentIdx(0);
    setSelectedAnswers({});
    setExamSubmitted(false);
    setMobileNumDrawerOpen(false);
    setExamStartMs(Date.now());
    setExamSecondsLeft(Math.max(120, subject.quizzes.length * 90));
  };

  const finishExam = (answersMap: Record<number, number>) => {
    if (examSubmitted) return;
    setExamSubmitted(true);
    let correct = 0;
    let earnedPoints = 0;
    let maxPoints = 0;
    subject.quizzes.forEach((q, idx) => {
      const pts = q.points ?? 10;
      maxPoints += pts;
      if (answersMap[idx] === q.correctIndex) {
        correct++;
        earnedPoints += pts;
      }
    });
    const total = subject.quizzes.length;
    const score = maxPoints > 0 ? Math.round((earnedPoints / maxPoints) * 100) : 0;
    const durationSec = Math.max(1, Math.round((Date.now() - examStartMs) / 1000));
    onRecordQuizResult({
      id: `qh-${Date.now()}`,
      subjectSlug: subject.slug,
      mode: quizMode === 'exam' ? 'exam' : 'practice',
      score,
      earnedPoints,
      maxPoints,
      correctCount: correct,
      totalCount: total,
      durationSec,
      timestamp: new Date().toISOString()
    });
  };

  const handleSelectOption = (optIdx: number) => {
    if (quizMode === 'exam' && examSubmitted) return;
    if (quizMode === 'practice' && selectedAnswers[currentIdx] !== undefined) return;
    setSelectedAnswers((prev) => ({ ...prev, [currentIdx]: optIdx }));
  };

  const formatTimer = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const currentQuestion = subject.quizzes[currentIdx];
  const disclaimerText =
    subject.sourceNote ||
    'Catatan: Kisi-kisi ini diambil dari kelas XI-B. Karena guru pengampu tiap kelas dapat berbeda, perhatikan dan cocokkan kembali dengan kisi-kisi dari guru kelasmu.';

  return (
    <div className="space-y-5 pb-20 md:pb-6">
      {/* Disclaimer Notification */}
      {readiness.hasContent && !noteDismissed && (
        <div
          role="status"
          className="rounded-2xl border border-[#EBD2A7] bg-[#FDF3E3]/85 px-4 py-3 flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs text-[#6B400E] leading-relaxed">
            <AlertCircle className="w-4 h-4 text-[#C2852A] shrink-0 mt-0.5" />
            <div className="font-novel">
              <strong className="font-sans font-semibold">Perhatian Perbedaan Kisi-Kisi Guru: </strong>
              <span>{disclaimerText}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setNoteDismissed(true)}
            aria-label="Tutup pemberitahuan sumber kisi-kisi"
            className="h-7 w-7 rounded-lg inline-flex items-center justify-center text-[#8F5310]/70 hover:text-[#6B400E] shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header Card */}
      <div className="rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] shadow-[0_2px_12px_rgba(74,14,26,0.04)] p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[40px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] hover:border-[#7A1C2A] text-xs font-semibold text-[#4A2E33] inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onTogglePin(subject.slug)}
              aria-pressed={pinned}
              className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${pinned
                ? 'border-[#C97B86] bg-[#F9EAEC] text-[#7A1C2A]'
                : 'border-[#E8DCCB] bg-[#FBF6EE] text-[#5C4449]'
                }`}
            >
              <Pin className="w-3.5 h-3.5" fill={pinned ? 'currentColor' : 'none'} />
              <span className="hidden sm:inline">{pinned ? 'Dipin' : 'Pin Fokus'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleBookmark(subject.slug)}
              aria-pressed={bookmarked}
              className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${bookmarked
                ? 'border-[#C97B86] bg-[#F9EAEC] text-[#7A1C2A]'
                : 'border-[#E8DCCB] bg-[#FBF6EE] text-[#5C4449]'
                }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={bookmarked ? 'currentColor' : 'none'} />
              <span className="hidden sm:inline">{bookmarked ? 'Disimpan' : 'Bookmark'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${pTheme.iconBox}`}
            >
              <SubjectIcon name={subject.iconName} className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#23171A]">
                {subject.name}
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-xs font-mono-num text-[#7A6469]">
                {session && (
                  <span>
                    {session.dayLabel} · {session.startTime} - {session.endTime} WIB
                  </span>
                )}
              </div>
            </div>
          </div>

          {readiness.totalKisi > 0 && (
            <div className="sm:w-56 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#7A6469]">
                  Kesiapan ({readiness.checkedCount}/{readiness.totalKisi})
                </span>
                <span className="font-mono-num font-bold text-[#7A1C2A]">
                  {readiness.percent}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#F5EDE0] overflow-hidden">
                <div
                  className="h-full bg-[#7A1C2A] transition-all duration-300"
                  style={{ width: `${readiness.percent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Quick Tips Collapsible */}
        <div className="rounded-xl bg-[#FBF6EE] border border-[#E8DCCB]/70 overflow-hidden">
          <button
            type="button"
            onClick={() => setTipsOpen((o) => !o)}
            aria-expanded={tipsOpen}
            className="w-full min-h-[44px] px-4 py-2 flex items-center justify-between text-xs font-semibold text-[#4A2E33]"
          >
            <span className="inline-flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-[#C2852A]" />
              <span>Quick Tips Mapel Ini ({subject.tips.length})</span>
            </span>
            {tipsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {tipsOpen && (
            <div className="px-4 pb-3.5 pt-2 border-t border-[#E8DCCB]/70">
              {subject.tips.length === 0 ? (
                <p className="font-novel text-xs text-[#7A6469]">
                  Belum ada tips spesifik untuk mapel ini. Gunakan panduan umum di tab Tips ASAS.
                </p>
              ) : (
                <ul className="font-novel space-y-1.5 text-xs text-[#4A2E33] list-disc pl-4">
                  {subject.tips.map((tip, idx) => (
                    <li key={idx}>
                      <MathRenderer text={tip} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sumber Kisi-Kisi & Materi (Contributor / Class Pack Switcher) */}
      <div className="rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] shadow-[0_2px_12px_rgba(74,14,26,0.04)] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-[#7A1C2A] shrink-0" />
            <div>
              <h2 className="font-display text-sm font-bold text-[#23171A]">
                Sumber Kisi-Kisi & Materi ({packs.length})
              </h2>
              <p className="text-[11px] text-[#7A6469]">
                Pilih versi kisi-kisi atau catatan yang cocok dengan kelas {selectedClass} atau PJ mapelmu.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onRefreshCommunity && (
              <button
                type="button"
                onClick={onRefreshCommunity}
                disabled={loadingCommunity}
                aria-label="Muat ulang sumber online"
                className="min-h-[36px] px-2.5 rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] hover:border-[#7A1C2A] text-[#4A2E33] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-[#7A1C2A] ${loadingCommunity ? 'animate-spin' : ''}`}
                />
                <span className="hidden sm:inline">Muat Ulang</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenImportModal(subject.slug)}
              className="min-h-[36px] px-3 rounded-xl bg-[#F9EAEC] hover:bg-[#F2D5DA] text-[#7A1C2A] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>+ Bagikan Kisi-Kisi / Materi</span>
            </button>
          </div>
        </div>

        {communityError && (
          <div className="rounded-xl border border-[#E4B8BF] bg-[#F9EAEC] px-3 py-2 text-xs text-[#7A1C2A]">
            Gagal sinkronisasi online: {communityError}
          </div>
        )}

        {packs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D6C4AF] bg-[#FBF6EE] px-3.5 py-2.5 text-xs text-[#7A6469]">
            Belum ada kontribusi sumber untuk mapel ini. Klik tombol <strong>+ Bagikan Kisi-Kisi / Materi</strong> di atas untuk upload file atau mengisi lewat form.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {packs.map((pack) => {
              const isSelected = activePackId === pack.id;
              const isClassMatch = pack.classId === selectedClass;
              const authorParsed = parseAuthorBadge(pack.authorName);
              const rawCommunityId = pack.origin === 'community' ? pack.id.replace(/^community-/, '') : '';
              const isOwnedCommunity = pack.origin === 'community' && ownedCommunityIds.includes(rawCommunityId);
              const originLabel =
                pack.origin === 'builtin'
                  ? 'Bawaan'
                  : pack.origin === 'community'
                    ? 'Komunitas'
                    : 'Lokal';

              return (
                <div
                  key={pack.id}
                  onClick={() => onSelectPack?.(subject.slug, pack.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectPack?.(subject.slug, pack.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  className={`group cursor-pointer rounded-xl border p-3 text-left transition-all flex flex-col justify-between gap-2 ${isSelected
                    ? 'border-[#7A1C2A] bg-[#F9EAEC]/70 ring-1 ring-[#7A1C2A]/20'
                    : 'border-[#E8DCCB] bg-[#FBF6EE]/75 hover:border-[#C2852A] hover:bg-[#FFFDF9]'
                    }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex flex-wrap items-center gap-1.5 text-xs font-bold text-[#23171A] leading-snug">
                        <span className="line-clamp-1">{authorParsed.displayName}</span>
                        {authorParsed.isCreator && <CreatorBadge />}
                        {pack.classId && (
                          <span className="font-normal text-[#7A6469]">
                            · {pack.classId === 'ALL' ? 'Semua Kelas' : pack.classId}
                          </span>
                        )}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          className={`text-[10px] font-mono-num font-semibold px-1.5 py-0.5 rounded ${pack.origin === 'community'
                            ? 'bg-[#FDF3E3] text-[#9A5B13]'
                            : pack.origin === 'builtin'
                              ? 'bg-[#F5EDE0] text-[#5C4449]'
                              : 'bg-[#F9EAEC] text-[#7A1C2A]'
                            }`}
                        >
                          {originLabel}
                        </span>
                        {pack.origin === 'local' && pack.id !== 'legacy-local' && onDeleteLocalPack && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteLocalPack(subject.slug, pack.id);
                            }}
                            aria-label={`Hapus paket ${pack.title}`}
                            title="Hapus paket lokal ini"
                            className="h-5 w-5 rounded inline-flex items-center justify-center text-[#8A6D72] hover:text-[#7A1C2A] hover:bg-[#F9EAEC]"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                        {pack.origin === 'community' && onDeleteCommunityPack && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteCommunityPack(subject.slug, pack.id);
                            }}
                            aria-label={`Tarik / hapus kiriman komunitas ${pack.title}`}
                            title={
                              isOwnedCommunity
                                ? 'Tarik & hapus kiriman saya dari komunitas'
                                : 'Hapus kiriman komunitas (butuh Passcode Admin)'
                            }
                            className={`h-5 px-1.5 rounded inline-flex items-center gap-1 text-[10px] font-semibold transition-colors ${isOwnedCommunity
                              ? 'bg-[#FCE8EA] text-[#8F1D2C] hover:bg-[#7A1C2A] hover:text-white'
                              : 'text-[#8A6D72] hover:text-[#7A1C2A] hover:bg-[#F9EAEC]'
                              }`}
                          >
                            <Trash2 className="w-3 h-3" />
                            {isOwnedCommunity && <span>Tarik</span>}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="text-[11px] font-medium text-[#4A2E33] line-clamp-1">
                      {pack.title}
                    </div>

                    {pack.roleNote && (
                      <div className="text-[11px] text-[#7A6469] line-clamp-1">
                        {pack.roleNote}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-[#E8DCCB]/70">
                    <span className="font-mono-num text-[10px] text-[#7A6469]">
                      {pack.kisiKisi.length} kisi · {pack.chapters.length} bab · {pack.quizzes.length} soal
                    </span>
                    {isClassMatch && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#EBF4EE] text-[#1F5E3B]">
                        Cocok {selectedClass}
                      </span>
                    )}
                    {pack.classId === 'ALL' && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#F5EDE0] text-[#5C4449]">
                        Semua Kelas
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {packs.length >= 2 && (
              <button
                type="button"
                onClick={() => onSelectPack?.(subject.slug, 'all')}
                aria-pressed={activePackId === 'all'}
                className={`rounded-xl border p-3 text-left transition-all flex flex-col justify-between gap-2 ${activePackId === 'all'
                  ? 'border-[#7A1C2A] bg-[#F9EAEC]/70 ring-1 ring-[#7A1C2A]/20'
                  : 'border-dashed border-[#D6C4AF] bg-[#FFFDF9] hover:border-[#7A1C2A]'
                  }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#23171A]">
                  <Layers className="w-3.5 h-3.5 text-[#7A1C2A]" />
                  <span>Gabung Semua Sumber</span>
                </div>
                <p className="text-[11px] text-[#7A6469]">
                  Tampilkan seluruh kisi-kisi, bab, dan soal dari {packs.length} sumber sekaligus.
                </p>
              </button>
            )}
          </div>
        )}
      </div>

      {/* 3 Fluid Study Hub Tabs */}
      <div
        role="tablist"
        aria-label="Tab Ruang Belajar"
        className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9]"
      >
        {(
          [
            { id: 'kisi', label: `Kisi-Kisi (${subject.kisiKisi.length})` },
            { id: 'materi', label: `Materi (${subject.chapters.length})` },
            { id: 'kuis', label: `Latihan Soal (${subject.quizzes.length})` }
          ] as { id: StudyTab; label: string }[]
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`relative min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold transition-colors ${active ? 'text-[#FFFDF9]' : 'text-[#6A5257] hover:text-[#23171A]'
                }`}
            >
              {active && (
                <motion.span
                  layoutId="study-hub-tab"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-[#4A0E1A]"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: KISI-KISI & TRACKER */}
      {activeTab === 'kisi' && (
        <section className="space-y-2.5">
          {subject.kisiKisi.length === 0 ? (
            <EmptySubjectState
              title="Kisi-kisi & materi belum ditambahkan"
              description={`Belum ada indikator kisi-kisi resmi untuk ${subject.name}. Upload file kisi-kisi atau gunakan Form Biasa untuk menambahkannya.`}
              onOpenImport={() => onOpenImportModal(subject.slug)}
            />
          ) : (
            subject.kisiKisi.map((item) => {
              const checked = progress.checkedKisiIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleKisi(item.id)}
                  aria-pressed={checked}
                  className={`w-full text-left rounded-2xl border p-4 flex items-start gap-3 transition-colors min-h-[56px] ${checked
                    ? 'border-[#C97B86] bg-[#F9EAEC]/70'
                    : 'border-[#E8DCCB] bg-[#FFFDF9] hover:border-[#C2852A]'
                    }`}
                >
                  {checked ? (
                    <CheckSquare className="w-5 h-5 text-[#7A1C2A] shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-5 h-5 text-[#9A8287] shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#F5EDE0] text-[#7A1C2A]">
                        {item.code}
                      </span>
                      <span
                        className={`text-sm font-semibold ${checked ? 'line-through text-[#8A6D72]' : 'text-[#23171A]'
                          }`}
                      >
                        {item.topic}
                      </span>
                    </div>
                    <div className="font-novel text-xs sm:text-sm text-[#5C4449] leading-relaxed">
                      <MathRenderer text={item.indicator} />
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </section>
      )}

      {/* TAB 2: RINGKASAN MATERI (TERM & SLIDE GAMBAR PDF) */}
      {activeTab === 'materi' && (
        <section className="space-y-5">
          {subject.chapters.length === 0 ? (
            <EmptySubjectState
              title="Kisi-kisi & materi belum ditambahkan"
              description={`Ringkasan materi per bab untuk ${subject.name} masih kosong. Kamu bisa mengunggah file PDF/Word atau slide gambar langsung.`}
              onOpenImport={() => onOpenImportModal(subject.slug)}
            />
          ) : (
            subject.chapters.map((ch) => (
              <article
                key={ch.id}
                className="rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] shadow-[0_2px_12px_rgba(74,14,26,0.04)] p-4 sm:p-6 space-y-5"
              >
                <div className="space-y-1.5 border-b border-[#E8DCCB]/80 pb-4">
                  <span className="font-mono-num text-xs font-bold text-[#7A1C2A]">
                    {ch.code}
                  </span>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-[#23171A]">
                    {ch.title}
                  </h2>
                  <p className="font-novel text-xs sm:text-sm text-[#7A6469]">
                    {ch.summary}
                  </p>
                </div>

                <div className="space-y-4">
                  {ch.blocks.map((block, bIdx) => (
                    <div
                      key={bIdx}
                      className={`rounded-2xl p-4 sm:p-5 space-y-3 ${block.type === 'formula'
                        ? 'border border-[#E4B8BF] bg-[#F9EAEC]/50'
                        : block.type === 'example'
                          ? 'border border-[#EBD2A7] bg-[#FDF3E3]/60'
                          : 'bg-[#FBF6EE] border border-[#E8DCCB]/70'
                        }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-sm sm:text-base font-bold text-[#23171A]">
                          {block.title}
                        </h3>
                        <span className="font-mono-num text-[10px] uppercase px-2 py-0.5 rounded-md bg-[#FFFDF9] text-[#5C4449] border border-[#E8DCCB]">
                          {block.type === 'concept'
                            ? 'Konsep Inti'
                            : block.type === 'cause-effect'
                              ? 'Sebab-Akibat'
                              : block.type === 'formula'
                                ? 'Rumus KaTeX'
                                : 'Contoh Soal'}
                        </span>
                      </div>

                      <div className="font-novel text-xs sm:text-sm text-[#3E272B] leading-relaxed">
                        <MathRenderer text={block.content} />
                      </div>

                      {block.formula && (
                        <div className="rounded-xl border border-[#E8DCCB] bg-[#FFFDF9] px-3 py-2">
                          <MathRenderer text="" displayFormula={block.formula} />
                        </div>
                      )}

                      {block.images && block.images.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                          {block.images.map((imgSrc, imgIdx) => (
                            <div
                              key={imgIdx}
                              onClick={() => setZoomedSlide(imgSrc)}
                              className="group cursor-zoom-in rounded-xl border border-[#E8DCCB] bg-white overflow-hidden shadow-sm hover:border-[#7A1C2A] transition-colors"
                            >
                              <div className="px-3 py-1.5 bg-[#F5EDE0]/80 border-b border-[#E8DCCB] flex items-center justify-between text-[11px] font-mono-num text-[#4A2E33]">
                                <span>Slide {imgIdx + 1}</span>
                                <span className="text-[#7A1C2A] group-hover:underline">
                                  Klik perbesar
                                </span>
                              </div>
                              <img
                                src={imgSrc}
                                alt={`Slide ${imgIdx + 1} ${ch.title}`}
                                className="w-full h-auto object-contain bg-white"
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      {block.points && block.points.length > 0 && (
                        <ul className="font-novel space-y-1.5 text-xs sm:text-sm text-[#3E272B] list-disc pl-5">
                          {block.points.map((pt, pIdx) => (
                            <li key={pIdx}>
                              <MathRenderer text={pt} />
                            </li>
                          ))}
                        </ul>
                      )}

                      {block.answer && (
                        <div className="pt-2 border-t border-[#EBD2A7]/70 font-novel text-xs sm:text-sm text-[#7A1C2A]">
                          <strong className="font-sans">Pembahasan: </strong>
                          <MathRenderer text={block.answer} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </article>
            ))
          )}
        </section>
      )}

      {/* TAB 3: LATIHAN & SIMULASI KUIS */}
      {activeTab === 'kuis' && (
        <section className="space-y-4">
          {subject.quizzes.length === 0 ? (
            <EmptySubjectState
              title="Kisi-kisi & materi belum ditambahkan"
              description={`Belum ada soal latihan untuk ${subject.name}. Upload file soal atau buka link Share Quiz dari teman.`}
              onOpenImport={() => onOpenImportModal(subject.slug)}
            />
          ) : quizMode === 'idle' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] shadow-[0_2px_12px_rgba(74,14,26,0.04)] p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <span className="font-mono-num text-[11px] font-semibold text-[#7A1C2A]">
                      MODE LATIHAN
                    </span>
                    <h2 className="font-display text-lg font-bold text-[#23171A]">
                      Pembahasan Langsung & Poin
                    </h2>
                    <p className="font-novel text-xs text-[#7A6469]">
                      Tanpa timer. Mendukung soal Pilihan Ganda dan Benar/Salah dengan poin per soal serta pembahasan KaTeX.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => startQuiz('practice')}
                    className="w-full min-h-[44px] rounded-xl bg-[#4A0E1A] hover:bg-[#7A1C2A] text-[#FFFDF9] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Play className="w-4 h-4" />
                    <span>Mulai Mode Latihan ({subject.quizzes.length} Soal)</span>
                  </button>
                </div>

                <div className="rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] shadow-[0_2px_12px_rgba(74,14,26,0.04)] p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <span className="font-mono-num text-[11px] font-semibold text-[#C2852A]">
                      MODE UJIAN
                    </span>
                    <h2 className="font-display text-lg font-bold text-[#23171A]">
                      Simulasi Timer & Skor Akhir
                    </h2>
                    <p className="font-novel text-xs text-[#7A6469]">
                      Hitung mundur ({formatTimer(Math.max(120, subject.quizzes.length * 90))}) lengkap dengan perolehan poin dan review kesalahan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => startQuiz('exam')}
                    className="w-full min-h-[44px] rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] hover:border-[#C2852A] text-xs font-semibold text-[#23171A] inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Clock className="w-4 h-4 text-[#C2852A]" />
                    <span>Mulai Simulasi Ujian</span>
                  </button>
                </div>
              </div>

              {subjectHistory.length > 0 && (
                <div className="rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] p-4 space-y-2.5">
                  <h3 className="font-display text-sm font-bold text-[#23171A]">
                    Riwayat Skor Terakhir
                  </h3>
                  <div className="space-y-1.5">
                    {subjectHistory.map((h) => (
                      <div
                        key={h.id}
                        className="flex items-center justify-between text-xs px-3 py-2.5 rounded-xl bg-[#FBF6EE]"
                      >
                        <span className="font-mono-num text-[#5C4449]">
                          {h.mode === 'exam' ? 'UJIAN' : 'LATIHAN'} · {h.correctCount}/{h.totalCount} benar
                          {h.earnedPoints !== undefined ? ` (${h.earnedPoints}/${h.maxPoints} poin)` : ''}
                        </span>
                        <span className="font-mono-num font-bold text-[#7A1C2A]">
                          Skor {h.score}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : examSubmitted ? (
            <div className="space-y-4">
              {(() => {
                let correct = 0;
                subject.quizzes.forEach((q, idx) => {
                  if (selectedAnswers[idx] === q.correctIndex) correct++;
                });
                const total = subject.quizzes.length;
                const score =
                  liveQuizPoints.max > 0
                    ? Math.round((liveQuizPoints.earned / liveQuizPoints.max) * 100)
                    : 0;
                return (
                  <div className="rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="font-mono-num text-xs text-[#7A1C2A]">
                        HASIL SIMULASI
                      </span>
                      <h3 className="font-display text-2xl font-bold text-[#23171A] mt-0.5">
                        Skor Akhir: {score} / 100
                      </h3>
                      <p className="font-mono-num text-xs text-[#7A6469] mt-1">
                        {correct}/{total} benar · {liveQuizPoints.earned} dari {liveQuizPoints.max} poin
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startQuiz(quizMode === 'exam' ? 'exam' : 'practice')}
                        className="min-h-[44px] px-4 rounded-xl bg-[#4A0E1A] hover:bg-[#7A1C2A] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Ulangi</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuizMode('idle')}
                        className="min-h-[44px] px-4 rounded-xl border border-[#E8DCCB] text-xs font-semibold text-[#4A2E33]"
                      >
                        Menu Kuis
                      </button>
                    </div>
                  </div>
                );
              })()}

              <div className="space-y-3">
                {subject.quizzes.map((q, idx) => {
                  const chosen = selectedAnswers[idx];
                  const isCorrect = chosen === q.correctIndex;
                  const pts = q.points ?? 10;
                  return (
                    <div
                      key={q.id}
                      className="rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-num text-xs font-bold text-[#7A6469]">
                          SOAL #{idx + 1} · {q.type === 'tf' ? 'BENAR/SALAH' : 'PILIHAN GANDA'}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-mono-num text-xs font-semibold ${isCorrect ? 'text-[#1F5E3B]' : 'text-[#7A1C2A]'
                            }`}
                        >
                          {isCorrect ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <XCircle className="w-4 h-4" />
                          )}
                          {isCorrect ? `+${pts} poin` : chosen === undefined ? 'Kosong (0 poin)' : 'Salah (0 poin)'}
                        </span>
                      </div>

                      <div className="font-novel text-sm font-medium text-[#23171A]">
                        <MathRenderer text={q.question} />
                      </div>

                      <div className="text-xs space-y-1 pt-1">
                        <div className="text-[#1F5E3B]">
                          <strong>
                            Kunci{q.type === 'tf' ? '' : ` (${String.fromCharCode(65 + q.correctIndex)})`}:{' '}
                          </strong>
                          <MathRenderer text={q.options[q.correctIndex]} />
                        </div>
                        {chosen !== undefined && chosen !== q.correctIndex && (
                          <div className="text-[#7A1C2A]">
                            <strong>Pilihanmu: </strong>
                            <MathRenderer text={q.options[chosen]} />
                          </div>
                        )}
                        <div className="font-novel text-[#5C4449] pt-1">
                          <strong className="font-sans">Pembahasan: </strong>
                          <MathRenderer text={q.explanation} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Active Quiz Runner */
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
              <div className="lg:col-span-3 space-y-4">
                <div className="rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] p-4 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8DCCB]/80 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-xs font-bold px-2.5 py-1 rounded-lg bg-[#F9EAEC] text-[#7A1C2A]">
                        SOAL {currentIdx + 1} / {subject.quizzes.length}
                      </span>
                      {currentQuestion.type === 'tf' && (
                        <span className="font-mono-num text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#F3ECF8] text-[#5B2E7A]">
                          BENAR / SALAH
                        </span>
                      )}
                      {currentQuestion.kisiCode && (
                        <span className="font-mono-num text-[11px] text-[#8A6D72]">
                          {currentQuestion.kisiCode}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5">
                      {quizMode === 'practice' && (
                        <span className="font-mono-num text-xs font-bold px-2.5 py-1 rounded-lg bg-[#EBF4EE] text-[#1F5E3B]">
                          Poin: {liveQuizPoints.earned}/{liveQuizPoints.max}
                        </span>
                      )}
                      {quizMode === 'exam' && (
                        <span className="font-mono-num text-xs font-bold px-2.5 py-1 rounded-lg bg-[#FDF3E3] text-[#9A5B13]">
                          {formatTimer(examSecondsLeft)}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setQuizMode('idle')}
                        className="text-xs text-[#7A6469] hover:text-[#23171A] underline"
                      >
                        Keluar
                      </button>
                    </div>
                  </div>

                  <div className="font-novel text-sm sm:text-base font-medium text-[#23171A] leading-relaxed">
                    <MathRenderer text={currentQuestion.question} />
                  </div>

                  <div
                    className={
                      currentQuestion.type === 'tf' ? 'grid grid-cols-2 gap-3' : 'space-y-2.5'
                    }
                  >
                    {currentQuestion.options.map((opt, optIdx) => {
                      const chosen = selectedAnswers[currentIdx];
                      const isChosen = chosen === optIdx;
                      const showFeedback = quizMode === 'practice' && chosen !== undefined;
                      const isCorrectOpt = optIdx === currentQuestion.correctIndex;

                      let styleCls = 'border-[#E8DCCB] bg-[#FBF6EE] hover:border-[#C2852A]';
                      if (showFeedback) {
                        if (isCorrectOpt) {
                          styleCls = 'border-[#256B45] bg-[#EBF4EE]';
                        } else if (isChosen) {
                          styleCls = 'border-[#7A1C2A] bg-[#F9EAEC]';
                        }
                      } else if (isChosen) {
                        styleCls = 'border-[#7A1C2A] bg-[#F9EAEC]';
                      }

                      if (currentQuestion.type === 'tf') {
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => handleSelectOption(optIdx)}
                            className={`min-h-[52px] px-4 py-3 rounded-xl border font-semibold text-sm flex items-center justify-center gap-2 transition-colors ${styleCls}`}
                          >
                            <span>{opt}</span>
                          </button>
                        );
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => handleSelectOption(optIdx)}
                          className={`w-full text-left min-h-[48px] px-3.5 py-3 rounded-xl border flex items-start gap-3 transition-colors ${styleCls}`}
                        >
                          <span className="font-mono-num text-xs font-bold w-7 h-7 rounded-lg border border-[#E8DCCB] bg-[#FFFDF9] flex items-center justify-center shrink-0 text-[#4A0E1A]">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="font-novel text-xs sm:text-sm text-[#23171A] leading-relaxed pt-0.5">
                            <MathRenderer text={opt} />
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {quizMode === 'practice' && selectedAnswers[currentIdx] !== undefined && (
                    <div className="rounded-xl border border-[#E4B8BF] bg-[#F9EAEC]/55 p-4 space-y-1">
                      <div className="flex items-center justify-between font-mono-num text-xs font-bold text-[#7A1C2A]">
                        <span>PEMBAHASAN</span>
                        <span>
                          {selectedAnswers[currentIdx] === currentQuestion.correctIndex
                            ? `+${currentQuestion.points ?? 10} poin`
                            : '0 poin'}
                        </span>
                      </div>
                      <div className="font-novel text-xs sm:text-sm text-[#3E272B] leading-relaxed">
                        <MathRenderer text={currentQuestion.explanation} />
                      </div>
                    </div>
                  )}

                  {/* Desktop Footer Navigation */}
                  <div className="hidden md:flex items-center justify-between pt-2 border-t border-[#E8DCCB]/80">
                    <button
                      type="button"
                      disabled={currentIdx === 0}
                      onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                      className="min-h-[42px] px-4 rounded-xl border border-[#E8DCCB] text-xs font-semibold disabled:opacity-40 inline-flex items-center gap-1.5"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Sebelumnya</span>
                    </button>

                    <div className="flex items-center gap-2">
                      {currentIdx < subject.quizzes.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => setCurrentIdx((i) => i + 1)}
                          className="min-h-[42px] px-4 rounded-xl bg-[#4A0E1A] hover:bg-[#7A1C2A] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <span>Selanjutnya</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => finishExam(selectedAnswers)}
                          className="min-h-[42px] px-4 rounded-xl bg-[#7A1C2A] hover:bg-[#5E1420] text-[#FFFDF9] text-xs font-semibold"
                        >
                          Selesai & Lihat Skor
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Desktop HUD Number Navigator */}
              <aside className="hidden lg:block rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] p-4 h-fit space-y-3">
                <div className="font-display text-sm font-bold text-[#23171A]">
                  Navigasi Nomor
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {subject.quizzes.map((_, idx) => {
                    const answered = selectedAnswers[idx] !== undefined;
                    const active = idx === currentIdx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCurrentIdx(idx)}
                        className={`h-9 rounded-lg font-mono-num text-xs font-bold border transition-colors ${active
                          ? 'border-[#7A1C2A] bg-[#F9EAEC] text-[#7A1C2A]'
                          : answered
                            ? 'border-[#7A1C2A] bg-[#7A1C2A] text-[#FFFDF9]'
                            : 'border-[#E8DCCB] bg-[#FBF6EE] text-[#5C4449]'
                          }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => finishExam(selectedAnswers)}
                  className="w-full min-h-[42px] rounded-xl bg-[#4A0E1A] hover:bg-[#7A1C2A] text-[#FFFDF9] text-xs font-semibold"
                >
                  Kumpulkan Kuis
                </button>
              </aside>

              {/* Mobile Sticky Bottom Quiz Controls */}
              <div
                style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
                className="md:hidden fixed bottom-16 inset-x-3 z-30 rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9]/95 backdrop-blur-md shadow-xl p-2 space-y-2"
              >
                {mobileNumDrawerOpen && (
                  <div className="grid grid-cols-6 gap-1.5 p-1 border-b border-[#E8DCCB]/80 pb-2">
                    {subject.quizzes.map((_, idx) => {
                      const answered = selectedAnswers[idx] !== undefined;
                      const active = idx === currentIdx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setCurrentIdx(idx);
                            setMobileNumDrawerOpen(false);
                          }}
                          className={`min-h-[38px] rounded-lg font-mono-num text-xs font-bold border ${active
                            ? 'border-[#7A1C2A] bg-[#F9EAEC] text-[#7A1C2A]'
                            : answered
                              ? 'border-[#7A1C2A] bg-[#7A1C2A] text-[#FFFDF9]'
                              : 'border-[#E8DCCB] text-[#5C4449]'
                            }`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="min-h-[44px] rounded-xl border border-[#E8DCCB] text-xs font-semibold disabled:opacity-40 inline-flex items-center justify-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Prev</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMobileNumDrawerOpen((o) => !o)}
                    className="min-h-[44px] rounded-xl border border-[#E8DCCB] text-xs font-semibold inline-flex items-center justify-center gap-1"
                  >
                    <Grid className="w-4 h-4 text-[#7A1C2A]" />
                    <span>Nomor</span>
                  </button>

                  {currentIdx < subject.quizzes.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentIdx((i) => i + 1)}
                      className="min-h-[44px] rounded-xl bg-[#4A0E1A] text-[#FFFDF9] text-xs font-semibold inline-flex items-center justify-center gap-1"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => finishExam(selectedAnswers)}
                      className="min-h-[44px] rounded-xl bg-[#7A1C2A] text-[#FFFDF9] text-xs font-semibold"
                    >
                      Selesai
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Slide Image Zoom Lightbox */}
      {zoomedSlide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Perbesar Slide Materi"
          className="fixed inset-0 z-50 bg-[#1B090D]/90 backdrop-blur-sm p-3 sm:p-6 flex flex-col items-center justify-center"
          onClick={() => setZoomedSlide(null)}
        >
          <button
            type="button"
            onClick={() => setZoomedSlide(null)}
            aria-label="Tutup pratinjau slide"
            className="self-end mb-3 min-h-[40px] min-w-[40px] rounded-xl bg-white/15 hover:bg-white/25 text-white inline-flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={zoomedSlide}
            alt="Slide diperbesar"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] object-contain rounded-xl bg-white shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};

const EmptySubjectState: React.FC<{
  title: string;
  description: string;
  onOpenImport: () => void;
}> = ({ title, description, onOpenImport }) => (
  <div className="rounded-2xl border border-dashed border-[#D6C4AF] bg-[#FFFDF9]/85 p-8 text-center space-y-3">
    <h3 className="font-display text-base font-bold text-[#23171A]">
      {title}
    </h3>
    <p className="font-novel text-xs sm:text-sm text-[#7A6469] max-w-md mx-auto">
      {description}
    </p>
    <button
      type="button"
      onClick={onOpenImport}
      className="min-h-[44px] px-4 rounded-xl bg-[#4A0E1A] hover:bg-[#7A1C2A] text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
    >
      <FilePlus2 className="w-4 h-4" />
      <span>Bagikan / Impor Kisi-Kisi & Soal</span>
    </button>
  </div>
);
