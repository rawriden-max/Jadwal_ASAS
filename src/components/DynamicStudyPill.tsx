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

  useEffect(() => {
    if (!classSubjects.some((s) => s.slug === focusSubjectSlug)) {
      setFocusSubjectSlug(
        nearest.session?.subjectSlug || classSubjects[0]?.slug || 'bahasa-indonesia'
      );
    }
  }, [classSubjects, focusSubjectSlug, nearest.session?.subjectSlug]);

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
        } rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9]/95 backdrop-blur-md shadow-[0_4px_20px_rgba(74,14,26,0.07)] overflow-hidden`}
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
            <span className="w-6 h-6 rounded-full bg-[#F9EAEC] text-[#7A1C2A] inline-flex items-center justify-center shrink-0">
              <Zap className="w-3.5 h-3.5" />
            </span>
            <span className="text-xs font-medium text-[#4A2E33] truncate">
              <span className="text-[#8A6D72]">Fokus: </span>
              <strong className="font-semibold text-[#23171A]">
                {focusSubject.shortName}
              </strong>
              <span className="font-mono-num text-[#7A6469]">
                {focusSession ? ` · ${focusSession.startTime}` : ''} · {focusReadiness.percent}%
              </span>
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#8A6D72] shrink-0 transition-transform duration-200 ${
                expanded ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Mini Pomodoro Quick Control */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-mono-num text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F5EDE0] text-[#4A0E1A]">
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
                  ? 'bg-[#7A1C2A] text-white'
                  : 'bg-[#F5EDE0] text-[#4A0E1A] hover:bg-[#F9EAEC] hover:text-[#7A1C2A]'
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
              className="border-t border-[#E8DCCB]/80 px-3.5 py-3"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* 1. Kisi-Kisi Total */}
                <div className="rounded-xl bg-[#FBF6EE] border border-[#E8DCCB]/70 p-3 flex flex-col justify-between gap-2.5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-[#7A6469]">
                      <span className="font-semibold text-[#23171A]">
                        Kisi-Kisi Total ({selectedClass})
                      </span>
                      <span className="font-mono-num font-bold text-[#7A1C2A]">
                        {overall.percent}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#E8DCCB] overflow-hidden">
                      <div
                        className="h-full bg-[#7A1C2A] transition-all duration-300"
                        style={{ width: `${overall.percent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono-num text-[#7A6469] pt-1">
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
                <div className="rounded-xl bg-[#FBF6EE] border border-[#E8DCCB]/70 p-3 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#23171A] shrink-0">
                      <BookOpen className="w-3.5 h-3.5 text-[#7A1C2A]" />
                      <span>Kisi Mapel</span>
                    </span>
                    <select
                      value={focusSubject.slug}
                      onChange={(e) => setFocusSubjectSlug(e.target.value as SubjectSlug)}
                      aria-label="Pilih Mapel Fokus"
                      className="min-w-0 flex-1 max-w-[155px] h-7 rounded-lg border border-[#E8DCCB] bg-[#FFFDF9] px-2 text-[11px] font-medium text-[#23171A] cursor-pointer"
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
                      <span className="text-[#7A6469]">
                        {focusReadiness.totalKisi > 0
                          ? `${focusReadiness.checkedCount}/${focusReadiness.totalKisi} kisi`
                          : 'Belum ada kisi-kisi'}
                      </span>
                      <span className="font-bold text-[#7A1C2A]">{focusReadiness.percent}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#E8DCCB] overflow-hidden">
                      <div
                        className="h-full bg-[#7A1C2A] transition-all duration-300"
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
                    className="w-full min-h-[32px] px-2.5 rounded-lg bg-[#4A0E1A] hover:bg-[#7A1C2A] text-[#FFFDF9] text-[11px] font-semibold inline-flex items-center justify-between transition-colors"
                  >
                    <span className="truncate">Buka {focusSubject.shortName}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>

                {/* 3. Focus Timer (Customizable) */}
                <div className="rounded-xl bg-[#FBF6EE] border border-[#E8DCCB]/70 p-3 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#23171A]">
                      {pomoMode === 'focus' ? (
                        <Timer className="w-3.5 h-3.5 text-[#7A1C2A]" />
                      ) : (
                        <Coffee className="w-3.5 h-3.5 text-[#C2852A]" />
                      )}
                      <span>{pomoMode === 'focus' ? 'Focus Timer' : 'Istirahat'}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        pomoMode === 'focus' ? applyFocusMinutes(focusMinutes) : switchToBreak()
                      }
                      aria-label="Reset timer fokus"
                      className="p-1 rounded-md text-[#8A6D72] hover:text-[#4A0E1A]"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1 flex-wrap">
                    {[15, 25, 45].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => applyFocusMinutes(m)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors ${
                          pomoMode === 'focus' && focusMinutes === m
                            ? 'bg-[#7A1C2A] text-white'
                            : 'bg-[#FFFDF9] border border-[#E8DCCB] text-[#5C4449] hover:border-[#C2852A]'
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
                          ? 'bg-[#C2852A] text-white'
                          : 'bg-[#FFFDF9] border border-[#E8DCCB] text-[#5C4449] hover:border-[#C2852A]'
                      }`}
                    >
                      5m
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => applyFocusMinutes(focusMinutes - 5)}
                        aria-label="Kurangi 5 menit"
                        className="h-7 w-7 rounded-lg border border-[#E8DCCB] bg-[#FFFDF9] text-[#4A2E33] hover:border-[#C2852A] inline-flex items-center justify-center"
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
                        className="w-11 h-7 rounded-lg border border-[#E8DCCB] bg-[#FFFDF9] text-center font-mono-num text-[11px] font-semibold text-[#23171A]"
                      />
                      <button
                        type="button"
                        onClick={() => applyFocusMinutes(focusMinutes + 5)}
                        aria-label="Tambah 5 menit"
                        className="h-7 w-7 rounded-lg border border-[#E8DCCB] bg-[#FFFDF9] text-[#4A2E33] hover:border-[#C2852A] inline-flex items-center justify-center"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setRunning((r) => !r)}
                      className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                        running
                          ? 'bg-[#C2852A] text-white'
                          : 'bg-[#7A1C2A] hover:bg-[#5E1420] text-white'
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
