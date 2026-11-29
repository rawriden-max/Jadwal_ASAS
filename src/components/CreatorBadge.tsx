import React from 'react';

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
