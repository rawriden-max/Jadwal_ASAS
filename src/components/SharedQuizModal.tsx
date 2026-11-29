import React from 'react';
import { Link2, Play, X } from 'lucide-react';
import { SUBJECTS_BY_SLUG } from '../data/subjects';
import { SharedQuizPayload } from '../types';
import { CreatorBadge, parseAuthorBadge } from './CreatorBadge';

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
  React.useEffect(() => {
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#23171A]/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 text-[#7A1C2A] text-xs font-mono-num font-semibold">
            <Link2 className="w-4 h-4 text-[#C2852A]" />
            <span>SHARED QUIZ LINK</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau"
            className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#8A6D72] hover:text-[#23171A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1">
          <h3 className="font-display text-lg font-bold text-[#23171A]">
            {payload.title}
          </h3>
          <p className="text-xs text-[#7A6469]">
            Mapel: <strong className="text-[#23171A]">{subject?.name || payload.subjectSlug}</strong>
          </p>
          {(payload.author || payload.classId || payload.roleNote) && (() => {
            const authorParsed = payload.author ? parseAuthorBadge(payload.author) : null;
            return (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {authorParsed && (
                  <span className="inline-flex flex-wrap items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#F5EDE0] text-[#4A2E33]">
                    <span>Dari: {authorParsed.displayName}</span>
                    {authorParsed.isCreator && <CreatorBadge />}
                  </span>
                )}
              {payload.classId && (
                <span className="font-mono-num text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#F9EAEC] text-[#7A1C2A]">
                  {payload.classId === 'ALL' ? 'Semua Kelas' : `Kelas ${payload.classId}`}
                </span>
              )}
              {payload.roleNote && (
                <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#FDF3E3] text-[#9A5B13]">
                  {payload.roleNote}
                </span>
              )}
              </div>
            );
          })()}
        </div>

        <div className="grid grid-cols-3 gap-2 font-mono-num text-center">
          <div className="rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] p-2.5">
            <div className="text-base font-bold text-[#7A1C2A]">
              {payload.quizzes?.length || 0}
            </div>
            <div className="text-[10px] text-[#7A6469]">Soal</div>
          </div>
          <div className="rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] p-2.5">
            <div className="text-base font-bold text-[#23171A]">
              {payload.chapters?.length || 0}
            </div>
            <div className="text-[10px] text-[#7A6469]">Bab</div>
          </div>
          <div className="rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] p-2.5">
            <div className="text-base font-bold text-[#23171A]">
              {payload.kisiKisi?.length || 0}
            </div>
            <div className="text-[10px] text-[#7A6469]">Kisi</div>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 rounded-xl border border-[#E8DCCB] text-xs font-semibold text-[#5C4449] hover:text-[#23171A]"
          >
            Nanti Saja
          </button>
          <button
            type="button"
            onClick={() => onAcceptAndStart(payload)}
            className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#4A0E1A] hover:bg-[#7A1C2A] text-[#FFFDF9] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Play className="w-4 h-4" />
            <span>Tambahkan ke Perangkat Ini & Kerjakan</span>
          </button>
        </div>
      </div>
    </div>
  );
};
