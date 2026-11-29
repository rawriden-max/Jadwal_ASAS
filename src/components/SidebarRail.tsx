import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Calendar, Database, Lightbulb } from 'lucide-react';

export type NavTab = 'schedule' | 'subjects' | 'tips';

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
    { id: 'tips', label: 'Tips', icon: Lightbulb }
  ];

  return (
    <aside
      aria-label="Navigasi Utama Desktop"
      className="hidden md:flex flex-col justify-between w-52 lg:w-56 shrink-0 py-5 pl-3 pr-3 lg:pl-4 lg:pr-4 border-r border-slate-200/60"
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
                  ? 'text-indigo-700 dark:text-indigo-300 font-semibold'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/70 dark:border-indigo-500/25"
                />
              )}
              <Icon className="relative z-10 w-4 h-4 shrink-0" />
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="pt-4 border-t border-slate-200/70 dark:border-white/10">
        <button
          type="button"
          onClick={onOpenImportModal}
          className="w-full py-2.5 px-3.5 rounded-xl flex items-center gap-3 text-xs font-medium text-slate-500 dark:text-zinc-400 hover:bg-white dark:hover:bg-[#111318] hover:text-slate-900 dark:hover:text-zinc-100 border border-transparent hover:border-slate-200/80 dark:hover:border-white/10 transition-colors"
          title="Impor Soal JSON, Share Link & Progres"
        >
          <Database className="w-4 h-4 shrink-0 text-slate-400" />
          <span>Impor & Sync</span>
        </button>
      </div>
    </aside>
  );
};
