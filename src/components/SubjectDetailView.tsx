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

interface SubjectDetailViewProps {
  subject: SubjectData;
  selectedClass: ClassId;
  progress: UserProgress;
  initialTab?: 'kisi' | 'materi' | 'kuis';
  packs?: MaterialPack[];
  activePackId?: string | null;
  onSelectPack?: (slug: SubjectSlug, packId: string) => void;
  onDeleteLocalPack?: (slug: SubjectSlug, packId: string) => void;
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
  }, [subject.slug]);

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
      {/* Teacher / Class Kisi-Kisi Disclaimer Notification */}
      {readiness.hasContent && !noteDismissed && (
        <div
          role="status"
          className="rounded-2xl border border-amber-200/90 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-500/10 px-4 py-3 flex items-start justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold">Perhatian Perbedaan Kisi-Kisi Guru: </strong>
              <span>{disclaimerText}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setNoteDismissed(true)}
            aria-label="Tutup pemberitahuan sumber kisi-kisi"
            className="h-7 w-7 rounded-lg inline-flex items-center justify-center text-amber-700/70 hover:text-amber-900 dark:text-amber-300 shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header Card */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111318] shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[40px] px-3.5 rounded-xl border border-slate-200/80 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#181B22] hover:border-indigo-300 text-xs font-semibold text-slate-700 dark:text-zinc-200 inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onTogglePin(subject.slug)}
              aria-pressed={pinned}
              className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                pinned
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'border-slate-200/80 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#181B22] text-slate-600 dark:text-zinc-300'
              }`}
            >
              <Pin className="w-3.5 h-3.5" fill={pinned ? 'currentColor' : 'none'} />
              <span className="hidden sm:inline">{pinned ? 'Dipin' : 'Pin Fokus'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleBookmark(subject.slug)}
              aria-pressed={bookmarked}
              className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                bookmarked
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'border-slate-200/80 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#181B22] text-slate-600 dark:text-zinc-300'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={bookmarked ? 'currentColor' : 'none'} />
              <span className="hidden sm:inline">{bookmarked ? 'Disimpan' : 'Bookmark'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenImportModal(subject.slug)}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200/80 bg-[#F7F8FA] hover:border-indigo-300 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
            >
              <FilePlus2 className="w-3.5 h-3.5 text-indigo-600" />
              <span>Bagikan / Impor</span>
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
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-zinc-50">
                {subject.name}
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-xs font-mono-num text-slate-500 dark:text-zinc-400">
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
                <span className="text-slate-500 dark:text-zinc-400">
                  Kesiapan ({readiness.checkedCount}/{readiness.totalKisi})
                </span>
                <span className="font-mono-num font-bold text-indigo-600 dark:text-indigo-400">
                  {readiness.percent}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 dark:bg-indigo-400 transition-all duration-300"
                  style={{ width: `${readiness.percent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Quick Tips Collapsible */}
        <div className="rounded-xl bg-[#F7F8FA] dark:bg-[#181B22]/70 overflow-hidden">
          <button
            type="button"
            onClick={() => setTipsOpen((o) => !o)}
            aria-expanded={tipsOpen}
            className="w-full min-h-[44px] px-4 py-2 flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-zinc-200"
          >
            <span className="inline-flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Quick Tips Mapel Ini ({subject.tips.length})</span>
            </span>
            {tipsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {tipsOpen && (
            <div className="px-4 pb-3.5 pt-1 border-t border-slate-200/60 dark:border-white/10">
              {subject.tips.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Belum ada tips spesifik untuk mapel ini. Gunakan panduan umum di tab Tips ASAS.
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs text-slate-700 dark:text-zinc-300 list-disc pl-4">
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
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-indigo-600 shrink-0" />
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900">
                Sumber Kisi-Kisi & Materi ({packs.length})
              </h2>
              <p className="text-[11px] text-slate-500">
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
                className="min-h-[36px] px-2.5 rounded-xl border border-slate-200 bg-[#F7F8FA] hover:border-indigo-300 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-indigo-600 ${loadingCommunity ? 'animate-spin' : ''}`}
                />
                <span className="hidden sm:inline">Muat Ulang</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenImportModal(subject.slug)}
              className="min-h-[36px] px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>+ Bagikan Kisi-Kisi / Materi</span>
            </button>
          </div>
        </div>

        {communityError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            Gagal sinkronisasi online: {communityError}
          </div>
        )}

        {packs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-[#F7F8FA] px-3.5 py-2.5 text-xs text-slate-500">
            Belum ada kontribusi sumber untuk mapel ini. Klik tombol <strong>+ Bagikan Kisi-Kisi / Materi</strong> di atas untuk mengisi lewat form biasa atau link teman.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {packs.map((pack) => {
              const isSelected = activePackId === pack.id;
              const isClassMatch = pack.classId === selectedClass;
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
                  className={`group cursor-pointer rounded-xl border p-3 text-left transition-all flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500/20'
                      : 'border-slate-200/80 bg-[#F7F8FA]/70 hover:border-indigo-300 hover:bg-white'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 line-clamp-1">
                        {pack.authorName}
                        {pack.classId ? ` · ${pack.classId === 'ALL' ? 'Semua Kelas' : pack.classId}` : ''}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          className={`text-[10px] font-mono-num font-semibold px-1.5 py-0.5 rounded ${
                            pack.origin === 'community'
                              ? 'bg-sky-100 text-sky-700'
                              : pack.origin === 'builtin'
                              ? 'bg-slate-200/80 text-slate-700'
                              : 'bg-indigo-100 text-indigo-700'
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
                            className="h-5 w-5 rounded inline-flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="text-[11px] font-medium text-slate-700 line-clamp-1">
                      {pack.title}
                    </div>

                    {pack.roleNote && (
                      <div className="text-[11px] text-slate-500 line-clamp-1">
                        {pack.roleNote}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-slate-200/60">
                    <span className="font-mono-num text-[10px] text-slate-500">
                      {pack.kisiKisi.length} kisi · {pack.chapters.length} bab · {pack.quizzes.length} soal
                    </span>
                    {isClassMatch && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">
                        Cocok {selectedClass}
                      </span>
                    )}
                    {pack.classId === 'ALL' && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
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
                className={`rounded-xl border p-3 text-left transition-all flex flex-col justify-between gap-2 ${
                  activePackId === 'all'
                    ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500/20'
                    : 'border-dashed border-slate-300 bg-white hover:border-indigo-300'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Layers className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Gabung Semua Sumber</span>
                </div>
                <p className="text-[11px] text-slate-500">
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
        className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111318]"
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
              className={`relative min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                active
                  ? 'text-white'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="study-hub-tab"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-slate-900 dark:bg-indigo-600"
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
              description={`Belum ada indikator kisi-kisi resmi untuk ${subject.name}. Kirim kisi-kisi atau gunakan fitur Impor JSON untuk menambahkannya.`}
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
                  className={`w-full text-left rounded-2xl border p-4 flex items-start gap-3 transition-colors min-h-[56px] ${
                    checked
                      ? 'border-indigo-300 bg-indigo-50/70 dark:border-indigo-500/40 dark:bg-indigo-500/10'
                      : 'border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111318] hover:border-indigo-300'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/10 text-indigo-600 dark:text-indigo-300">
                        {item.code}
                      </span>
                      <span
                        className={`text-sm font-semibold ${
                          checked
                            ? 'line-through text-slate-500 dark:text-zinc-400'
                            : 'text-slate-900 dark:text-zinc-100'
                        }`}
                      >
                        {item.topic}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                      <MathRenderer text={item.indicator} />
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </section>
      )}

      {/* TAB 2: RINGKASAN MATERI */}
      {activeTab === 'materi' && (
        <section className="space-y-5">
          {subject.chapters.length === 0 ? (
            <EmptySubjectState
              title="Kisi-kisi & materi belum ditambahkan"
              description={`Ringkasan materi per bab untuk ${subject.name} masih kosong. Anda dapat menempel JSON materi atau menunggu pembaruan berikutnya.`}
              onOpenImport={() => onOpenImportModal(subject.slug)}
            />
          ) : (
            subject.chapters.map((ch) => (
              <article
                key={ch.id}
                className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111318] shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 sm:p-6 space-y-5"
              >
                <div className="space-y-1.5 border-b border-slate-100 dark:border-white/10 pb-4">
                  <span className="font-mono-num text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {ch.code}
                  </span>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-zinc-50">
                    {ch.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
                    {ch.summary}
                  </p>
                </div>

                <div className="space-y-4">
                  {ch.blocks.map((block, bIdx) => (
                    <div
                      key={bIdx}
                      className={`rounded-2xl p-4 sm:p-5 space-y-2.5 ${
                        block.type === 'formula'
                          ? 'border border-indigo-200/80 dark:border-indigo-500/30 bg-indigo-50/50 dark:bg-indigo-500/5'
                          : block.type === 'example'
                          ? 'border border-amber-200/80 dark:border-amber-500/30 bg-amber-50/50 dark:bg-amber-500/5'
                          : 'bg-[#F7F8FA] dark:bg-[#181B22]/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-zinc-100">
                          {block.title}
                        </h3>
                        <span className="font-mono-num text-[10px] uppercase px-2 py-0.5 rounded-md bg-white dark:bg-white/10 text-slate-600 dark:text-zinc-300 border border-slate-200/60 dark:border-white/10">
                          {block.type === 'concept'
                            ? 'Konsep Inti'
                            : block.type === 'cause-effect'
                            ? 'Sebab-Akibat'
                            : block.type === 'formula'
                            ? 'Rumus KaTeX'
                            : 'Contoh Soal'}
                        </span>
                      </div>

                      <div className="text-xs sm:text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
                        <MathRenderer text={block.content} />
                      </div>

                      {block.formula && (
                        <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#09090B] px-3 py-2">
                          <MathRenderer text="" displayFormula={block.formula} />
                        </div>
                      )}

                      {block.points && block.points.length > 0 && (
                        <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-zinc-300 list-disc pl-5">
                          {block.points.map((pt, pIdx) => (
                            <li key={pIdx}>
                              <MathRenderer text={pt} />
                            </li>
                          ))}
                        </ul>
                      )}

                      {block.answer && (
                        <div className="pt-2 border-t border-amber-200/60 dark:border-white/10 text-xs sm:text-sm text-indigo-700 dark:text-indigo-300">
                          <strong>Pembahasan: </strong>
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
              description={`Belum ada soal latihan untuk ${subject.name}. Impor file JSON soal atau buka link Share Quiz dari teman.`}
              onOpenImport={() => onOpenImportModal(subject.slug)}
            />
          ) : quizMode === 'idle' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111318] shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <span className="font-mono-num text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                      MODE LATIHAN
                    </span>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-zinc-100">
                      Pembahasan Langsung & Poin
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      Tanpa timer. Mendukung soal Pilihan Ganda dan Benar/Salah dengan poin per soal serta pembahasan KaTeX.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => startQuiz('practice')}
                    className="w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Play className="w-4 h-4" />
                    <span>Mulai Mode Latihan ({subject.quizzes.length} Soal)</span>
                  </button>
                </div>

                <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111318] shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <span className="font-mono-num text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                      MODE UJIAN
                    </span>
                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-zinc-100">
                      Simulasi Timer & Skor Akhir
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      Hitung mundur ({formatTimer(Math.max(120, subject.quizzes.length * 90))}) lengkap dengan perolehan poin dan review kesalahan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => startQuiz('exam')}
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-white/15 bg-[#F7F8FA] dark:bg-[#181B22] hover:border-indigo-400 text-xs font-semibold text-slate-800 dark:text-zinc-100 inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span>Mulai Simulasi Ujian</span>
                  </button>
                </div>
              </div>

              {subjectHistory.length > 0 && (
                <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111318] p-4 space-y-2.5">
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-zinc-100">
                    Riwayat Skor Terakhir
                  </h3>
                  <div className="space-y-1.5">
                    {subjectHistory.map((h) => (
                      <div
                        key={h.id}
                        className="flex items-center justify-between text-xs px-3 py-2.5 rounded-xl bg-[#F7F8FA] dark:bg-[#181B22]"
                      >
                        <span className="font-mono-num text-slate-600 dark:text-zinc-300">
                          {h.mode === 'exam' ? 'UJIAN' : 'LATIHAN'} · {h.correctCount}/{h.totalCount} benar
                          {h.earnedPoints !== undefined ? ` (${h.earnedPoints}/${h.maxPoints} poin)` : ''}
                        </span>
                        <span className="font-mono-num font-bold text-indigo-600 dark:text-indigo-400">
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
                  <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111318] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="font-mono-num text-xs text-indigo-600 dark:text-indigo-400">
                        HASIL SIMULASI
                      </span>
                      <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-zinc-50 mt-0.5">
                        Skor Akhir: {score} / 100
                      </h3>
                      <p className="font-mono-num text-xs text-slate-500 dark:text-zinc-400 mt-1">
                        {correct}/{total} benar · {liveQuizPoints.earned} dari {liveQuizPoints.max} poin
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startQuiz(quizMode === 'exam' ? 'exam' : 'practice')}
                        className="min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Ulangi</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuizMode('idle')}
                        className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-zinc-200"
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
                      className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111318] p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-num text-xs font-bold text-slate-500 dark:text-zinc-400">
                          SOAL #{idx + 1} · {q.type === 'tf' ? 'BENAR/SALAH' : 'PILIHAN GANDA'}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-mono-num text-xs font-semibold ${
                            isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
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

                      <div className="text-sm font-medium text-slate-900 dark:text-zinc-100">
                        <MathRenderer text={q.question} />
                      </div>

                      <div className="text-xs space-y-1 pt-1">
                        <div className="text-emerald-600 dark:text-emerald-400">
                          <strong>
                            Kunci{q.type === 'tf' ? '' : ` (${String.fromCharCode(65 + q.correctIndex)})`}:{' '}
                          </strong>
                          <MathRenderer text={q.options[q.correctIndex]} />
                        </div>
                        {chosen !== undefined && chosen !== q.correctIndex && (
                          <div className="text-rose-500">
                            <strong>Pilihanmu: </strong>
                            <MathRenderer text={q.options[chosen]} />
                          </div>
                        )}
                        <div className="text-slate-600 dark:text-zinc-400 pt-1">
                          <strong>Pembahasan: </strong>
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
                <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111318] p-4 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                        SOAL {currentIdx + 1} / {subject.quizzes.length}
                      </span>
                      {currentQuestion.type === 'tf' && (
                        <span className="font-mono-num text-[11px] font-semibold px-2 py-0.5 rounded-md bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300">
                          BENAR / SALAH
                        </span>
                      )}
                      {currentQuestion.kisiCode && (
                        <span className="font-mono-num text-[11px] text-slate-400">
                          {currentQuestion.kisiCode}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5">
                      {quizMode === 'practice' && (
                        <span className="font-mono-num text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                          Poin: {liveQuizPoints.earned}/{liveQuizPoints.max}
                        </span>
                      )}
                      {quizMode === 'exam' && (
                        <span className="font-mono-num text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-300">
                          {formatTimer(examSecondsLeft)}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setQuizMode('idle')}
                        className="text-xs text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-100 underline"
                      >
                        Keluar
                      </button>
                    </div>
                  </div>

                  <div className="text-sm sm:text-base font-medium text-slate-900 dark:text-zinc-100 leading-relaxed">
                    <MathRenderer text={currentQuestion.question} />
                  </div>

                  {/* Options: 2-col pill buttons for Benar/Salah, stacked cards for MCQ */}
                  <div
                    className={
                      currentQuestion.type === 'tf'
                        ? 'grid grid-cols-2 gap-3'
                        : 'space-y-2.5'
                    }
                  >
                    {currentQuestion.options.map((opt, optIdx) => {
                      const chosen = selectedAnswers[currentIdx];
                      const isChosen = chosen === optIdx;
                      const showFeedback = quizMode === 'practice' && chosen !== undefined;
                      const isCorrectOpt = optIdx === currentQuestion.correctIndex;

                      let styleCls =
                        'border-slate-200/80 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#181B22]/70 hover:border-indigo-300';
                      if (showFeedback) {
                        if (isCorrectOpt) {
                          styleCls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15';
                        } else if (isChosen) {
                          styleCls = 'border-rose-500 bg-rose-50 dark:bg-rose-500/15';
                        }
                      } else if (isChosen) {
                        styleCls = 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/15';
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
                          <span className="font-mono-num text-xs font-bold w-7 h-7 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#09090B] flex items-center justify-center shrink-0">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="text-xs sm:text-sm text-slate-800 dark:text-zinc-100 leading-relaxed pt-0.5">
                            <MathRenderer text={opt} />
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {quizMode === 'practice' && selectedAnswers[currentIdx] !== undefined && (
                    <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-500/10 p-4 space-y-1">
                      <div className="flex items-center justify-between font-mono-num text-xs font-bold text-indigo-700 dark:text-indigo-300">
                        <span>PEMBAHASAN</span>
                        <span>
                          {selectedAnswers[currentIdx] === currentQuestion.correctIndex
                            ? `+${currentQuestion.points ?? 10} poin`
                            : '0 poin'}
                        </span>
                      </div>
                      <div className="text-xs sm:text-sm text-slate-800 dark:text-zinc-200 leading-relaxed">
                        <MathRenderer text={currentQuestion.explanation} />
                      </div>
                    </div>
                  )}

                  {/* Desktop Footer Navigation */}
                  <div className="hidden md:flex items-center justify-between pt-2 border-t border-slate-100 dark:border-white/10">
                    <button
                      type="button"
                      disabled={currentIdx === 0}
                      onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                      className="min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold disabled:opacity-40 inline-flex items-center gap-1.5"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Sebelumnya</span>
                    </button>

                    <div className="flex items-center gap-2">
                      {currentIdx < subject.quizzes.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => setCurrentIdx((i) => i + 1)}
                          className="min-h-[42px] px-4 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <span>Selanjutnya</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => finishExam(selectedAnswers)}
                          className="min-h-[42px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
                        >
                          Selesai & Lihat Skor
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Desktop HUD Number Navigator */}
              <aside className="hidden lg:block rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111318] p-4 h-fit space-y-3">
                <div className="font-display text-sm font-bold text-slate-900 dark:text-zinc-100">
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
                        className={`h-9 rounded-lg font-mono-num text-xs font-bold border transition-colors ${
                          active
                            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300'
                            : answered
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-200 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#181B22] text-slate-600 dark:text-zinc-400'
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
                  className="w-full min-h-[42px] rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-indigo-600 text-white text-xs font-semibold"
                >
                  Kumpulkan Kuis
                </button>
              </aside>

              {/* Mobile Sticky Bottom Quiz Controls */}
              <div
                style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
                className="md:hidden fixed bottom-16 inset-x-3 z-30 rounded-2xl border border-slate-200 dark:border-white/15 bg-white/95 dark:bg-[#111318]/95 backdrop-blur-md shadow-xl p-2 space-y-2"
              >
                {mobileNumDrawerOpen && (
                  <div className="grid grid-cols-6 gap-1.5 p-1 border-b border-slate-100 dark:border-white/10 pb-2">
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
                          className={`min-h-[38px] rounded-lg font-mono-num text-xs font-bold border ${
                            active
                              ? 'border-indigo-500 bg-indigo-50 text-indigo-600'
                              : answered
                              ? 'border-indigo-600 bg-indigo-600 text-white'
                              : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-400'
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
                    className="min-h-[44px] rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold disabled:opacity-40 inline-flex items-center justify-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Prev</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMobileNumDrawerOpen((o) => !o)}
                    className="min-h-[44px] rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold inline-flex items-center justify-center gap-1"
                  >
                    <Grid className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>Nomor</span>
                  </button>

                  {currentIdx < subject.quizzes.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentIdx((i) => i + 1)}
                      className="min-h-[44px] rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => finishExam(selectedAnswers)}
                      className="min-h-[44px] rounded-xl bg-indigo-600 text-white text-xs font-semibold"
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
    </div>
  );
};

const EmptySubjectState: React.FC<{
  title: string;
  description: string;
  onOpenImport: () => void;
}> = ({ title, description, onOpenImport }) => (
  <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/15 bg-white/80 dark:bg-[#111318]/70 p-8 text-center space-y-3">
    <h3 className="font-display text-base font-bold text-slate-900 dark:text-zinc-100">
      {title}
    </h3>
    <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 max-w-md mx-auto">
      {description}
    </p>
    <button
      type="button"
      onClick={onOpenImport}
      className="min-h-[44px] px-4 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
    >
      <FilePlus2 className="w-4 h-4" />
      <span>Bagikan / Impor Kisi-Kisi & Soal</span>
    </button>
  </div>
);
