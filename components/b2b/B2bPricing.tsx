import React from 'react';
import { B2B_PRICING_COPY } from '@/lib/b2b/copy';
import { B2B_CTA, B2B_PRICING } from '@/lib/b2b/pricing';

const B2bPricing: React.FC = () => {
  return (
    <section id="pricing" className="b2b-section scroll-mt-20">
      <div className="b2b-wrap">
        <div className="text-center max-w-2xl mx-auto">
          <p className="b2b-eyebrow mb-5">{B2B_PRICING_COPY.eyebrow}</p>
          <h2 className="b2b-h2 mx-auto text-center">{B2B_PRICING_COPY.title}</h2>
        </div>

        <div className="mt-12 sm:mt-14 max-w-lg mx-auto">
          <div className="b2b-card b2b-card-glow p-8 sm:p-10 pb-9 sm:pb-11">
            <p className="text-[13px] text-white/45 mb-4">{B2B_PRICING_COPY.productName}</p>
            <div className="flex items-end gap-2">
              <span className="font-display text-[56px] sm:text-[64px] font-semibold tracking-[-0.04em] text-white/95 leading-none">
                ${B2B_PRICING.monthly}
              </span>
              <span className="text-base text-white/40 mb-2">/ month</span>
            </div>

            <ul className="mt-8 space-y-3.5 border-t border-white/[0.07] pt-7">
              {B2B_PRICING_COPY.included.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-white/70">
                  <span className="b2b-check mt-0.5" aria-hidden>
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            <p className="mt-6 text-xs text-white/32 leading-relaxed">
              {B2B_PRICING_COPY.footnote}
            </p>

            <div className="mt-7 rounded-lg border border-[rgba(0,245,160,0.25)] bg-[rgba(0,245,160,0.04)] p-5">
              <p className="text-[12px] font-medium uppercase tracking-[0.12em] b2b-mint mb-2">
                Guarantee
              </p>
              <p className="text-[14px] font-semibold text-white/92 mb-2 leading-snug">
                {B2B_PRICING_COPY.guaranteeTitle}
              </p>
              <p className="text-sm text-white/50 leading-relaxed">
                {B2B_PRICING_COPY.guaranteeBody}
              </p>
            </div>

            <a
              href={B2B_CTA.href}
              className="b2b-btn-primary b2b-btn-primary-lg w-full mt-8"
            >
              {B2B_CTA.primaryArrow}
            </a>
            <p className="mt-4 text-center text-[12px] text-white/30">
              15-minute fit call · honest yes or no
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default B2bPricing;
