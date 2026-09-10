import React from 'react';
import { B2B_FREEDOM } from '@/lib/b2b/copy';

const B2bBenefits: React.FC = () => {
  return (
    <section id="freedom" className="b2b-section scroll-mt-20">
      <div className="b2b-wrap">
        <p className="b2b-eyebrow mb-5">{B2B_FREEDOM.eyebrow}</p>
        <h2 className="b2b-h2">{B2B_FREEDOM.title}</h2>

        <div className="mt-12 sm:mt-14 grid sm:grid-cols-2 gap-4">
          {B2B_FREEDOM.items.map((item) => (
            <div key={item.title} className="b2b-card p-6 sm:p-7">
              <h3 className="text-[15px] font-semibold text-white/90 mb-2.5 tracking-tight">
                {item.title}
              </h3>
              <p className="text-sm text-white/45 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default B2bBenefits;
