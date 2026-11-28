import React, { useEffect } from 'react';
import { Link2, Play, X } from 'lucide-react';
import { SUBJECTS_BY_SLUG } from '../data/subjects';
import { SharedQuizPayload } from '../types';

interface SharedQuizModalProps {
  payload: SharedQuizPayload | null;
  onClose: () => void;
  onAcceptAndStart: (payload: SharedQuizPayload) => void;
}

export const SharedQuizModal: React.FC<SharedQuizModalProps> = ({
  payload,
  onClose,
  onAcceptAndStart
}) => {
  useEffect(() => {
    if (!payload) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [payload, onClose]);

  if (!payload) return null;

  const subject = SUBJECTS_BY_SLUG[payload.subjectSlug];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pratinjau Paket Soal Dibagikan"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 dark:bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#111318] p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-xs font-mono-num font-semibold">
            <Link2 className="w-4 h-4" />
            <span>SHARED QUIZ LINK</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau"
            className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-zinc-50">
            {payload.title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Mapel: <strong className="text-slate-800 dark:text-zinc-200">{subject?.name || payload.subjectSlug}</strong>
          </p>
          {(payload.author || payload.classId || payload.roleNote) && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {payload.author && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                  Dari: {payload.author}
                </span>
              )}
              {payload.classId && (
                <span className="font-mono-num text-[11px] font-semibold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">
                  {payload.classId === 'ALL' ? 'Semua Kelas' : `Kelas ${payload.classId}`}
                </span>
              )}
              {payload.roleNote && (
                <span className="text-[11px] px-2 py-0.5 rounded-md bg-amber-50 text-amber-800">
                  {payload.roleNote}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 font-mono-num text-center">
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#181B22] p-2.5">
            <div className="text-base font-bold text-indigo-600 dark:text-indigo-400">
              {payload.quizzes?.length || 0}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-zinc-400">Soal</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#181B22] p-2.5">
            <div className="text-base font-bold text-slate-900 dark:text-zinc-100">
              {payload.chapters?.length || 0}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-zinc-400">Bab</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#181B22] p-2.5">
            <div className="text-base font-bold text-slate-900 dark:text-zinc-100">
              {payload.kisiKisi?.length || 0}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-zinc-400">Kisi</div>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-600 dark:text-zinc-300"
          >
            Nanti Saja
          </button>
          <button
            type="button"
            onClick={() => onAcceptAndStart(payload)}
            className="flex-1 min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-indigo-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4" />
            <span>Tambahkan ke Perangkat Ini & Kerjakan</span>
          </button>
        </div>
      </div>
    </div>
  );
};
