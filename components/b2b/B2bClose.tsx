import React from 'react';
import { B2B_CLOSE } from '@/lib/b2b/copy';
import { B2B_CTA } from '@/lib/b2b/pricing';

const B2bClose: React.FC = () => {
  return (
    <section id="book" className="b2b-section scroll-mt-20">
      <div className="b2b-wrap">
        <div className="max-w-3xl mx-auto text-center">
          <p className="b2b-eyebrow mb-6">{B2B_CLOSE.eyebrow}</p>
          <h2 className="font-display font-semibold text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.1] tracking-[-0.03em] text-white/95">
            {B2B_CLOSE.title}
          </h2>
          <p className="mt-3 font-display font-semibold text-[clamp(1.35rem,3.2vw,2.15rem)] leading-[1.15] tracking-[-0.025em] text-white/55">
            {B2B_CLOSE.titleLine2}
          </p>

          <div className="mt-10 flex flex-col items-center gap-4">
            <a href={B2B_CTA.href} className="b2b-btn-primary b2b-btn-primary-lg w-full sm:w-auto min-w-[240px]">
              {B2B_CTA.primaryArrow}
            </a>
            <p className="text-sm text-white/38">{B2B_CLOSE.body}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default B2bClose;
