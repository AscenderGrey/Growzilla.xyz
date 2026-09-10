import React from 'react';
import Image from 'next/image';
import { B2B_TEAM } from '@/lib/b2b/copy';

const B2bTeam: React.FC = () => {
  return (
    <section id="team" className="b2b-section scroll-mt-20">
      <div className="b2b-wrap">
        <p className="b2b-eyebrow mb-5">{B2B_TEAM.eyebrow}</p>
        <h2 className="b2b-h2">{B2B_TEAM.title}</h2>
        <p className="b2b-body mt-5">{B2B_TEAM.body}</p>

        <div className="mt-12 sm:mt-14 grid sm:grid-cols-3 gap-4">
          {B2B_TEAM.members.map((m) => (
            <div key={m.name} className="b2b-card p-6 sm:p-7 flex flex-col">
              <div className="mb-5">
                {m.image ? (
                  <div className="relative h-14 w-14 rounded-full overflow-hidden border border-white/[0.08]">
                    <Image
                      src={m.image}
                      alt={m.name}
                      fill
                      className="object-cover"
                      sizes="56px"
                    />
                  </div>
                ) : (
                  <div className="h-14 w-14 rounded-full border border-[rgba(0,245,160,0.2)] bg-[rgba(0,245,160,0.05)] flex items-center justify-center">
                    <span className="font-mono text-xs b2b-mint tracking-wider">AE</span>
                  </div>
                )}
              </div>
              <h3 className="text-[15px] font-semibold text-white/92 tracking-tight">
                {m.name}
              </h3>
              <p className="mt-1 text-xs text-white/40">{m.role}</p>
              <p className="mt-4 text-sm text-white/48 leading-relaxed flex-1">
                “{m.quote}”
              </p>
              {m.linkedin && (
                <a
                  href={m.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 text-xs text-white/35 hover:text-[var(--b2b-mint)] transition-colors duration-150"
                >
                  LinkedIn →
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default B2bTeam;
