import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Calendar, Lightbulb, Search } from 'lucide-react';
import { NavTab } from './SidebarRail';

interface MobileBottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenSearch: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
  onOpenSearch
}) => {
  const items: { id: NavTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'schedule', label: 'Jadwal', icon: Calendar },
    { id: 'subjects', label: 'Mapel', icon: BookOpen },
    { id: 'tips', label: 'Tips', icon: Lightbulb }
  ];

  return (
    <nav
      aria-label="Navigasi Mobile"
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
      className="md:hidden fixed bottom-0 inset-x-0 z-40 px-3 pt-1.5 pointer-events-none"
    >
      <div className="pointer-events-auto mx-auto max-w-md rounded-2xl border border-slate-200/90 dark:border-white/15 bg-white/92 dark:bg-[#111318]/92 backdrop-blur-md shadow-[0_8px_30px_rgba(15,23,42,0.12)] px-2 py-1.5 grid grid-cols-4 gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative min-h-[44px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active
                  ? 'text-indigo-600 dark:text-indigo-300 font-semibold'
                  : 'text-slate-500 dark:text-zinc-400'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobile-nav-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-indigo-50 dark:bg-indigo-500/15"
                />
              )}
              <Icon className="relative z-10 w-4 h-4" />
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenSearch}
          className="min-h-[44px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 transition-colors"
        >
          <Search className="w-4 h-4" />
          <span>Cari</span>
        </button>
      </div>
    </nav>
  );
};
