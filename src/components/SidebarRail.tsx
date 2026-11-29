import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Calendar, Database, Lightbulb, MessageCircle } from 'lucide-react';

export type NavTab = 'schedule' | 'subjects' | 'discussion' | 'tips';

interface SidebarRailProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenImportModal: () => void;
}

export const SidebarRail: React.FC<SidebarRailProps> = ({
  activeTab,
  onSelectTab,
  onOpenImportModal
}) => {
  const navItems: { id: NavTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'schedule', label: 'Jadwal', icon: Calendar },
    { id: 'subjects', label: 'Mata Pelajaran', icon: BookOpen },
    { id: 'discussion', label: 'Ruang Diskusi', icon: MessageCircle },
    { id: 'tips', label: 'Tips', icon: Lightbulb }
  ];

  return (
    <aside
      aria-label="Navigasi Utama Desktop"
      className="hidden md:flex sticky top-[76px] self-start h-[calc(100vh-6rem)] flex-col justify-between w-52 lg:w-56 shrink-0 pt-5 pb-7 pl-3 pr-3 lg:pl-4 lg:pr-4 border-r border-[#E8DCCB]/80"
    >
      <nav className="flex flex-col gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative w-full py-2.5 px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors ${
                active
                  ? 'text-[#7A1C2A] font-semibold'
                  : 'text-[#6A5257] hover:text-[#23171A]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-[#F9EAEC] border border-[#E4B8BF]"
                />
              )}
              <Icon className="relative z-10 w-4 h-4 shrink-0" />
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="pt-4 border-t border-[#E8DCCB]/80 space-y-3">
        <button
          type="button"
          onClick={onOpenImportModal}
          className="w-full py-2.5 px-3.5 rounded-xl flex items-center gap-3 text-xs font-semibold text-[#5C4449] hover:bg-[#FFFDF9] hover:text-[#7A1C2A] border border-transparent hover:border-[#E8DCCB] transition-colors"
          title="Upload File Kisi-Kisi/Materi/Soal, Share Link & Progres"
        >
          <Database className="w-4 h-4 shrink-0 text-[#C2852A]" />
          <span>Impor & Sync</span>
        </button>

        <div className="px-3.5">
          <span className="font-script text-base text-[#8A6D72] select-none block leading-tight">
            By Aydin Ilyas Danadyaksa
          </span>
        </div>
      </div>
    </aside>
  );
};
