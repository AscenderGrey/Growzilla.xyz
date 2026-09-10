import React from 'react';
import { B2B_AUTHORITY } from '@/lib/b2b/copy';

const B2bAuthority: React.FC = () => {
  return (
    <section className="border-y border-white/[0.06] bg-[#0c0c0c]">
      <div className="b2b-wrap py-10 sm:py-12">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 lg:gap-12">
          <div className="max-w-md">
            <p className="b2b-eyebrow mb-3">{B2B_AUTHORITY.eyebrow}</p>
            <p className="text-[15px] sm:text-base text-white/50 leading-relaxed">
              {B2B_AUTHORITY.line}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-[11px] uppercase tracking-[0.14em] text-white/28">
                {B2B_AUTHORITY.clientsLabel}
              </span>
              {B2B_AUTHORITY.clients.map((c) => (
                <span key={c} className="text-sm font-medium text-white/70">
                  {c}
                </span>
              ))}
              <span className="text-[11px] text-white/22 hidden sm:inline">·</span>
              <span className="text-[11px] text-white/28 tracking-wide">
                {B2B_AUTHORITY.legal}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8 lg:gap-10">
            {B2B_AUTHORITY.stats.map((s) => (
              <div key={s.label}>
                <p className="font-display text-[22px] sm:text-[26px] font-semibold tracking-[-0.03em] text-white/95">
                  {s.value}
                </p>
                <p className="mt-1.5 text-[11px] sm:text-xs text-white/35 leading-snug max-w-[9rem]">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default B2bAuthority;
