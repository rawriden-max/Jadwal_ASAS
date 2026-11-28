import React, { useMemo, useState } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import { ChevronRight, Pin, Search } from 'lucide-react';
import { SCHEDULE_DAYS, getSessionForSubjectAndClass } from '../data/schedule';
import { getSubjectsForClass } from '../data/subjects';
import { getSubjectTheme } from '../lib/subjectTheme';
import { getResolvedSubject, getSubjectReadiness } from '../lib/subjectUtils';
import { ClassId, CommunityItem, SubjectData, SubjectSlug, UserProgress } from '../types';
import { SubjectIcon } from './SubjectIcon';

interface SubjectsViewProps {
  selectedClass: ClassId;
  progress: UserProgress;
  communityItems?: CommunityItem[];
  onOpenSubject: (slug: SubjectSlug) => void;
  onTogglePin: (slug: SubjectSlug) => void;
}

type StatusFilter = 'all' | 'has-content' | 'empty';

interface SubjectCardProps {
  subject: SubjectData;
  shortDateLabel: string;
  readinessPercent: number;
  hasContent: boolean;
  isPinned: boolean;
  onOpen: () => void;
  onTogglePin: (e: React.MouseEvent) => void;
}

const SubjectCard: React.FC<SubjectCardProps> = ({
  subject,
  shortDateLabel,
  readinessPercent,
  hasContent,
  isPinned,
  onOpen,
  onTogglePin
}) => {
  const pTheme = getSubjectTheme(subject.slug);
  const radius = 21;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (readinessPercent / 100) * circumference;

  const metaLine = hasContent
    ? `${shortDateLabel} · ${subject.chapters.length} bab · ${subject.quizzes.length} soal`
    : `${shortDateLabel} · Belum ada materi`;

  return (
    <motion.div
      layoutId={`subject-card-${subject.slug}`}
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      role="button"
      tabIndex={0}
      className={`group relative cursor-pointer rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111318] shadow-[0_2px_10px_rgba(15,23,42,0.03)] dark:shadow-none p-5 flex flex-col justify-between gap-5 transition-all duration-200 ${pTheme.hoverGlow}`}
    >
      <div className="flex items-start justify-between gap-3">
        {/* 1. Pastel Icon inside thin SVG Circular Progress Ring */}
        <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
          {readinessPercent > 0 && (
            <svg
              className="absolute inset-0 w-12 h-12 -rotate-90 pointer-events-none"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                className="text-slate-200/70 dark:text-white/10"
              />
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke={pTheme.ringHex}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
              />
            </svg>
          )}
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center ${pTheme.iconBox}`}
          >
            <SubjectIcon name={subject.iconName} className="w-4 h-4" />
          </div>
        </div>

        {/* Top-right Pin + ChevronRight */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onTogglePin}
            aria-label={isPinned ? `Lepas sematan ${subject.name}` : `Sematkan ${subject.name}`}
            aria-pressed={isPinned}
            title={isPinned ? 'Lepas dari Fokus Hari Ini' : 'Pin ke Fokus Hari Ini'}
            className={`h-8 w-8 rounded-lg inline-flex items-center justify-center transition-all ${
              isPinned
                ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/15 opacity-100'
                : 'text-slate-400 opacity-70 sm:opacity-0 group-hover:opacity-100 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-700 dark:hover:text-zinc-200'
            }`}
          >
            <Pin className="w-3.5 h-3.5" fill={isPinned ? 'currentColor' : 'none'} />
          </button>
          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-zinc-200 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </div>

      {/* 2. Bold Title + 3. Single Muted Metadata Line */}
      <div className="space-y-1">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-zinc-100 leading-snug line-clamp-2">
          {subject.name}
        </h3>
        <p className="text-xs text-slate-500 dark:text-zinc-400 truncate">{metaLine}</p>
      </div>
    </motion.div>
  );
};

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  selectedClass,
  progress,
  communityItems = [],
  onOpenSubject,
  onTogglePin
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [dayFilter, setDayFilter] = useState<string>('all');

  const subjects = useMemo(() => {
    return getSubjectsForClass(selectedClass).map((s) => {
      const resolved = getResolvedSubject(s, progress, communityItems);
      const session = getSessionForSubjectAndClass(s.slug, selectedClass);
      const readiness = getSubjectReadiness(resolved, progress);
      const shortDay = session ? session.dayLabel.split(',')[0].slice(0, 3) : '-';
      const shortDateLabel = session ? `${shortDay}, ${session.shortDate}` : 'Jadwal -';
      return {
        subject: resolved,
        session,
        shortDateLabel,
        readiness
      };
    });
  }, [selectedClass, progress, communityItems]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subjects.filter(({ subject, session, readiness }) => {
      if (q && !subject.name.toLowerCase().includes(q)) return false;
      if (statusFilter === 'has-content' && !readiness.hasContent) return false;
      if (statusFilter === 'empty' && readiness.hasContent) return false;
      if (dayFilter !== 'all' && session?.date !== dayFilter) return false;
      return true;
    });
  }, [subjects, query, statusFilter, dayFilter]);

  const pinnedList = useMemo(
    () => filtered.filter((item) => progress.pinnedSlugs.includes(item.subject.slug)),
    [filtered, progress.pinnedSlugs]
  );

  const regularList = useMemo(
    () => filtered.filter((item) => !progress.pinnedSlugs.includes(item.subject.slug)),
    [filtered, progress.pinnedSlugs]
  );

  return (
    <div className="space-y-6">
      {/* Header + Minimal Search */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-zinc-50">
            Mata Pelajaran
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-1">
            {subjects.length} mata pelajaran resmi kelas{' '}
            <strong className="font-mono-num text-indigo-600 dark:text-indigo-400">
              {selectedClass}
            </strong>
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari mata pelajaran..."
            aria-label="Cari mata pelajaran"
            className="w-full min-h-[44px] sm:min-h-[40px] pl-10 pr-3.5 rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111318] shadow-[0_2px_10px_rgba(15,23,42,0.03)] text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Fluid Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111318]">
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'has-content', label: 'Sudah Ada Materi' },
              { id: 'empty', label: 'Belum Dipelajari' }
            ] as { id: StatusFilter; label: string }[]
          ).map((item) => {
            const active = statusFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStatusFilter(item.id)}
                className={`relative min-h-[36px] px-3.5 rounded-lg text-xs font-semibold transition-colors ${
                  active
                    ? 'text-white'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="subject-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-slate-900 dark:bg-indigo-600"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        <select
          value={dayFilter}
          onChange={(e) => setDayFilter(e.target.value)}
          aria-label="Filter berdasarkan hari ujian"
          className="min-h-[40px] px-3 rounded-xl text-xs font-medium border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111318] text-slate-700 dark:text-zinc-300 cursor-pointer"
        >
          <option value="all">Semua Hari Ujian</option>
          {SCHEDULE_DAYS.map((d) => (
            <option key={d.date} value={d.date}>
              {d.dayName}, {d.shortLabel}
            </option>
          ))}
        </select>
      </div>

      {/* Empty Filter State */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/15 bg-white/80 dark:bg-[#111318]/70 p-8 text-center space-y-2.5">
          <p className="text-sm font-medium text-slate-700 dark:text-zinc-300">
            Tidak ada mata pelajaran yang cocok dengan filter saat ini.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setStatusFilter('all');
              setDayFilter('all');
            }}
            className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <LayoutGroup id="subjects-grid-group">
          <div className="space-y-6">
            {/* Pinned Section: Sedang Fokus Dipelajari */}
            {pinnedList.length > 0 && (
              <section className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  <Pin className="w-3.5 h-3.5" fill="currentColor" />
                  <span>Sedang Fokus Dipelajari ({pinnedList.length})</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {pinnedList.map(({ subject, shortDateLabel, readiness }) => (
                    <SubjectCard
                      key={subject.slug}
                      subject={subject}
                      shortDateLabel={shortDateLabel}
                      readinessPercent={readiness.percent}
                      hasContent={readiness.hasContent}
                      isPinned
                      onOpen={() => onOpenSubject(subject.slug)}
                      onTogglePin={(e) => {
                        e.stopPropagation();
                        onTogglePin(subject.slug);
                      }}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Main 4-Column Airy Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {regularList.map(({ subject, shortDateLabel, readiness }) => (
                <SubjectCard
                  key={subject.slug}
                  subject={subject}
                  shortDateLabel={shortDateLabel}
                  readinessPercent={readiness.percent}
                  hasContent={readiness.hasContent}
                  isPinned={false}
                  onOpen={() => onOpenSubject(subject.slug)}
                  onTogglePin={(e) => {
                    e.stopPropagation();
                    onTogglePin(subject.slug);
                  }}
                />
              ))}
            </div>
          </div>
        </LayoutGroup>
      )}
    </div>
  );
};
