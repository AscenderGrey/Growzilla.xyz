import React from 'react';
import { B2B_OUTCOME } from '@/lib/b2b/copy';

const B2bLand: React.FC = () => {
  return (
    <section id="outcome" className="b2b-section scroll-mt-20">
      <div className="b2b-wrap">
        <p className="b2b-eyebrow mb-5">{B2B_OUTCOME.eyebrow}</p>
        <h2 className="b2b-h2 max-w-3xl">{B2B_OUTCOME.title}</h2>

        <ul className="mt-12 sm:mt-14 max-w-2xl space-y-5">
          {B2B_OUTCOME.items.map((item) => (
            <li key={item} className="flex items-start gap-3.5">
              <span className="b2b-check mt-0.5" aria-hidden>
                ✓
              </span>
              <span className="text-[15px] sm:text-base text-white/72 leading-relaxed">
                {item}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default B2bLand;
