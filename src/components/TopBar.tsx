import React from 'react';
import { Command } from 'lucide-react';
import { ALL_CLASSES, ClassId } from '../types';

interface TopBarProps {
  selectedClass: ClassId;
  onSelectClass: (cls: ClassId) => void;
  onOpenCommandPalette: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  selectedClass,
  onSelectClass,
  onOpenCommandPalette
}) => {
  return (
    <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3">
      <div className="mx-auto max-w-7xl rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/85 dark:bg-[#111318]/85 backdrop-blur-md shadow-[0_2px_10px_rgba(15,23,42,0.03)] px-3.5 sm:px-5 h-14 flex items-center justify-between gap-2">
        {/* Brand */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-slate-900 dark:bg-indigo-600 flex items-center justify-center shrink-0">
            <span className="font-mono-num text-xs font-bold text-white">XI</span>
          </div>
          <div className="min-w-0">
            <div className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-zinc-100 truncate">
              ASAS Hub
            </div>
            <div className="hidden sm:block font-mono-num text-[10px] text-slate-400 dark:text-zinc-400">
              MAN 19 JAKARTA
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <label htmlFor="class-switcher" className="sr-only">
            Pilih Kelas
          </label>
          <select
            id="class-switcher"
            value={selectedClass}
            onChange={(e) => onSelectClass(e.target.value as ClassId)}
            aria-label="Pilih Kelas"
            className="h-10 sm:h-9 rounded-xl border border-slate-200/80 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#181B22] px-3 text-xs sm:text-sm font-mono-num font-semibold text-indigo-600 dark:text-indigo-400 cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-colors"
          >
            {ALL_CLASSES.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="hidden md:inline-flex items-center gap-2 h-9 px-3 rounded-xl border border-slate-200/80 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#181B22] text-xs text-slate-600 dark:text-zinc-300 hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-colors"
            title="Cari cepat (Ctrl+K)"
          >
            <Command className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Cari cepat</span>
            <kbd className="font-mono-num text-[10px] px-1.5 py-0.5 rounded bg-white border border-slate-200/80 text-slate-500">
              Ctrl+K
            </kbd>
          </button>
        </div>
      </div>
    </header>
  );
};
