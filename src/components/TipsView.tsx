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
        <div className="font-fantasy text-[11px] font-semibold text-[#C2852A] uppercase tracking-wider mb-1">
          Panduan Strategis
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#23171A]">
          Tips & Strategi ASAS
        </h1>
        <p className="font-novel text-xs sm:text-sm text-[#7A6469] mt-1">
          Panduan taktis siap pakai sebelum dan selama sesi ujian 90 menit.
        </p>
      </div>

      {/* 90-minute timeline */}
      <section className="rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] shadow-[0_2px_12px_rgba(74,14,26,0.04)] p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono-num font-semibold text-[#7A1C2A]">
            <Clock className="w-4 h-4 text-[#C2852A]" />
            <span>ALOKASI 90 MENIT / SESI</span>
          </div>
          <span className="font-mono-num text-[11px] text-[#7A6469]">
            Target 0 soal kosong
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5 h-2.5 rounded-full overflow-hidden bg-[#F5EDE0]">
          <div className="bg-[#256B45]" title="0-25m: Soal Cepat" />
          <div className="col-span-2 bg-[#7A1C2A]" title="25-70m: Hitungan & Analisis" />
          <div className="bg-[#C2852A]" title="70-90m: Ragu-ragu & Audit" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono-num">
          <div className="p-3 rounded-xl bg-[#FBF6EE] border border-[#E8DCCB]/70">
            <span className="text-[#1F5E3B] font-bold">00-25m</span>
            <p className="font-sans text-[#4A2E33] mt-0.5">
              Konsep langsung & hafalan cepat
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#FBF6EE] border border-[#E8DCCB]/70">
            <span className="text-[#7A1C2A] font-bold">25-70m</span>
            <p className="font-sans text-[#4A2E33] mt-0.5">
              Hitungan rumus & wacana analitis
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#FBF6EE] border border-[#E8DCCB]/70">
            <span className="text-[#9A5B13] font-bold">70-90m</span>
            <p className="font-sans text-[#4A2E33] mt-0.5">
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
              className="rounded-2xl border border-[#E8DCCB] bg-[#FFFDF9] shadow-[0_2px_12px_rgba(74,14,26,0.04)] p-5 flex flex-col gap-4"
            >
              <div className="space-y-1 border-b border-[#E8DCCB]/80 pb-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-num text-[11px] font-semibold text-[#7A1C2A]">
                    {section.code}
                  </span>
                  <span className="font-mono-num text-[10px] px-2 py-0.5 rounded-md bg-[#F5EDE0] text-[#5C4449]">
                    {section.badge}
                  </span>
                </div>
                <h2 className="font-display text-base font-bold text-[#23171A]">
                  {section.title}
                </h2>
                <p className="font-novel text-xs text-[#7A6469]">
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
                            ? 'border-[#C97B86] bg-[#F9EAEC]/70'
                            : 'border-[#E8DCCB] bg-[#FBF6EE] hover:border-[#C2852A]'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-[#7A1C2A] shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-[#9A8287] shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-0.5">
                          <div
                            className={`text-xs font-semibold ${
                              checked ? 'line-through text-[#8A6D72]' : 'text-[#23171A]'
                            }`}
                          >
                            {item.label}
                          </div>
                          <p className="font-novel text-[11px] text-[#7A6469] leading-relaxed">
                            {item.detail}
                          </p>
                        </div>
                      </button>
                    );
                  }

                  return (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-[#FBF6EE] border border-[#E8DCCB]/70 space-y-1"
                    >
                      <div className="flex items-start gap-2 text-xs font-semibold text-[#23171A]">
                        <Compass className="w-3.5 h-3.5 text-[#7A1C2A] shrink-0 mt-0.5" />
                        <span>{item.label}</span>
                      </div>
                      <p className="font-novel text-[11px] text-[#7A6469] leading-relaxed pl-5">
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
