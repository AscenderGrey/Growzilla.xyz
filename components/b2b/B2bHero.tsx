import React from 'react';
import { B2B_HERO } from '@/lib/b2b/copy';
import { B2B_CTA } from '@/lib/b2b/pricing';

const B2bHero: React.FC = () => {
  return (
    <section id="top" className="relative scroll-mt-20 pt-28 sm:pt-36 pb-20 sm:pb-28 overflow-hidden">
      <div className="b2b-hero-wash" aria-hidden />
      <div className="b2b-wrap relative">
        <p className="b2b-eyebrow mb-6">{B2B_HERO.eyebrow}</p>

        <h1 className="font-display font-semibold text-[clamp(2.15rem,5.5vw,4.25rem)] leading-[1.02] tracking-[-0.035em] text-white/95 max-w-4xl">
          {B2B_HERO.h1Before}{' '}
          <span className="b2b-mint">{B2B_HERO.h1Accent}</span>
          <span className="text-white/95">.</span>
        </h1>

        <p className="mt-7 sm:mt-8 text-[17px] sm:text-[18px] leading-[1.65] text-white/52 max-w-2xl">
          {B2B_HERO.sub}
        </p>

        <div className="mt-10 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          <a href={B2B_CTA.href} className="b2b-btn-primary b2b-btn-primary-lg w-full sm:w-auto">
            {B2B_CTA.primaryArrow}
          </a>
          <a href={B2B_CTA.secondaryHref} className="b2b-btn-ghost w-full sm:w-auto">
            {B2B_CTA.secondary}
          </a>
        </div>

        <p className="mt-8 text-[12px] sm:text-[13px] text-white/38 tracking-wide">
          {B2B_HERO.trust.join('  ·  ')}
        </p>
      </div>
    </section>
  );
};

export default B2bHero;
