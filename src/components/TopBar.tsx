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
      <div className="mx-auto max-w-7xl rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9]/92 backdrop-blur-md shadow-[0_4px_18px_rgba(74,14,26,0.06)] px-3.5 sm:px-5 h-14 flex items-center justify-between gap-2">
        {/* Brand */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#4A0E1A] to-[#7A1C2A] border border-[#C2852A]/40 flex items-center justify-center shrink-0 shadow-sm">
            <span className="font-fantasy text-xs font-bold text-[#F5D08A]">XI</span>
          </div>
          <div className="min-w-0">
            <div className="font-fantasy text-sm sm:text-base font-bold text-[#2B1217] truncate">
              ASAS Hub
            </div>
            <div className="hidden sm:block font-mono-num text-[10px] text-[#8A6D72]">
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
            className="h-10 sm:h-9 rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] px-3 text-xs sm:text-sm font-mono-num font-semibold text-[#7A1C2A] cursor-pointer hover:border-[#C2852A] transition-colors"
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
            className="hidden md:inline-flex items-center gap-2 h-9 px-3 rounded-xl border border-[#E8DCCB] bg-[#FBF6EE] text-xs text-[#4A2E33] hover:border-[#C2852A] transition-colors"
            title="Cari cepat (Ctrl+K)"
          >
            <Command className="w-3.5 h-3.5 text-[#7A1C2A]" />
            <span>Cari cepat</span>
            <kbd className="font-mono-num text-[10px] px-1.5 py-0.5 rounded bg-[#FFFDF9] border border-[#E8DCCB] text-[#7A6469]">
              Ctrl+K
            </kbd>
          </button>
        </div>
      </div>
    </header>
  );
};
