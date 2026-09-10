import React from 'react';
import { B2B_ENGINE } from '@/lib/b2b/copy';

const B2bHowItWorks: React.FC = () => {
  return (
    <section id="how" className="b2b-section scroll-mt-20">
      <div className="b2b-wrap">
        <p className="b2b-eyebrow mb-5">{B2B_ENGINE.eyebrow}</p>
        <h2 className="b2b-h2">{B2B_ENGINE.title}</h2>
        <p className="b2b-body mt-5">{B2B_ENGINE.body}</p>

        <div className="mt-12 sm:mt-14 grid sm:grid-cols-2 gap-4">
          {B2B_ENGINE.steps.map((step) => (
            <div
              key={step.n}
              className="b2b-card p-6 sm:p-8 border-l-[2px] border-l-[rgba(0,245,160,0.28)]"
            >
              <p className="font-mono text-[11px] b2b-mint mb-4 tracking-wider">{step.n}</p>
              <h3 className="text-base font-semibold text-white/92 mb-2 tracking-tight">
                {step.title}
              </h3>
              <p className="text-sm text-white/45 leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default B2bHowItWorks;
