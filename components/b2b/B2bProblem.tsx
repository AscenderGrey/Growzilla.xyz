import React from 'react';
import { B2B_REALITY } from '@/lib/b2b/copy';

const B2bProblem: React.FC = () => {
  return (
    <section id="reality" className="b2b-section scroll-mt-20">
      <div className="b2b-wrap">
        <p className="b2b-eyebrow mb-5">{B2B_REALITY.eyebrow}</p>
        <h2 className="b2b-h2">{B2B_REALITY.title}</h2>
        <p className="b2b-body mt-5">{B2B_REALITY.body}</p>

        <div className="mt-12 sm:mt-14 grid sm:grid-cols-3 gap-4">
          {B2B_REALITY.cards.map((card, i) => (
            <div key={card.title} className="b2b-card p-6 sm:p-7">
              <p className="font-mono text-[11px] text-white/25 mb-4">
                {String(i + 1).padStart(2, '0')}
              </p>
              <h3 className="text-[15px] font-semibold text-white/90 mb-2.5 tracking-tight">
                {card.title}
              </h3>
              <p className="text-sm text-white/45 leading-relaxed">{card.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default B2bProblem;
