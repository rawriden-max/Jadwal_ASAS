import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Calendar as CalendarIcon,
  Clock,
  Image as ImageIcon,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { SCHEDULE_DAYS, getSessionsForClass } from '../data/schedule';
import { SUBJECTS_BY_SLUG } from '../data/subjects';
import { getSubjectTheme } from '../lib/subjectTheme';
import {
  getClassOverallReadiness,
  getResolvedSubject,
  getSubjectReadiness
} from '../lib/subjectUtils';
import { ClassId, CommunityItem, ScheduleSession, SubjectSlug, UserProgress } from '../types';
import { SubjectIcon } from './SubjectIcon';

interface ScheduleViewProps {
  selectedClass: ClassId;
  progress: UserProgress;
  communityItems?: CommunityItem[];
  onOpenSubject: (slug: SubjectSlug, tab?: 'kisi' | 'materi' | 'kuis') => void;
}

interface CalendarCell {
  dateStr: string;
  dayNum: number;
  isNov: boolean;
  isJan: boolean;
  sessions: ScheduleSession[];
}

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function getTodayWibDateStr(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === 'year')?.value || '2026';
  const m = parts.find((p) => p.type === 'month')?.value || '11';
  const d = parts.find((p) => p.type === 'day')?.value || '30';
  return `${y}-${m}-${d}`;
}

function getActiveExamDateStr(todayWib: string): string {
  if (SCHEDULE_DAYS.some((d) => d.date === todayWib)) return todayWib;
  const upcoming = SCHEDULE_DAYS.find((d) => d.date > todayWib);
  if (upcoming) return upcoming.date;
  return SCHEDULE_DAYS[SCHEDULE_DAYS.length - 1]?.date || '2026-11-30';
}

function buildDec2026Grid(sessions: ScheduleSession[]): CalendarCell[] {
  const byDate = new Map<string, ScheduleSession[]>();
  sessions.forEach((s) => {
    const arr = byDate.get(s.date) || [];
    arr.push(s);
    byDate.set(s.date, arr);
  });

  const cells: CalendarCell[] = [];
  cells.push({
    dateStr: '2026-11-30',
    dayNum: 30,
    isNov: true,
    isJan: false,
    sessions: byDate.get('2026-11-30') || []
  });

  for (let d = 1; d <= 31; d++) {
    const ds = `2026-12-${String(d).padStart(2, '0')}`;
    cells.push({
      dateStr: ds,
      dayNum: d,
      isNov: false,
      isJan: false,
      sessions: byDate.get(ds) || []
    });
  }

  for (let d = 1; d <= 3; d++) {
    const ds = `2027-01-${String(d).padStart(2, '0')}`;
    cells.push({
      dateStr: ds,
      dayNum: d,
      isNov: false,
      isJan: true,
      sessions: []
    });
  }

  return cells;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  selectedClass,
  progress,
  communityItems = [],
  onOpenSubject
}) => {
  const todayWib = useMemo(() => getTodayWibDateStr(), []);
  const activeExamDate = useMemo(() => getActiveExamDateStr(todayWib), [todayWib]);

  const [selectedDate, setSelectedDate] = useState<string>(() => activeExamDate);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [focusSubjectSlug, setFocusSubjectSlug] = useState<SubjectSlug | null>(null);

  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [imageZoom, setImageZoom] = useState(1);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (!imageModalOpen && !drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (imageModalOpen) setImageModalOpen(false);
        else if (drawerOpen) setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [imageModalOpen, drawerOpen]);

  const classSessions = useMemo(
    () => getSessionsForClass(selectedClass),
    [selectedClass]
  );

  const overall = useMemo(
    () => getClassOverallReadiness(selectedClass, progress, communityItems),
    [selectedClass, progress, communityItems]
  );

  const calendarCells = useMemo(
    () => buildDec2026Grid(classSessions),
    [classSessions]
  );

  const activeDay = useMemo(
    () => SCHEDULE_DAYS.find((d) => d.date === selectedDate) || SCHEDULE_DAYS[0],
    [selectedDate]
  );

  const daySessions = useMemo(
    () => classSessions.filter((s) => s.date === selectedDate),
    [classSessions, selectedDate]
  );

  const openQuickPeek = (dateStr: string, subjSlug?: SubjectSlug) => {
    setSelectedDate(dateStr);
    setFocusSubjectSlug(subjSlug || null);
    setDrawerOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Editorial Deep Crimson Hero Banner */}
      <section
        style={{
          backgroundImage:
            'radial-gradient(rgba(245, 208, 138, 0.08) 1px, transparent 1px), linear-gradient(135deg, #4A0E1A 0%, #6B1525 55%, #340A13 100%)',
          backgroundSize: '18px 18px, 100% 100%'
        }}
        className="rounded-3xl border border-[#8D283A]/50 p-6 sm:p-8 text-[#FFFDF9] shadow-[0_14px_38px_-14px_rgba(74,14,26,0.45)] flex flex-col lg:flex-row lg:items-center justify-between gap-6"
      >
        <div className="space-y-4 max-w-2xl">
          <div className="font-fantasy text-[11px] font-semibold tracking-widest text-[#F0C26E] uppercase">
            ASAS GANJIL · KELAS {selectedClass} · MAN 19 JAKARTA
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.12] text-[#FFFDF9]">
            Ruang belajar <em className="italic text-[#F0C26E]">bersama</em>
            <br />
            Kelas XI.
          </h1>

          <p className="font-novel text-xs sm:text-sm text-[#F4DCE0] leading-relaxed max-w-xl">
            Jadwal resmi ASAS 30 Nov - 7 Des 2026, checklist kisi-kisi, serta materi &amp; soal hasil kolaborasi teman seangkatan.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                const firstSession = classSessions[0];
                if (firstSession) onOpenSubject(firstSession.subjectSlug, 'kisi');
              }}
              className="min-h-[42px] px-4 rounded-xl bg-[#D49A3A] hover:bg-[#E0A949] text-[#23171A] text-xs font-bold inline-flex items-center gap-2 shadow-sm transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>Mulai Belajar</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setImageZoom(1);
                setImageModalOpen(true);
              }}
              className="min-h-[42px] px-4 rounded-xl border border-[#FFFDF9]/25 bg-[#FFFDF9]/10 hover:bg-[#FFFDF9]/18 text-[#FFFDF9] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <ImageIcon className="w-4 h-4 text-[#F0C26E]" />
              <span>Lihat Jadwal Asli</span>
            </button>
          </div>
        </div>

        {/* Stat Tiles */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
          <div className="rounded-2xl border border-[#FFFDF9]/15 bg-[#2B0810]/55 px-3.5 py-3 min-w-[92px]">
            <div className="font-mono-num text-xl font-bold text-[#F0C26E]">
              {overall.totalSubjects}
            </div>
            <div className="font-fantasy text-[10px] text-[#E9C9CE] uppercase mt-0.5">
              Mapel
            </div>
          </div>
          <div className="rounded-2xl border border-[#FFFDF9]/15 bg-[#2B0810]/55 px-3.5 py-3 min-w-[92px]">
            <div className="font-mono-num text-xl font-bold text-[#FFFDF9]">
              {overall.percent}%
            </div>
            <div className="font-fantasy text-[10px] text-[#E9C9CE] uppercase mt-0.5">
              Kesiapan
            </div>
          </div>
          <div className="rounded-2xl border border-[#FFFDF9]/15 bg-[#2B0810]/55 px-3.5 py-3 min-w-[92px]">
            <div className="font-mono-num text-xl font-bold text-[#FFFDF9]">
              {overall.totalKisi}
            </div>
            <div className="font-fantasy text-[10px] text-[#E9C9CE] uppercase mt-0.5">
              Indikator
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Horizontal Scrollable Date Pill Strip */}
      <section className="md:hidden space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <span className="text-xs font-semibold text-[#4A2E33]">Tanggal Ujian</span>
          <span className="font-mono-num text-[11px] text-[#8A6D72]">Geser ke samping</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 snap-x">
          {SCHEDULE_DAYS.map((day) => {
            const active = day.date === selectedDate;
            const count = classSessions.filter((s) => s.date === day.date).length;
            return (
              <button
                key={day.date}
                type="button"
                onClick={() => openQuickPeek(day.date)}
                className={`snap-start shrink-0 min-h-[50px] px-4 py-2 rounded-2xl border text-left transition-all ${active
                    ? 'border-[#7A1C2A] bg-[#7A1C2A] text-[#FFFDF9] shadow-sm'
                    : 'border-[#E8DCCB] bg-[#FFFDF9] text-[#4A2E33]'
                  }`}
              >
                <div className="text-[11px] opacity-80">{day.dayName}</div>
                <div className="font-mono-num text-xs font-bold">
                  {day.shortLabel} ({count})
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Desktop Editorial Calendar */}
      <section className="hidden md:block rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] shadow-[0_4px_20px_rgba(74,14,26,0.04)] overflow-hidden">
        <div className="px-5 py-3.5 bg-[#4A0E1A] text-[#FFFDF9] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CalendarIcon className="w-4 h-4 text-[#F0C26E]" />
            <h2 className="font-display text-sm font-bold">Desember 2026</h2>
          </div>
          <span className="font-mono-num text-xs text-[#F4DCE0]">
            Klik tanggal atau mapel untuk Quick-Peek
          </span>
        </div>

        <div className="grid grid-cols-7 border-b border-[#E8DCCB] bg-[#F5EDE0]/75">
          {WEEKDAYS.map((wd) => (
            <div
              key={wd}
              className="py-2 px-3 text-[11px] font-mono-num font-semibold uppercase text-[#7A6469]"
            >
              {wd}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {calendarCells.map((cell, idx) => {
            const hasExam = cell.sessions.length > 0;
            const isSelected = cell.dateStr === selectedDate;
            const isTodayHighlight = cell.dateStr === activeExamDate;
            const isPastExam = hasExam && cell.dateStr < todayWib;
            const outOfMonth = cell.isNov || cell.isJan;

            return (
              <div
                key={cell.dateStr}
                onClick={() => {
                  if (hasExam) openQuickPeek(cell.dateStr);
                  else if (!cell.isJan) setSelectedDate(cell.dateStr);
                }}
                role={hasExam ? 'button' : undefined}
                tabIndex={hasExam ? 0 : undefined}
                onKeyDown={(e) => {
                  if (hasExam && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    openQuickPeek(cell.dateStr);
                  }
                }}
                className={`min-h-[96px] p-2.5 text-left border-b border-r border-[#E8DCCB]/75 flex flex-col gap-1.5 transition-colors ${(idx + 1) % 7 === 0 ? 'border-r-0' : ''
                  } ${isSelected
                    ? 'bg-[#F9EAEC]/60 ring-1 ring-inset ring-[#7A1C2A]/50'
                    : isPastExam
                      ? 'cursor-pointer opacity-65 hover:opacity-100 hover:bg-[#FBF6EE]'
                      : hasExam
                        ? 'cursor-pointer hover:bg-[#FBF6EE]'
                        : 'opacity-55'
                  }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`font-mono-num text-xs font-semibold ${isTodayHighlight
                        ? 'px-1.5 py-0.5 rounded-md bg-[#4A0E1A] text-[#F5D08A]'
                        : isSelected
                          ? 'text-[#7A1C2A]'
                          : outOfMonth
                            ? 'text-[#A28D91]'
                            : 'text-[#23171A]'
                      }`}
                  >
                    {cell.isNov ? '30 Nov' : cell.isJan ? `${cell.dayNum} Jan` : cell.dayNum}
                  </span>
                </div>

                <div className="space-y-1 w-full">
                  {cell.sessions.map((s) => {
                    const subj = SUBJECTS_BY_SLUG[s.subjectSlug];
                    const pTheme = getSubjectTheme(subj.slug);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openQuickPeek(cell.dateStr, subj.slug);
                        }}
                        className={`w-full flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[11px] font-medium truncate transition-transform hover:scale-[1.02] ${pTheme.pill}`}
                      >
                        <SubjectIcon name={subj.iconName} className="w-3 h-3 shrink-0" />
                        <span className="truncate">{subj.shortName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Selected Day Session Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#23171A]">
            {daySessions.length > 0 ? activeDay.fullLabel : `Tanggal ${selectedDate}`}
          </h2>
          {daySessions.length > 0 && (
            <button
              type="button"
              onClick={() => openQuickPeek(selectedDate)}
              className="hidden md:inline-flex items-center gap-1 text-xs font-semibold text-[#7A1C2A] hover:underline"
            >
              <span>Buka Quick-Peek</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {daySessions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D6C4AF] bg-[#FFFDF9]/80 p-6 text-center space-y-3">
            <p className="font-novel text-sm text-[#7A6469]">
              Tidak ada ujian ASAS pada tanggal ini.
            </p>
            <button
              type="button"
              onClick={() => setSelectedDate('2026-11-30')}
              className="min-h-[40px] px-4 rounded-xl bg-[#4A0E1A] hover:bg-[#7A1C2A] text-[#FFFDF9] text-xs font-semibold"
            >
              Lompat ke 30 Nov
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {daySessions.map((session) => {
              const rawSubj = SUBJECTS_BY_SLUG[session.subjectSlug];
              const subj = getResolvedSubject(rawSubj, progress, communityItems);
              const readiness = getSubjectReadiness(subj, progress);
              const pTheme = getSubjectTheme(subj.slug);

              return (
                <motion.div
                  key={session.id}
                  whileHover={{ y: -3 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  onClick={() => onOpenSubject(subj.slug, 'kisi')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenSubject(subj.slug, 'kisi');
                    }
                  }}
                  className={`cursor-pointer rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] shadow-[0_2px_12px_rgba(74,14,26,0.04)] p-5 space-y-4 transition-all ${pTheme.hoverGlow}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-mono-num text-xs font-semibold text-[#5C4449]">
                      <Clock className="w-3.5 h-3.5 text-[#7A1C2A]" />
                      {session.startTime} - {session.endTime} WIB
                    </span>
                    {readiness.percent > 0 && (
                      <span className="font-mono-num text-[11px] font-bold text-[#7A1C2A]">
                        {readiness.percent}%
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${pTheme.iconBox}`}
                    >
                      <SubjectIcon name={subj.iconName} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-bold text-[#23171A] truncate">
                        {subj.name}
                      </h3>
                      <p className="text-xs text-[#7A6469]">
                        {readiness.hasContent
                          ? `${subj.chapters.length} bab · ${subj.quizzes.length} soal`
                          : 'Belum ada materi'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* Quick-Peek Slide-Over Drawer (Desktop) / Bottom Sheet (Mobile) */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#23171A]/45 backdrop-blur-sm flex items-end md:items-stretch md:justify-end"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Quick-Peek Jadwal"
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full md:w-[440px] max-h-[85vh] md:max-h-full rounded-t-3xl md:rounded-none md:rounded-l-3xl bg-[#FFFDF9] border-t md:border-t-0 md:border-l border-[#E8DCCB] p-5 sm:p-6 overflow-y-auto space-y-5 shadow-2xl"
            >
              <div className="md:hidden w-10 h-1 rounded-full bg-[#D6C4AF] mx-auto -mt-1" />

              <div className="flex items-start justify-between gap-3 border-b border-[#E8DCCB]/80 pb-4">
                <div>
                  <span className="font-fantasy text-[11px] font-semibold uppercase text-[#7A1C2A]">
                    Quick-Peek · Kelas {selectedClass}
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#23171A] mt-0.5">
                    {activeDay.fullLabel}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Tutup Quick-Peek"
                  className="min-h-[38px] min-w-[38px] rounded-xl bg-[#F5EDE0] inline-flex items-center justify-center text-[#5C4449] hover:text-[#23171A]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                {daySessions.map((session) => {
                  const raw = SUBJECTS_BY_SLUG[session.subjectSlug];
                  const subj = getResolvedSubject(raw, progress, communityItems);
                  const pTheme = getSubjectTheme(subj.slug);
                  const isFocused = focusSubjectSlug === subj.slug;

                  return (
                    <div
                      key={session.id}
                      className={`rounded-2xl border p-4 space-y-3 ${isFocused
                          ? 'border-[#C97B86] bg-[#F9EAEC]/55'
                          : 'border-[#E8DCCB] bg-[#FBF6EE]'
                        }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${pTheme.iconBox}`}
                          >
                            <SubjectIcon name={subj.iconName} className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-display text-sm font-bold text-[#23171A] truncate">
                              {subj.name}
                            </h4>
                            <div className="font-mono-num text-[11px] text-[#7A6469]">
                              {session.startTime} - {session.endTime} WIB
                            </div>
                          </div>
                        </div>
                      </div>

                      {subj.kisiKisi.length > 0 ? (
                        <div className="space-y-1.5 text-xs text-[#5C4449]">
                          <div className="font-semibold text-[#23171A]">
                            Preview Kisi-Kisi ({subj.kisiKisi.length}):
                          </div>
                          <ul className="font-novel list-disc pl-4 space-y-1">
                            {subj.kisiKisi.slice(0, 2).map((k) => (
                              <li key={k.id}>{k.topic}</li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <p className="font-novel text-xs text-[#7A6469]">
                          Kisi-kisi & materi belum ditambahkan.
                        </p>
                      )}

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setDrawerOpen(false);
                            onOpenSubject(subj.slug, 'materi');
                          }}
                          className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#4A0E1A] hover:bg-[#7A1C2A] text-[#FFFDF9] text-xs font-semibold transition-colors"
                        >
                          Mulai Belajar
                        </button>
                        {subj.quizzes.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setDrawerOpen(false);
                              onOpenSubject(subj.slug, 'kuis');
                            }}
                            className="min-h-[40px] px-3.5 rounded-xl border border-[#E8DCCB] bg-[#FFFDF9] text-xs font-semibold text-[#23171A]"
                          >
                            Kuis ({subj.quizzes.length})
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox Modal: Jadwal Asli */}
      {imageModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Foto Jadwal Resmi ASAS"
          className="fixed inset-0 z-50 flex flex-col bg-[#1B090D]/90 backdrop-blur-sm p-3 sm:p-6"
          onClick={() => setImageModalOpen(false)}
        >
          <div
            className="mx-auto w-full max-w-5xl flex items-center justify-between pb-3 text-[#FFFDF9]"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="font-display text-sm sm:text-base font-bold">
                Jadwal Resmi ASAS Ganjil Kelas XI MAN 19 Jakarta
              </h3>
              <p className="font-mono-num text-[11px] text-[#E9C9CE]">
                Zoom: {Math.round(imageZoom * 100)}%
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setImageZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}
                aria-label="Perkecil gambar"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/20 inline-flex items-center justify-center"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setImageZoom(1)}
                aria-label="Reset zoom"
                className="min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/20 inline-flex items-center justify-center text-xs font-mono-num"
              >
                <Maximize2 className="w-3.5 h-3.5 mr-1.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => setImageZoom((z) => Math.min(2.5, +(z + 0.25).toFixed(2)))}
                aria-label="Perbesar gambar"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/20 inline-flex items-center justify-center"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setImageModalOpen(false)}
                aria-label="Tutup modal jadwal"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-white/15 hover:bg-rose-600/80 inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            className="flex-1 overflow-auto rounded-2xl border border-white/15 bg-[#120608] flex items-center justify-center p-4"
            onClick={(e) => e.stopPropagation()}
          >
            {imageError ? (
              <div className="max-w-md text-center space-y-2 text-[#E9C9CE]">
                <ImageIcon className="w-10 h-10 mx-auto text-[#8A6D72]" />
                <p className="text-sm font-semibold">
                  File gambar jadwal belum tersedia di /jadwal-asli.jpg
                </p>
              </div>
            ) : (
              <img
                src="/jadwal-asli.jpg"
                alt="Jadwal Resmi ASAS Ganjil Kelas XI MAN 19 Jakarta 2026/2027"
                onError={() => setImageError(true)}
                style={{
                  transform: `scale(${imageZoom})`,
                  transformOrigin: 'center center'
                }}
                className="max-w-full max-h-full object-contain rounded-lg transition-transform duration-150"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};
