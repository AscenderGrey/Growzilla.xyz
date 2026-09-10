import React from 'react';
import { B2B_BRAND, B2B_FOOTER } from '@/lib/b2b/copy';

const B2bFooter: React.FC = () => {
  return (
    <footer className="border-t border-white/[0.06] py-12 sm:py-14">
      <div className="b2b-wrap">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-8">
          <div>
            <a href="/" className="flex items-baseline gap-0.5" aria-label="Growzilla home">
              <span className="font-display text-[16px] font-semibold tracking-[-0.02em] text-white/90">
                Growzill
              </span>
              <span className="font-display text-[16px] font-semibold tracking-[-0.02em] b2b-mint">
                a
              </span>
            </a>
            <p className="mt-4 text-sm text-white/35 max-w-sm leading-relaxed">
              {B2B_FOOTER.tagline}
            </p>
            <p className="mt-3 text-[11px] text-white/22">
              {B2B_BRAND.product} · {B2B_BRAND.legal}
            </p>
          </div>

          <nav className="flex flex-wrap gap-x-6 gap-y-3">
            {B2B_FOOTER.links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                {...(l.href.startsWith('http')
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
                className="text-[13px] text-white/40 hover:text-white/75 transition-colors duration-150"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default B2bFooter;
