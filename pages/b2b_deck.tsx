import React, { useEffect, useState, useCallback } from 'react';
import Head from 'next/head';
import Image from 'next/image';
import { B2B_PRICING } from '@/lib/b2b/pricing';

const TOTAL_SLIDES = 14;

export default function B2bDeck() {
  const [current, setCurrent] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const goTo = useCallback(
    (n: number) => {
      if (isAnimating || n < 0 || n >= TOTAL_SLIDES || n === current) return;
      setIsAnimating(true);
      setCurrent(n);
      setTimeout(() => setIsAnimating(false), 450);
    },
    [current, isAnimating]
  );

  const next = useCallback(() => goTo(current + 1), [current, goTo]);
  const prev = useCallback(() => goTo(current - 1), [current, goTo]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        next();
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        prev();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [next, prev]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      e.preventDefault();
      next();
    };
    window.addEventListener('contextmenu', handler);
    return () => window.removeEventListener('contextmenu', handler);
  }, [next]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('a, button')) return;
      next();
    };
    window.addEventListener('click', handler);
    return () => window.removeEventListener('click', handler);
  }, [next]);

  useEffect(() => {
    let startX = 0;
    let startY = 0;
    const onStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };
    const onEnd = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) < 50 || Math.abs(dy) > Math.abs(dx)) return;
      if (dx < 0) next();
      else prev();
    };
    window.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchend', onEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchend', onEnd);
    };
  }, [next, prev]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    fetch('/api/deck/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slide: `b2b-${current + 1}`,
        viewer: params.get('viewer') || undefined,
      }),
    }).catch(() => {});
  }, [current]);

  const si = (i: number): React.CSSProperties => ({
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    padding: '120px 96px 80px 96px',
    opacity: current === i ? 1 : 0,
    transform: current === i ? 'none' : current > i ? 'translateX(-50px)' : 'translateX(50px)',
    transition: 'all 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
    pointerEvents: current === i ? 'all' : 'none',
  });

  const label: React.CSSProperties = {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    marginBottom: 12,
  };

  const heading: React.CSSProperties = {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 700,
    letterSpacing: '-0.02em',
    marginBottom: 40,
    maxWidth: 900,
  };

  const body: React.CSSProperties = {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 16,
    fontWeight: 400,
    lineHeight: 1.6,
    maxWidth: 720,
  };

  return (
    <>
      <Head>
        <title>Growzilla · Agent as a Service</title>
        <meta
          name="description"
          content="Booked client calls for funded B2B startups. LinkedIn content + outreach."
        />
        <meta name="robots" content="noindex, nofollow" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <style>{`
          * { margin: 0; padding: 0; box-sizing: border-box; }
          html, body, #__next {
            height: 100%;
            overflow: hidden;
            background: #0A0A0A;
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            -webkit-font-smoothing: antialiased;
          }
          @media (max-width: 768px) {
            .deck-slide { padding: 100px 28px 40px 28px !important; }
            .deck-dots { display: none !important; }
            .deck-counter { right: 24px !important; bottom: 20px !important; }
            .deck-title { font-size: clamp(32px, 9vw, 48px) !important; }
            .deck-heading { font-size: 22px !important; margin-bottom: 24px !important; }
            .deck-grid-2 { grid-template-columns: 1fr !important; gap: 16px !important; }
            .deck-grid-3 { grid-template-columns: 1fr !important; gap: 16px !important; }
            .deck-grid-4 { grid-template-columns: 1fr 1fr !important; gap: 12px !important; }
            .deck-big-num { font-size: clamp(48px, 16vw, 80px) !important; }
          }
        `}</style>
      </Head>

      <div style={{ position: 'fixed', inset: 0, background: '#0A0A0A' }}>
        {/* Progress */}
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            height: 2,
            background: '#00FF94',
            width: `${((current + 1) / TOTAL_SLIDES) * 100}%`,
            transition: 'width 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
            zIndex: 200,
          }}
        />

        {/* Counter */}
        <div
          className="deck-counter"
          style={{
            position: 'fixed',
            bottom: 36,
            right: 48,
            fontSize: 12,
            fontWeight: 500,
            color: 'rgba(255,255,255,0.2)',
            zIndex: 200,
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: '0.05em',
          }}
        >
          {current + 1} / {TOTAL_SLIDES}
        </div>

        {/* Dots */}
        <div
          className="deck-dots"
          style={{
            position: 'fixed',
            left: 48,
            top: '50%',
            transform: 'translateY(-50%)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            zIndex: 200,
          }}
        >
          {Array.from({ length: TOTAL_SLIDES }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goTo(i);
              }}
              style={{
                width: 6,
                height: i === current ? 20 : 6,
                borderRadius: 3,
                background: i === current ? '#00FF94' : 'rgba(255,255,255,0.1)',
                border: 'none',
                padding: 0,
                transition: 'all 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                cursor: 'pointer',
              }}
            />
          ))}
        </div>

        {/* 1 TITLE */}
        <div className="deck-slide" style={si(0)}>
          <p style={label}>Growzilla · RolloutFactory Inc.</p>
          <h1
            className="deck-title"
            style={{
              fontSize: 'clamp(40px, 5.5vw, 72px)',
              fontWeight: 800,
              lineHeight: 0.98,
              letterSpacing: '-0.04em',
              color: '#FFFFFF',
              maxWidth: 900,
            }}
          >
            Agent as a Service.
            <br />
            <span style={{ color: 'rgba(255,255,255,0.4)' }}>Booked client calls</span>
            <br />
            for funded B2B startups<span style={{ color: '#00FF94' }}>.</span>
          </h1>
          <p style={{ ...body, marginTop: 40 }}>
            LinkedIn content + outreach → calendar full of buyers. You show up and close.
          </p>
        </div>

        {/* 2 AGENDA */}
        <div className="deck-slide" style={si(1)}>
          <p style={label}>Agenda</p>
          <p className="deck-heading" style={heading}>
            What we will cover
          </p>
          <div className="deck-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {[
              ['01', 'The pipeline problem'],
              ['02', 'The motion'],
              ['03', 'How we work'],
              ['04', 'Economics & guarantee'],
              ['05', 'GTM & expansion'],
              ['06', 'Fit & next step'],
            ].map(([n, t]) => (
              <div key={n} style={{ display: 'flex', gap: 16, alignItems: 'baseline' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#00FF94', fontVariantNumeric: 'tabular-nums' }}>
                  {n}
                </span>
                <span style={{ fontSize: 18, fontWeight: 500, color: 'rgba(255,255,255,0.85)' }}>{t}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 3 SHIFT */}
        <div className="deck-slide" style={si(2)}>
          <p style={label}>The shift</p>
          <p className="deck-heading" style={heading}>
            Founders know how to build. Getting out is the job.
          </p>
          <div className="deck-grid-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 28 }}>
            {[
              ['LinkedIn is where buyers work', 'Decision-makers research and reply here — not on Instagram.'],
              ['Enterprise deals are huge', 'One closed pilot can fund months of GTM. Calendar is the bottleneck.'],
              ['Execution beats tools', 'Sequencers are cheap. Consistent content + outreach is rare.'],
            ].map(([t, d]) => (
              <div key={t}>
                <p style={{ color: '#FFFFFF', fontSize: 16, fontWeight: 600, marginBottom: 8 }}>{t}</p>
                <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 14, lineHeight: 1.55 }}>{d}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 4 PROBLEM */}
        <div className="deck-slide" style={si(3)}>
          <p style={label}>The problem</p>
          <p className="deck-heading" style={heading}>
            Build. Ship. Empty calendar.
          </p>
          <div className="deck-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {[
              ['Founder as SDR', 'Hours on prospecting instead of closing, product, and team.'],
              ['Tools without execution', 'Stack is live. Meetings are not.'],
              ['Hire AE too early', 'Fully loaded SDR is $8–12k/mo plus ramp — before proof of outbound.'],
              ['Spam burns brand', 'Volume without content kills acceptance rates and trust.'],
            ].map(([t, d]) => (
              <div
                key={t}
                style={{
                  padding: 28,
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: 4,
                }}
              >
                <p style={{ color: '#FFFFFF', fontSize: 15, fontWeight: 600, marginBottom: 8 }}>{t}</p>
                <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13, lineHeight: 1.55 }}>{d}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 5 PROMISED LAND */}
        <div className="deck-slide" style={si(4)}>
          <p style={label}>Promised land</p>
          <p className="deck-heading" style={heading}>
            Your calendar fills with buyers.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 700 }}>
            {[
              `${B2B_PRICING.targetBookedCallsRange} booked ICP calls as the system compounds`,
              'WhatsApp update the moment a meeting is set',
              'Content that compounds on founder profile + company page',
              `Path to ${B2B_PRICING.clientsUntil} clients without a full sales org early`,
            ].map((line) => (
              <div key={line} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <span style={{ color: '#00FF94', fontSize: 16, marginTop: 2 }}>→</span>
                <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: 18, fontWeight: 500, lineHeight: 1.4 }}>
                  {line}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 6 OFFER */}
        <div className="deck-slide" style={si(5)}>
          <p style={label}>The offer</p>
          <p className="deck-heading" style={heading}>
            We run LinkedIn as your appointment-setting agent.
          </p>
          <p style={{ ...body, marginBottom: 40 }}>
            Content schedule, distribution, engagement, outreach — turned into booked appointments.
            You take the call and close.
          </p>
          <div className="deck-grid-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24 }}>
            {[
              ['Content', 'Posts for your ICP that build personal and company trust.'],
              ['Outreach', 'Engage and add decision-makers. Real conversations, not blast spam.'],
              ['Booking', 'Calls on your Calendly. Pipeline updates on WhatsApp.'],
            ].map(([t, d]) => (
              <div key={t}>
                <p style={{ color: '#00FF94', fontSize: 12, fontWeight: 600, letterSpacing: '0.1em', marginBottom: 10 }}>
                  {t.toUpperCase()}
                </p>
                <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 14, lineHeight: 1.55 }}>{d}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 7 HOW IT WORKS */}
        <div className="deck-slide" style={si(6)}>
          <p style={label}>How it works</p>
          <p className="deck-heading" style={heading}>
            30 days to a live pipeline
          </p>
          <div className="deck-grid-4" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 16 }}>
            {[
              ['01', 'Assess', 'Fit call, ICP freeze, connect LinkedIn + Calendly.'],
              ['02', 'Start', 'Content live. Outreach motion begins.'],
              ['03', 'Increase', 'Double down on what converts.'],
              ['04', 'Book', `Min ${B2B_PRICING.minBookedCallsMonth1} client calls + recurring pipeline.`],
            ].map(([n, t, d]) => (
              <div
                key={n}
                style={{
                  padding: 24,
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: 4,
                }}
              >
                <p style={{ color: 'rgba(0,255,148,0.7)', fontSize: 12, fontWeight: 600, marginBottom: 12 }}>{n}</p>
                <p style={{ color: '#FFFFFF', fontSize: 16, fontWeight: 600, marginBottom: 8 }}>{t}</p>
                <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13, lineHeight: 1.5 }}>{d}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 8 MECHANISM */}
        <div className="deck-slide" style={si(7)}>
          <p style={label}>Mechanism</p>
          <p className="deck-heading" style={heading}>
            The setter is the hardest part.
          </p>
          <p style={{ ...body, fontSize: 20, color: 'rgba(255,255,255,0.7)', maxWidth: 800, marginBottom: 48 }}>
            Prospects ignore cold asks. When they see your recent post first, they decide to take the call —
            and you sell from trust, not interruption.
          </p>
          <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
            {['Content builds trust', 'Outreach lands warm', 'Call books', 'You close'].map((s, i) => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: 13, fontWeight: 600 }}>{i + 1}</span>
                <span style={{ color: '#FFFFFF', fontSize: 15, fontWeight: 500 }}>{s}</span>
                {i < 3 && <span style={{ color: 'rgba(0,255,148,0.5)', marginLeft: 8 }}>→</span>}
              </div>
            ))}
          </div>
        </div>

        {/* 9 GUARANTEE */}
        <div className="deck-slide" style={si(8)}>
          <p style={label}>Guarantee</p>
          <p
            className="deck-big-num"
            style={{
              color: '#FFFFFF',
              fontSize: 'clamp(56px, 8vw, 96px)',
              fontWeight: 800,
              letterSpacing: '-0.04em',
              lineHeight: 0.95,
              marginBottom: 24,
            }}
          >
            Min {B2B_PRICING.minBookedCallsMonth1}
            <span style={{ color: '#00FF94' }}>*</span>
          </p>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 22, fontWeight: 500, maxWidth: 640, lineHeight: 1.4 }}>
            Booked client calls in month 1.
          </p>
          <p style={{ ...body, marginTop: 28 }}>
            If we miss, we keep working until you hit it. You do not pay the ${B2B_PRICING.setupEnd} end
            deposit until the goal is achieved.
          </p>
          <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: 13, marginTop: 32 }}>
            * Live calendar booking with a decision-maker matching your frozen ICP. You show up. Close rate is yours.
          </p>
        </div>

        {/* 10 INVESTMENT */}
        <div className="deck-slide" style={si(9)}>
          <p style={label}>Investment</p>
          <p className="deck-heading" style={heading}>
            Temporary bridge to {B2B_PRICING.clientsUntil} clients
          </p>
          <div className="deck-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 36 }}>
            <div
              style={{
                padding: 32,
                border: '1px solid rgba(0,255,148,0.15)',
                borderRadius: 4,
                background: 'rgba(0,255,148,0.02)',
              }}
            >
              <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 12, marginBottom: 12 }}>SETUP</p>
              <p style={{ color: '#00FF94', fontSize: 40, fontWeight: 700, letterSpacing: '-0.03em' }}>
                ${B2B_PRICING.setupTotal}
              </p>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, marginTop: 10, lineHeight: 1.5 }}>
                ${B2B_PRICING.setupStart} to start · ${B2B_PRICING.setupEnd} after min{' '}
                {B2B_PRICING.minBookedCallsMonth1} calls
              </p>
            </div>
            <div
              style={{
                padding: 32,
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 4,
              }}
            >
              <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 12, marginBottom: 12 }}>RETAINER</p>
              <p style={{ color: '#FFFFFF', fontSize: 40, fontWeight: 700, letterSpacing: '-0.03em' }}>
                ${B2B_PRICING.retainerMonthly}
                <span style={{ fontSize: 18, color: 'rgba(255,255,255,0.35)', fontWeight: 500 }}>/mo</span>
              </p>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, marginTop: 10, lineHeight: 1.5 }}>
                Until {B2B_PRICING.clientsUntil} clients · then stop or add seats
              </p>
            </div>
          </div>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>
            Extra AE seat +${B2B_PRICING.extraAeSeat}/mo · Team of 10 ≈ ${B2B_PRICING.teamOfTenRetainer}/mo
          </p>
          <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: 13, marginTop: 12 }}>
            vs SDR $8–12k fully loaded · vs agency $4–9k/mo
          </p>
        </div>

        {/* 11 UNIT ECONOMICS */}
        <div className="deck-slide" style={si(10)}>
          <p style={label}>Unit economics</p>
          <p className="deck-heading" style={heading}>
            Cheap relative to enterprise ACV. Sticky daily.
          </p>
          <div className="deck-grid-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 28 }}>
            {[
              ['One pilot pays months', 'A single enterprise close covers far more than setup + retainer.'],
              ['WhatsApp as the surface', 'They see pipeline updates on a tool they open every day.'],
              ['Improve every conversation', 'Content + messaging compounds across the whole GTM motion.'],
            ].map(([t, d]) => (
              <div key={t}>
                <p style={{ color: '#FFFFFF', fontSize: 16, fontWeight: 600, marginBottom: 10 }}>{t}</p>
                <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 14, lineHeight: 1.55 }}>{d}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 12 TECH + OPS */}
        <div className="deck-slide" style={si(11)}>
          <p style={label}>Tech & ops</p>
          <p className="deck-heading" style={heading}>
            Built to run, not to demo.
          </p>
          <div className="deck-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {[
              ['HermesAgent LinkedIn', 'Access and motion on the channel where buyers live.'],
              ['WhatsApp integration', 'Live pipeline updates as meetings book.'],
              ['Dogfood GTM', 'We use our own system to reach founders and book them.'],
              ['Closer partnership', 'Partner closer pipeline + trainer SOPs already live.'],
            ].map(([t, d]) => (
              <div
                key={t}
                style={{
                  padding: 28,
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: 4,
                }}
              >
                <p style={{ color: '#FFFFFF', fontSize: 15, fontWeight: 600, marginBottom: 8 }}>{t}</p>
                <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13, lineHeight: 1.55 }}>{d}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 13 GTM + EXPANSION */}
        <div className="deck-slide" style={si(12)}>
          <p style={label}>GTM & expansion</p>
          <p className="deck-heading" style={heading}>
            Start on LinkedIn. Expand the machine later.
          </p>
          <div className="deck-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40 }}>
            <div>
              <p style={{ color: '#00FF94', fontSize: 12, fontWeight: 600, letterSpacing: '0.1em', marginBottom: 16 }}>
                NOW
              </p>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16, lineHeight: 1.6 }}>
                Content + outreach on LinkedIn. Booked client calls. Productized pricing. We sell the
                system with the system.
              </p>
            </div>
            <div>
              <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 12, fontWeight: 600, letterSpacing: '0.1em', marginBottom: 16 }}>
                LATER
              </p>
              <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 16, lineHeight: 1.6 }}>
                Instagram, Facebook, TikTok, X — automate full marketing. Run ads on best content.
                Daily stats on the tools they already use. Agent as a Service across social.
              </p>
            </div>
          </div>
        </div>

        {/* 14 PROOF + NEXT */}
        <div className="deck-slide" style={si(13)}>
          <p style={label}>Next step</p>
          <p className="deck-heading" style={heading}>
            Book a fit call.
          </p>
          <p style={{ ...body, marginBottom: 36 }}>
            Clients under management: Agentflow · Longsword Digital
          </p>
          <div className="deck-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 48 }}>
            <div>
              <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', marginBottom: 12 }}>
                GOOD FIT
              </p>
              {['Funded B2B / SaaS', 'Clear ICP', 'Can close', 'Want calls not vanity'].map((t) => (
                <p key={t} style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, marginBottom: 8 }}>
                  → {t}
                </p>
              ))}
            </div>
            <div>
              <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', marginBottom: 12 }}>
                START
              </p>
              <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
                Fit call → assessment → connect LinkedIn → first meetings on Calendly.
              </p>
              <a
                href="/call"
                onClick={(e) => e.stopPropagation()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: '12px 20px',
                  background: '#00FF94',
                  color: '#0A0A0A',
                  fontSize: 14,
                  fontWeight: 600,
                  borderRadius: 6,
                  textDecoration: 'none',
                }}
              >
                growzilla.xyz/call →
              </a>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              paddingTop: 28,
              borderTop: '1px solid rgba(255,255,255,0.06)',
            }}
          >
            <Image
              src="/images/growzilla-kaiju.png"
              alt="Growzilla"
              width={24}
              height={24}
              style={{ objectFit: 'contain' }}
            />
            <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13, fontWeight: 600, letterSpacing: '0.04em' }}>
              GROWZILLA.XYZ · ROLLOUTFACTORY INC.
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
