import React, { useEffect, useState } from 'react';
import { B2B_CTA } from '@/lib/b2b/pricing';

const LINKS = [
  { href: '#how', label: 'How it works' },
  { href: '#journey', label: '30 days' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#team', label: 'Team' },
];

const B2bNav: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'border-b border-white/[0.07] bg-[#0a0a0a]/90 backdrop-blur-md'
          : 'border-b border-transparent bg-[#0a0a0a]/70 backdrop-blur-sm'
      }`}
    >
      <div className="b2b-wrap h-16 flex items-center justify-between gap-4">
        <a href="/" className="flex items-baseline gap-0.5 shrink-0" aria-label="Growzilla home">
          <span className="font-display text-[17px] font-semibold tracking-[-0.02em] text-white/95">
            Growzill
          </span>
          <span className="font-display text-[17px] font-semibold tracking-[-0.02em] b2b-mint">
            a
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-1">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="px-3 py-2 text-[13px] text-white/45 hover:text-white/85 transition-colors duration-150"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <a href={B2B_CTA.href} className="b2b-btn-primary !h-10 !px-4 !text-[13px]">
          {B2B_CTA.primaryArrow}
        </a>
      </div>
    </header>
  );
};

export default B2bNav;
