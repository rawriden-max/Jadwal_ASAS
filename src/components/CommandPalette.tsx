import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, FileText, HelpCircle, Search, X } from 'lucide-react';
import { getSubjectsForClass } from '../data/subjects';
import { getSubjectTheme } from '../lib/subjectTheme';
import { getResolvedSubject } from '../lib/subjectUtils';
import { ClassId, CommunityItem, SubjectSlug, UserProgress } from '../types';
import { SubjectIcon } from './SubjectIcon';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  selectedClass: ClassId;
  progress: UserProgress;
  communityItems?: CommunityItem[];
  onOpenSubject: (slug: SubjectSlug, initialTab?: 'kisi' | 'materi' | 'kuis') => void;
}

interface PaletteEntry {
  id: string;
  kind: 'subject' | 'chapter' | 'quiz';
  title: string;
  subtitle: string;
  slug: SubjectSlug;
  iconName: string;
  tab: 'kisi' | 'materi' | 'kuis';
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  selectedClass,
  progress,
  communityItems = [],
  onOpenSubject
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const entries = useMemo<PaletteEntry[]>(() => {
    const classSubjects = getSubjectsForClass(selectedClass).map((s) =>
      getResolvedSubject(s, progress, communityItems)
    );
    const list: PaletteEntry[] = [];
    classSubjects.forEach((subj) => {
      list.push({
        id: `subj-${subj.slug}`,
        kind: 'subject',
        title: subj.name,
        subtitle: `${subj.kisiKisi.length} kisi-kisi · ${subj.chapters.length} bab · ${subj.quizzes.length} soal`,
        slug: subj.slug,
        iconName: subj.iconName,
        tab: 'kisi'
      });
      subj.chapters.forEach((ch) => {
        list.push({
          id: `ch-${subj.slug}-${ch.id}`,
          kind: 'chapter',
          title: `${ch.code}: ${ch.title}`,
          subtitle: `Materi ${subj.name}`,
          slug: subj.slug,
          iconName: subj.iconName,
          tab: 'materi'
        });
      });
      subj.quizzes.forEach((qz, i) => {
        list.push({
          id: `qz-${subj.slug}-${qz.id}`,
          kind: 'quiz',
          title: qz.question.replace(/\$/g, ''),
          subtitle: `Latihan Soal #${i + 1} · ${subj.name}`,
          slug: subj.slug,
          iconName: subj.iconName,
          tab: 'kuis'
        });
      });
    });
    return list;
  }, [selectedClass, progress, communityItems]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 14);
    return entries
      .filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.subtitle.toLowerCase().includes(q)
      )
      .slice(0, 18);
  }, [entries, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-3 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian Cepat Command Palette"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#111318] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-white/10">
          <Search className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Cari mapel, bab, atau soal kelas ${selectedClass}...`}
            className="w-full bg-transparent text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian"
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 dark:text-zinc-400">
              Tidak ditemukan mapel, bab, atau soal yang cocok.
            </div>
          ) : (
            filtered.map((item) => {
              const pTheme = getSubjectTheme(item.slug);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onOpenSubject(item.slug, item.tab);
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-[#F7F8FA] dark:hover:bg-[#181B22] transition-colors min-h-[44px]"
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${pTheme.iconBox}`}
                  >
                    {item.kind === 'subject' ? (
                      <SubjectIcon name={item.iconName} className="w-4 h-4" />
                    ) : item.kind === 'chapter' ? (
                      <FileText className="w-4 h-4" />
                    ) : (
                      <HelpCircle className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-slate-900 dark:text-zinc-100 truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] font-mono-num text-slate-500 dark:text-zinc-400 truncate">
                      {item.subtitle}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono-num uppercase px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-zinc-400 shrink-0">
                    {item.kind === 'subject' ? 'Mapel' : item.kind === 'chapter' ? 'Bab' : 'Soal'}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            Kelas aktif: <strong className="font-mono-num">{selectedClass}</strong>
          </span>
          <span className="font-mono-num">ESC untuk tutup</span>
        </div>
      </div>
    </div>
  );
};
