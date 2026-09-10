import React from 'react';
import { B2B_JOURNEY } from '@/lib/b2b/copy';

const B2bThirtyDays: React.FC = () => {
  return (
    <section id="journey" className="b2b-section scroll-mt-20">
      <div className="b2b-wrap">
        <p className="b2b-eyebrow mb-5">{B2B_JOURNEY.eyebrow}</p>
        <h2 className="b2b-h2 max-w-3xl">{B2B_JOURNEY.title}</h2>
        <p className="b2b-body mt-5">{B2B_JOURNEY.body}</p>

        {/* Desktop timeline */}
        <div className="mt-14 hidden lg:block">
          <div className="relative grid grid-cols-4 gap-6">
            <div
              className="absolute top-[15px] left-[8%] right-[8%] h-px bg-gradient-to-r from-white/10 via-[rgba(0,245,160,0.35)] to-[rgba(0,245,160,0.6)]"
              aria-hidden
            />
            {B2B_JOURNEY.weeks.map((w, i) => (
              <div key={w.label} className="relative pt-0">
                <div
                  className={`relative z-10 mb-6 h-[10px] w-[10px] rounded-full ${
                    i === 3
                      ? 'bg-[var(--b2b-mint)] shadow-[0_0_16px_rgba(0,245,160,0.45)]'
                      : 'bg-[#0a0a0a] border border-[rgba(0,245,160,0.45)]'
                  }`}
                />
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/30 mb-2">
                  {w.label}
                </p>
                <h3 className="text-[15px] font-semibold text-white/90 mb-2 tracking-tight">
                  {w.title}
                </h3>
                <p className="text-sm text-white/42 leading-relaxed">{w.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile / tablet vertical */}
        <div className="mt-12 lg:hidden space-y-0 border-l border-white/[0.08] ml-1.5">
          {B2B_JOURNEY.weeks.map((w, i) => (
            <div key={w.label} className="relative pl-7 pb-10 last:pb-0">
              <span
                className={`absolute -left-[5px] top-1 h-[10px] w-[10px] rounded-full ${
                  i === 3
                    ? 'bg-[var(--b2b-mint)]'
                    : 'bg-[#0a0a0a] border border-[rgba(0,245,160,0.45)]'
                }`}
              />
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/30 mb-2">
                {w.label}
              </p>
              <h3 className="text-[15px] font-semibold text-white/90 mb-2">{w.title}</h3>
              <p className="text-sm text-white/42 leading-relaxed">{w.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default B2bThirtyDays;
