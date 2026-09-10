import React from 'react';

/** Topics covered in the ~10 min growth video (not hard timestamps). */
const CHAPTERS = [
  { n: '01', title: 'The promise: 5–10 qualified meetings / week' },
  { n: '02', title: 'Why founders stall on LinkedIn' },
  { n: '03', title: 'Content system — profile + posts that open doors' },
  { n: '04', title: 'Setters + outreach — conversations, never sell first' },
  { n: '05', title: 'The compounding loop + how delivery works' },
  { n: '06', title: 'Fit, objections, and what happens next' },
];

const PrecallAgenda: React.FC = () => {
  return (
    <section className="py-12 sm:py-16 border-t border-white/[0.06]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-zilla-neon/80 mb-3">
          Agenda
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-2">
          What the video walks you through
        </h2>
        <p className="text-sm text-white/50 mb-8 max-w-xl">
          Same structure as the recording. Skim this if you&apos;re short on time — then
          book only if the system still feels like the missing piece.
        </p>

        <ol className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
          {CHAPTERS.map((c) => (
            <li key={c.n} className="flex items-baseline gap-3 py-3.5 min-w-0">
              <span className="font-mono text-xs text-zilla-neon/70 shrink-0">{c.n}</span>
              <span className="text-sm sm:text-base text-white/85">{c.title}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default PrecallAgenda;
