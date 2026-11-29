import React from 'react';
import { BadgeTone } from '../types';

const CREATOR_SECRET_REGEX = /^Aydin\s+Ilyas\s+Danadyaksa\s*\(Creator\)$/i;

export function parseAuthorBadge(rawName: string): {
  displayName: string;
  isCreator: boolean;
} {
  const trimmed = (rawName || '').trim();
  if (CREATOR_SECRET_REGEX.test(trimmed)) {
    return {
      displayName: 'Aydin Ilyas Danadyaksa',
      isCreator: true
    };
  }
  return {
    displayName: trimmed,
    isCreator: false
  };
}

export const CreatorBadge: React.FC = () => {
  return (
    <span
      title="Pembuat ASAS Hub"
      className="relative inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#4A0E1A] bg-gradient-to-b from-white via-[#FFFDFB] to-[#EFE6DC] border border-[#DFD1C0] shadow-[0_1px_4px_rgba(74,14,26,0.14),inset_0_1px_1px_rgba(255,255,255,0.95)] overflow-hidden shrink-0 select-none"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/90 to-white/10 rounded-t-full"
      />
      <span
        aria-hidden="true"
        className="relative z-10 w-1.5 h-1.5 rounded-full bg-gradient-to-br from-[#F0C26E] to-[#C2852A] shadow-[0_0_2px_rgba(194,133,42,0.7)]"
      />
      <span className="relative z-10">Creator</span>
    </span>
  );
};

const ROLE_TONE_STYLES: Record<BadgeTone, { box: string; dot: string }> = {
  emerald: {
    box: 'text-[#144D2E] bg-gradient-to-b from-[#EBF8F0] via-[#DCF2E5] to-[#C6E8D4] border-[#9AD0B0]',
    dot: 'bg-[#1F7A49]'
  },
  gold: {
    box: 'text-[#6E4609] bg-gradient-to-b from-[#FEF8EA] via-[#FBF0D5] to-[#F3DFB1] border-[#DFBE75]',
    dot: 'bg-[#C2852A]'
  },
  maroon: {
    box: 'text-[#6A1523] bg-gradient-to-b from-[#FCEEEF] via-[#F8DDE0] to-[#EFC5CA] border-[#DAA0A9]',
    dot: 'bg-[#8F1D2C]'
  },
  cream: {
    box: 'text-[#4A3425] bg-gradient-to-b from-[#FAF3E8] via-[#F4E9D8] to-[#E9DAC3] border-[#D3BEA0]',
    dot: 'bg-[#8A6D55]'
  }
};

export const RoleBadge: React.FC<{ label: string; tone?: BadgeTone }> = ({
  label,
  tone = 'cream'
}) => {
  const palette = ROLE_TONE_STYLES[tone] || ROLE_TONE_STYLES.cream;
  return (
    <span
      data-role-badge={label}
      title={`Lencana ${label}`}
      className={`relative inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide border shadow-[0_1px_3px_rgba(74,14,26,0.1),inset_0_1px_1px_rgba(255,255,255,0.8)] overflow-hidden shrink-0 select-none ${palette.box}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/70 to-white/5 rounded-t-full"
      />
      <span
        aria-hidden="true"
        className={`relative z-10 w-1.5 h-1.5 rounded-full ${palette.dot}`}
      />
      <span className="relative z-10">{label}</span>
    </span>
  );
};
