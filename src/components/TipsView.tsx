import React from 'react';
import { CheckSquare, Clock, Compass, Square } from 'lucide-react';
import { GENERAL_ASAS_TIPS } from '../data/tips';

interface TipsViewProps {
  checkedH1Ids: string[];
  onToggleH1Item: (id: string) => void;
}

export const TipsView: React.FC<TipsViewProps> = ({
  checkedH1Ids,
  onToggleH1Item
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-zinc-50">
          Tips & Strategi ASAS
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-1">
          Panduan taktis siap pakai sebelum dan selama sesi ujian 90 menit.
        </p>
      </div>

      {/* 90-minute timeline */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111318] shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono-num font-semibold text-indigo-600 dark:text-indigo-400">
            <Clock className="w-4 h-4" />
            <span>ALOKASI 90 MENIT / SESI</span>
          </div>
          <span className="font-mono-num text-[11px] text-slate-500 dark:text-zinc-400">
            Target 0 soal kosong
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5 h-2.5 rounded-full overflow-hidden bg-slate-100 dark:bg-white/10">
          <div className="bg-emerald-500" title="0-25m: Soal Cepat" />
          <div className="col-span-2 bg-indigo-500" title="25-70m: Hitungan & Analisis" />
          <div className="bg-amber-400" title="70-90m: Ragu-ragu & Audit" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono-num">
          <div className="p-3 rounded-xl bg-[#F7F8FA] dark:bg-[#181B22]">
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">00-25m</span>
            <p className="font-sans text-slate-600 dark:text-zinc-300 mt-0.5">
              Konsep langsung & hafalan cepat
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#F7F8FA] dark:bg-[#181B22]">
            <span className="text-indigo-600 dark:text-indigo-400 font-bold">25-70m</span>
            <p className="font-sans text-slate-600 dark:text-zinc-300 mt-0.5">
              Hitungan rumus & wacana analitis
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#F7F8FA] dark:bg-[#181B22]">
            <span className="text-amber-600 dark:text-amber-400 font-bold">70-90m</span>
            <p className="font-sans text-slate-600 dark:text-zinc-300 mt-0.5">
              Bongkar soal ragu-ragu & cek peta
            </p>
          </div>
        </div>
      </section>

      {/* Strategy Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {GENERAL_ASAS_TIPS.map((section) => {
          const isChecklist = section.id === 'protokol-h1';
          return (
            <section
              key={section.id}
              className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#111318] shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-5 flex flex-col gap-4"
            >
              <div className="space-y-1 border-b border-slate-100 dark:border-white/10 pb-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-num text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                    {section.code}
                  </span>
                  <span className="font-mono-num text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-zinc-300">
                    {section.badge}
                  </span>
                </div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-zinc-100">
                  {section.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  {section.subtitle}
                </p>
              </div>

              <div className="space-y-2.5">
                {section.items.map((item) => {
                  const checked = checkedH1Ids.includes(item.id);
                  if (isChecklist) {
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onToggleH1Item(item.id)}
                        aria-pressed={checked}
                        className={`w-full text-left p-3 rounded-xl border transition-colors flex items-start gap-2.5 min-h-[44px] ${
                          checked
                            ? 'border-indigo-300 bg-indigo-50/70 dark:border-indigo-500/40 dark:bg-indigo-500/15'
                            : 'border-slate-200/80 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#181B22]/60 hover:border-indigo-300'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-0.5">
                          <div
                            className={`text-xs font-semibold ${
                              checked
                                ? 'line-through text-slate-500 dark:text-zinc-400'
                                : 'text-slate-800 dark:text-zinc-100'
                            }`}
                          >
                            {item.label}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed">
                            {item.detail}
                          </p>
                        </div>
                      </button>
                    );
                  }

                  return (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-[#F7F8FA] dark:bg-[#181B22]/60 space-y-1"
                    >
                      <div className="flex items-start gap-2 text-xs font-semibold text-slate-800 dark:text-zinc-100">
                        <Compass className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                        <span>{item.label}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed pl-5">
                        {item.detail}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
