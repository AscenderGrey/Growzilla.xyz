/** Ground-up LinkedIn sales engine landing copy */

export const ENGINE = {
  brand: 'Growzilla',
  legal: 'RolloutFactory Inc.',
  cta: 'Check fit & book →',
  ctaHref: '/call',
  secondary: 'See the system',
  secondaryHref: '#system',

  hero: {
    eyebrow: 'Content + setters · B2B startups',
    sub: 'Book 5–10 qualified meetings every week — LinkedIn content system plus setters we deploy for your business.',
    trust: ['No long contracts', 'Results in 30 days', 'Min 5 calls · month 1'],
  },

  connect: {
    eyebrow: 'How it starts',
    title: 'Connect LinkedIn once. We run content and setters.',
    body: 'Access to your founder profile — and optionally the company page. Content builds trust. Setters open conversations. Meetings land on your calendar.',
    from: 'Your LinkedIn',
    to: 'Growzilla',
    outcomes: [
      'Content system on founder + company page',
      'Setters running ICP conversations',
      'Qualified meetings on your calendar',
    ],
  },

  reality: {
    eyebrow: 'The reality',
    title: 'You already know how to build. Getting out is the hard part.',
    cards: [
      {
        title: 'Empty calendar',
        body: 'Product is real. Pipeline of buyers who already trust you is not.',
        tone: 'mute' as const,
      },
      {
        title: 'Founder as SDR',
        body: 'Prospecting eats the week. Closing and product get the leftovers.',
        tone: 'electric' as const,
      },
      {
        title: 'Tools, no execution',
        body: 'Sequencers are cheap. Content plus real setters is rare.',
        tone: 'neon' as const,
      },
    ],
  },

  outcome: {
    eyebrow: 'The outcome',
    title: 'Your calendar fills with buyers. You close.',
    items: [
      '5–10 booked ICP meetings every week as the system compounds',
      'WhatsApp the moment a meeting is set',
      'Content that compounds on founder profile + company page',
      'Setters you can deploy without building a full sales org',
    ],
  },

  system: {
    eyebrow: 'The system',
    title: 'Two engines. One pipeline.',
    steps: [
      {
        n: '01',
        title: 'Connect',
        body: 'LinkedIn access, ICP freeze, Calendly. Assessment in days — not weeks.',
        color: 'electric' as const,
      },
      {
        n: '02',
        title: 'Content system',
        body: 'Founder-led posts + company page so outreach lands warm — not cold spam.',
        color: 'electric' as const,
      },
      {
        n: '03',
        title: 'Setters',
        body: 'Human conversations with decision-makers. Never sell first. Soft invite only after dialogue.',
        color: 'neon' as const,
      },
      {
        n: '04',
        title: 'Book',
        body: 'Meetings on your calendar. Instant WhatsApp when they confirm. You close.',
        color: 'neon' as const,
      },
    ],
  },

  journey: {
    eyebrow: 'First 30 days',
    title: 'Results compound. Every week makes the next easier.',
    weeks: [
      {
        label: 'Week 1',
        title: 'Assess & setup',
        body: 'ICP, access, baseline content, setter brief.',
        color: 'electric' as const,
      },
      {
        label: 'Week 2',
        title: 'Engine live',
        body: 'Posts live. First setter outreach.',
        color: 'electric' as const,
      },
      {
        label: 'Week 3',
        title: 'Conversations',
        body: 'Replies stack. Messaging tightens.',
        color: 'neon' as const,
      },
      {
        label: 'Week 4',
        title: 'Meetings weekly',
        body: '5+ qualified calls in motion.',
        color: 'neon' as const,
      },
    ],
  },

  proof: {
    eyebrow: 'How trust compounds',
    title: 'Presence gets meetings. Silence gets ignored.',
    caption:
      'Qualified = ICP decision-maker who books a discovery call. Target: 5–10 / week as the system compounds. Guarantee: min 5 booked calls in month 1 or we keep working — end deposit only after results.',
    before: {
      metric: 'Cold',
      label: 'Typical founder LinkedIn',
      points: ['Quiet profile', 'No consistent posts', 'Cold outreach ignored'],
    },
    after: {
      metric: 'Warm',
      label: 'Content + setters live',
      points: ['High-signal founder posts', 'Setters open real dialogue', 'Meetings land weekly'],
    },
  },

  cases: [
    {
      name: 'Agentflow',
      stage: 'B2B · under management',
      note: 'LinkedIn motion running — content + outbound as one system.',
    },
    {
      name: 'Longsword Digital',
      stage: 'B2B · under management',
      note: 'Operator-led delivery for pipeline, not vanity metrics.',
    },
  ],

  pricing: {
    eyebrow: 'Investment',
    title: 'Productized slot. Clear price. Real guarantee.',
    product: 'Content system + setters · done for you',
    price: 500,
    period: '/ month',
    included: [
      'Full content system (founder + company page)',
      'Setters deployed for your ICP',
      '5–10 qualified meetings / week target',
      'WhatsApp the moment a meeting books',
    ],
    footnote:
      '$500 start · $500 end deposit after first results · until 20 clients. Productized agent unit — not a junior freelance retainer.',
    guaranteeTitle: 'Minimum 5 booked client calls in month 1.',
    guaranteeBody:
      'Qualified = ICP buyer who books discovery. If we miss 5 in month 1, we keep working until you hit it. End deposit only after results. Weekly target of 5–10 compounds after the system is live.',
  },

  freedom: {
    eyebrow: 'What you get back',
    title: 'Time for the work only you can do.',
    items: [
      { title: 'Close buyers', body: 'Show up to people who already raised their hand.' },
      { title: 'Hire right', body: 'Don’t use founder hours as a permanent SDR.' },
      { title: 'Ship product', body: 'Leave content + setter ops to us.' },
      { title: 'Be seen', body: 'Investors and dream customers find you first.' },
    ],
  },

  team: {
    eyebrow: 'Operations',
    title: 'The people behind the pipeline.',
    members: [
      {
        name: 'Albert Elmgart',
        role: 'Partner',
        quote: 'Systems that scale. Clear ownership on every partnership.',
        image: '/images/team/albert.png' as string | null,
        linkedin: 'https://linkedin.com/in/albert-elmgart' as string | null,
      },
      {
        name: 'Jayleen Ko',
        role: 'CMO · AI',
        quote: 'Strategy, testing, and scale. Always on behind every account.',
        image: '/images/team/jayleen.jpeg' as string | null,
        linkedin: 'https://www.linkedin.com/in/jayleen-ko-6412b3418/' as string | null,
      },
    ],
  },

  clients: ['Agentflow', 'Longsword Digital'],

  close: {
    eyebrow: 'Next step',
    title: 'Not another agency.',
    sub: 'Content + setters. Calendar full of buyers.',
    note: 'Takes 15 minutes. Honest yes or no.',
  },

  footer: {
    tagline:
      'Built for B2B founders who want 5–10 qualified meetings a week without living in outreach.',
    links: [
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/albert-elmgart/' },
      { label: 'X', href: 'https://x.com/ascendergrey' },
      { label: 'Privacy', href: '/privacy' },
      { label: 'Content Factory', href: '/content' },
    ],
  },
} as const;
