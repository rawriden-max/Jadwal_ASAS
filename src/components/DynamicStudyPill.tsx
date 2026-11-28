import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Coffee,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Zap
} from 'lucide-react';
import { getSessionForSubjectAndClass } from '../data/schedule';
import { SUBJECTS_BY_SLUG, getSubjectsForClass } from '../data/subjects';
import {
  formatCountdownParts,
  getClassOverallReadiness,
  getNearestUpcomingSession,
  getResolvedSubject,
  getSubjectReadiness
} from '../lib/subjectUtils';
import { ClassId, CommunityItem, SubjectSlug, UserProgress } from '../types';

interface DynamicStudyPillProps {
  selectedClass: ClassId;
  progress: UserProgress;
  communityItems?: CommunityItem[];
  activeSubjectSlug?: SubjectSlug | null;
  onOpenSubject: (slug: SubjectSlug) => void;
}

const DEFAULT_FOCUS_MIN = 25;
const BREAK_SEC = 5 * 60;

export const DynamicStudyPill: React.FC<DynamicStudyPillProps> = ({
  selectedClass,
  progress,
  communityItems = [],
  activeSubjectSlug = null,
  onOpenSubject
}) => {
  const [expanded, setExpanded] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [focusMinutes, setFocusMinutes] = useState<number>(DEFAULT_FOCUS_MIN);
  const [customMinInput, setCustomMinInput] = useState<string>(String(DEFAULT_FOCUS_MIN));
  const [pomoMode, setPomoMode] = useState<'focus' | 'break'>('focus');
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_FOCUS_MIN * 60);
  const [running, setRunning] = useState(false);

  const classSubjects = useMemo(
    () => getSubjectsForClass(selectedClass),
    [selectedClass]
  );

  const nearest = useMemo(
    () => getNearestUpcomingSession(selectedClass, nowMs),
    [selectedClass, nowMs]
  );

  const [focusSubjectSlug, setFocusSubjectSlug] = useState<SubjectSlug>(
    () => nearest.session?.subjectSlug || classSubjects[0]?.slug || 'bahasa-indonesia'
  );

  // Sync focusSubjectSlug if class changes and previous subject isn't in new class
  useEffect(() => {
    if (!classSubjects.some((s) => s.slug === focusSubjectSlug)) {
      setFocusSubjectSlug(
        nearest.session?.subjectSlug || classSubjects[0]?.slug || 'bahasa-indonesia'
      );
    }
  }, [classSubjects, focusSubjectSlug, nearest.session?.subjectSlug]);

  // If user opens a subject detail view and hasn't manually changed pill focus away, track it smoothly
  useEffect(() => {
    if (activeSubjectSlug && classSubjects.some((s) => s.slug === activeSubjectSlug)) {
      setFocusSubjectSlug(activeSubjectSlug);
    }
  }, [activeSubjectSlug, classSubjects]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          const next = pomoMode === 'focus' ? 'break' : 'focus';
          setPomoMode(next);
          setRunning(false);
          return next === 'focus' ? focusMinutes * 60 : BREAK_SEC;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, pomoMode, focusMinutes]);

  const countdown = useMemo(
    () => formatCountdownParts(nearest.diffMs),
    [nearest.diffMs]
  );

  const overall = useMemo(
    () => getClassOverallReadiness(selectedClass, progress, communityItems),
    [selectedClass, progress, communityItems]
  );

  const focusSubject = useMemo(() => {
    const raw =
      SUBJECTS_BY_SLUG[focusSubjectSlug] || classSubjects[0] || SUBJECTS_BY_SLUG['bahasa-indonesia'];
    return getResolvedSubject(raw, progress, communityItems);
  }, [focusSubjectSlug, classSubjects, progress, communityItems]);

  const focusReadiness = useMemo(
    () => getSubjectReadiness(focusSubject, progress),
    [focusSubject, progress]
  );

  const focusSession = useMemo(
    () => getSessionForSubjectAndClass(focusSubject.slug, selectedClass),
    [focusSubject.slug, selectedClass]
  );

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const applyFocusMinutes = (rawMins: number) => {
    const clamped = Math.max(1, Math.min(180, Math.round(rawMins) || DEFAULT_FOCUS_MIN));
    setRunning(false);
    setPomoMode('focus');
    setFocusMinutes(clamped);
    setCustomMinInput(String(clamped));
    setSecondsLeft(clamped * 60);
  };

  const switchToBreak = () => {
    setRunning(false);
    setPomoMode('break');
    setSecondsLeft(BREAK_SEC);
  };

  return (
    <div className="px-3 sm:px-6 pt-2 flex justify-center">
      <motion.div
        layout
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        className={`w-full transition-all ${
          expanded ? 'max-w-3xl' : 'max-w-xl'
        } rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md shadow-[0_4px_20px_rgba(15,23,42,0.06)] overflow-hidden`}
      >
        {/* Compact Header Strip */}
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 min-h-[44px]">
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            aria-expanded={expanded}
            aria-label="Dynamic Study Pill"
            className="flex-1 min-w-0 flex items-center gap-2 text-left py-1"
          >
            <span className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 inline-flex items-center justify-center shrink-0">
              <Zap className="w-3.5 h-3.5" />
            </span>
            <span className="text-xs font-medium text-slate-700 truncate">
              <span className="text-slate-400">Fokus: </span>
              <strong className="font-semibold text-slate-900">
                {focusSubject.shortName}
              </strong>
              <span className="font-mono-num text-slate-500">
                {focusSession ? ` · ${focusSession.startTime}` : ''} · {focusReadiness.percent}%
              </span>
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${
                expanded ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Mini Pomodoro Quick Control */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-mono-num text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
              {mins}:{secs}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setRunning((r) => !r);
              }}
              aria-label={running ? 'Jeda Timer Fokus' : 'Mulai Timer Fokus'}
              className={`h-8 w-8 rounded-full inline-flex items-center justify-center transition-colors ${
                running
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600'
              }`}
            >
              {running ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5 ml-0.5" />
              )}
            </button>
          </div>
        </div>

        {/* Expanded 3-Column Study Control Panel */}
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="border-t border-slate-100 px-3.5 py-3"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* 1. Kisi-Kisi Total */}
                <div className="rounded-xl bg-[#F7F8FA] p-3 flex flex-col justify-between gap-2.5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-semibold text-slate-700">
                        Kisi-Kisi Total ({selectedClass})
                      </span>
                      <span className="font-mono-num font-bold text-indigo-600">
                        {overall.percent}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 transition-all duration-300"
                        style={{ width: `${overall.percent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono-num text-slate-500 pt-1">
                    <span>
                      {overall.checkedKisiTotal}/{overall.totalKisi} kisi
                    </span>
                    {nearest.status !== 'finished' && (
                      <span title="Countdown ujian terdekat">
                        {countdown.days > 0 ? `H-${countdown.days} ` : ''}
                        {countdown.hours}:{countdown.minutes}:{countdown.seconds}
                      </span>
                    )}
                  </div>
                </div>

                {/* 2. Kisi-Kisi Mapel (Switchable) */}
                <div className="rounded-xl bg-[#F7F8FA] p-3 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 shrink-0">
                      <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Kisi Mapel</span>
                    </span>
                    <select
                      value={focusSubject.slug}
                      onChange={(e) => setFocusSubjectSlug(e.target.value as SubjectSlug)}
                      aria-label="Pilih Mapel Fokus"
                      className="min-w-0 flex-1 max-w-[155px] h-7 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-medium text-slate-800 cursor-pointer"
                    >
                      {classSubjects.map((s) => (
                        <option key={s.slug} value={s.slug}>
                          {s.shortName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-mono-num">
                      <span className="text-slate-500">
                        {focusReadiness.totalKisi > 0
                          ? `${focusReadiness.checkedCount}/${focusReadiness.totalKisi} kisi`
                          : 'Belum ada kisi-kisi'}
                      </span>
                      <span className="font-bold text-indigo-600">{focusReadiness.percent}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 transition-all duration-300"
                        style={{ width: `${focusReadiness.percent}%` }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onOpenSubject(focusSubject.slug);
                      setExpanded(false);
                    }}
                    className="w-full min-h-[32px] px-2.5 rounded-lg bg-slate-900 hover:bg-indigo-600 text-white text-[11px] font-semibold inline-flex items-center justify-between transition-colors"
                  >
                    <span className="truncate">Buka {focusSubject.shortName}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>

                {/* 3. Focus Timer (Customizable) */}
                <div className="rounded-xl bg-[#F7F8FA] p-3 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                      {pomoMode === 'focus' ? (
                        <Timer className="w-3.5 h-3.5 text-indigo-600" />
                      ) : (
                        <Coffee className="w-3.5 h-3.5 text-amber-500" />
                      )}
                      <span>{pomoMode === 'focus' ? 'Focus Timer' : 'Istirahat'}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        pomoMode === 'focus' ? applyFocusMinutes(focusMinutes) : switchToBreak()
                      }
                      aria-label="Reset timer fokus"
                      className="p-1 rounded-md text-slate-400 hover:text-slate-700"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Presets: 15m, 25m, 45m, Break 5m */}
                  <div className="flex items-center gap-1 flex-wrap">
                    {[15, 25, 45].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => applyFocusMinutes(m)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
                          pomoMode === 'focus' && focusMinutes === m
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-600 hover:border-indigo-300'
                        }`}
                      >
                        {m}m
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={switchToBreak}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
                        pomoMode === 'break'
                          ? 'bg-amber-500 text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:border-amber-300'
                      }`}
                    >
                      5m
                    </button>
                  </div>

                  {/* Custom Minute Stepper + Input + Start/Pause */}
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => applyFocusMinutes(focusMinutes - 5)}
                        aria-label="Kurangi 5 menit"
                        className="h-7 w-7 rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 inline-flex items-center justify-center"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <input
                        type="number"
                        min={1}
                        max={180}
                        aria-label="Durasi fokus dalam menit"
                        value={customMinInput}
                        onChange={(e) => {
                          setCustomMinInput(e.target.value);
                          const val = parseInt(e.target.value, 10);
                          if (!Number.isNaN(val) && val >= 1 && val <= 180) {
                            setRunning(false);
                            setPomoMode('focus');
                            setFocusMinutes(val);
                            setSecondsLeft(val * 60);
                          }
                        }}
                        className="w-11 h-7 rounded-lg border border-slate-200 bg-white text-center font-mono-num text-[11px] font-semibold text-slate-800"
                      />
                      <button
                        type="button"
                        onClick={() => applyFocusMinutes(focusMinutes + 5)}
                        aria-label="Tambah 5 menit"
                        className="h-7 w-7 rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 inline-flex items-center justify-center"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setRunning((r) => !r)}
                      className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                        running
                          ? 'bg-amber-500 text-white'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                      }`}
                    >
                      {running ? 'Jeda' : 'Mulai'}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
