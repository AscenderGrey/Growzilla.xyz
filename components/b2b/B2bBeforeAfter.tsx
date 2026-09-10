import React from 'react';
import { B2B_BEFORE_AFTER } from '@/lib/b2b/copy';

const B2bBeforeAfter: React.FC = () => {
  const { before, after } = B2B_BEFORE_AFTER;

  return (
    <section id="proof" className="b2b-section scroll-mt-20">
      <div className="b2b-wrap">
        <p className="b2b-eyebrow mb-5">{B2B_BEFORE_AFTER.eyebrow}</p>
        <h2 className="b2b-h2 max-w-3xl">{B2B_BEFORE_AFTER.title}</h2>

        <div className="mt-12 sm:mt-14 grid md:grid-cols-2 gap-4">
          <div className="b2b-card b2b-card-static p-7 sm:p-8 opacity-90">
            <p className="text-[11px] uppercase tracking-[0.14em] text-white/30 mb-6">
              {before.label}
            </p>
            <p className="font-display text-[48px] sm:text-[56px] font-semibold tracking-[-0.04em] text-white/40 leading-none">
              {before.metric}
            </p>
            <p className="mt-2 text-sm text-white/35">{before.metricLabel}</p>
            <ul className="mt-8 space-y-3 border-t border-white/[0.06] pt-6">
              {before.points.map((p) => (
                <li key={p} className="flex items-start gap-2.5 text-sm text-white/40">
                  <span className="text-white/20 mt-0.5">×</span>
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <div className="b2b-card b2b-card-static p-7 sm:p-8 border-[rgba(0,245,160,0.22)] bg-[rgba(0,245,160,0.02)]">
            <p className="text-[11px] uppercase tracking-[0.14em] b2b-mint mb-6">
              {after.label}
            </p>
            <p className="font-display text-[48px] sm:text-[56px] font-semibold tracking-[-0.04em] text-white/95 leading-none">
              {after.metric}
            </p>
            <p className="mt-2 text-sm text-white/50">{after.metricLabel}</p>
            <ul className="mt-8 space-y-3 border-t border-[rgba(0,245,160,0.12)] pt-6">
              {after.points.map((p) => (
                <li key={p} className="flex items-start gap-2.5 text-sm text-white/70">
                  <span className="b2b-check !w-4 !h-4 !text-[9px] mt-0.5" aria-hidden>
                    ✓
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-6 text-xs text-white/28 max-w-xl leading-relaxed">
          {B2B_BEFORE_AFTER.caption}
        </p>
      </div>
    </section>
  );
};

export default B2bBeforeAfter;
