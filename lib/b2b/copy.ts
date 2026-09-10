import { B2B_PRICING } from './pricing';

export const B2B_BRAND = {
  product: 'Growzilla',
  legal: 'RolloutFactory Inc.',
  category: 'LinkedIn Sales Engine',
} as const;

export const B2B_HERO = {
  eyebrow: 'LINKEDIN SALES ENGINE · B2B SAAS',
  h1Before: 'We turn your LinkedIn into a repeatable',
  h1Accent: 'sales engine',
  sub: `Book ${B2B_PRICING.meetingsPerWeek} qualified meetings with your ideal buyers every week — without spending hours on outreach.`,
  trust: [
    'No long contracts',
    'Results in 30 days',
    'Risk-free guarantee',
  ],
} as const;

export const B2B_AUTHORITY = {
  eyebrow: 'BUILT FOR FUNDED FOUNDERS',
  line: 'Operator-led delivery for B2B SaaS teams that need pipeline — not another tool stack.',
  legal: 'RolloutFactory Inc.',
  stats: [
    { value: `${B2B_PRICING.meetingsPerWeek}`, label: 'Qualified meetings / week' },
    { value: '30 days', label: 'To a live pipeline' },
    { value: 'Min 5', label: 'Guaranteed calls · month 1' },
    { value: '1 seat', label: 'Full LinkedIn engine' },
  ],
  clientsLabel: 'Clients under management',
  clients: ['Agentflow', 'Longsword Digital'],
} as const;

export const B2B_REALITY = {
  eyebrow: 'THE REALITY',
  title: 'You already know how to build. Getting out is the hard part.',
  body: 'Most B2B founders can ship product. They still sit with empty calendars — because distribution is a different job, and the founder ends up as the unpaid SDR.',
  cards: [
    {
      title: 'Empty calendar',
      body: 'Great product. Almost no buyers who already trust you enough to take a call.',
    },
    {
      title: 'Founder stuck as SDR',
      body: 'Prospecting eats the week. Closing, product, and hiring get whatever is left.',
    },
    {
      title: 'Tools without execution',
      body: 'Sequencers and scrapers are cheap. Consistent content plus real outreach is rare.',
    },
  ],
} as const;

export const B2B_OUTCOME = {
  eyebrow: 'THE OUTCOME',
  title: 'Your calendar fills with buyers. You close.',
  items: [
    `${B2B_PRICING.meetingsPerWeek} booked ICP meetings every week as the system compounds`,
    'WhatsApp updates the moment a meeting is set',
    'Content that compounds trust on your founder profile and company page',
    `A clear path to ${B2B_PRICING.clientsUntil}+ clients without hiring a full sales org early`,
  ],
} as const;

export const B2B_ENGINE = {
  eyebrow: 'THE ENGINE',
  title: 'We run LinkedIn as your appointment-setting agent.',
  body: 'One motion. Content builds trust. Outreach books the call. You show up and sell.',
  steps: [
    {
      n: '01',
      title: 'Connect once',
      body: 'We connect to your LinkedIn — and optionally your company page — after a short fit assessment.',
    },
    {
      n: '02',
      title: 'Content that builds trust',
      body: 'Founder-led posts that create visibility so cold outreach lands warm.',
    },
    {
      n: '03',
      title: 'Engage and set',
      body: 'Targeted conversations that feel human. Meetings book straight into your Calendly.',
    },
    {
      n: '04',
      title: 'You show up and close',
      body: 'Calls appear on your calendar. Instant WhatsApp when a meeting is confirmed.',
    },
  ],
} as const;

export const B2B_JOURNEY = {
  eyebrow: 'FIRST 30 DAYS',
  title: 'Results compound. Every week makes the next one easier.',
  body: 'We do not spray volume on day one. We install the engine, then increase what works.',
  weeks: [
    {
      label: 'Week 1',
      title: 'Assessment & setup',
      body: 'ICP freeze, positioning, LinkedIn access, calendar, baseline content.',
    },
    {
      label: 'Week 2',
      title: 'Engine live',
      body: 'Content system live. First outreach to decision-makers in your niche.',
    },
    {
      label: 'Week 3',
      title: 'Conversations compound',
      body: 'Replies stack. Warm intros appear. Messaging tightens around what converts.',
    },
    {
      label: 'Week 4',
      title: 'Meetings every week',
      body: `5+ qualified meetings in motion — and a recurring LinkedIn pipeline you can keep running.`,
    },
  ],
} as const;

export const B2B_BEFORE_AFTER = {
  eyebrow: 'PROFILE MATURITY',
  title: 'Empty profiles get ignored. Presence gets meetings.',
  caption:
    'Illustrative of how trust compounds on LinkedIn — results vary by ICP, offer, and consistency.',
  before: {
    label: 'Before',
    metric: '~10%',
    metricLabel: 'Connection acceptance',
    points: ['Quiet founder profile', 'Inconsistent or no posting', 'Cold outreach ignored'],
  },
  after: {
    label: 'After',
    metric: '90%+',
    metricLabel: 'Connection acceptance',
    points: ['Strong personal brand', 'Consistent high-signal posts', 'Warm conversations daily'],
  },
} as const;

export const B2B_PRICING_COPY = {
  eyebrow: 'INVESTMENT',
  title: 'One engine. Clear price. Real guarantee.',
  productName: 'LinkedIn sales engine · done for you',
  included: [
    'Full content system + outreach',
    `${B2B_PRICING.meetingsPerWeek} qualified meetings per week target`,
    'WhatsApp real-time notifications',
    'Founder + company LinkedIn managed',
  ],
  footnote: `$${B2B_PRICING.setupStart} to start · $${B2B_PRICING.setupEnd} end deposit after first results · until ${B2B_PRICING.clientsUntil} clients`,
  guaranteeTitle: `Minimum ${B2B_PRICING.minBookedCallsMonth1} booked client calls in month 1.`,
  guaranteeBody:
    'If we do not hit that number, we keep working until you do. You only pay the end deposit after results.',
} as const;

export const B2B_FREEDOM = {
  eyebrow: 'WHAT YOU GET BACK',
  title: 'Time for the work only you can do.',
  items: [
    {
      title: 'Strengthen relationships',
      body: 'Spend time with buyers who are already on the calendar — not chasing cold lists.',
    },
    {
      title: 'Hire the right people',
      body: 'Stop using founder hours as a temporary SDR. Hire when pipeline proves the motion.',
    },
    {
      title: 'Build product',
      body: 'Ship the roadmap instead of living in LinkedIn inboxes.',
    },
    {
      title: 'Raise and expand',
      body: 'Be visible to investors and dream customers who would never have found you otherwise.',
    },
  ],
} as const;

export const B2B_TEAM = {
  eyebrow: 'OPERATIONS',
  title: 'Meet the team',
  body: 'Operator-led. Not a black box of freelancers. The people behind the pipeline.',
  members: [
    {
      name: 'Albert Elmgart',
      role: 'Partner',
      quote: 'We build systems that scale. Every partnership runs through clear ownership.',
      image: '/images/team/albert.png',
      linkedin: 'https://linkedin.com/in/albert-elmgart',
    },
    {
      name: 'Account Executive',
      role: 'Client fit & pipeline',
      quote: 'We find the exact program fit for your stage — then keep the calendar full.',
      image: null as string | null,
      linkedin: null as string | null,
    },
    {
      name: 'Jayleen Ko',
      role: 'CMO · AI',
      quote: 'Strategy, testing, and scale. Always on behind every account.',
      image: '/images/team/jayleen.jpeg',
      linkedin: 'https://www.linkedin.com/in/jayleen-ko-6412b3418/',
    },
  ],
} as const;

export const B2B_CLOSE = {
  eyebrow: 'NEXT STEP',
  title: 'This is not another agency.',
  titleLine2: 'This is your LinkedIn becoming a predictable revenue machine.',
  body: 'Takes 15 minutes. We will tell you honestly if we can help.',
} as const;

export const B2B_FOOTER = {
  tagline:
    'Built for B2B SaaS founders who want predictable pipeline without the chaos.',
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/albert-elmgart/' },
    { label: 'X', href: 'https://x.com/ascendergrey' },
    { label: 'Privacy', href: '/privacy' },
    { label: 'Content Factory', href: '/content' },
  ],
} as const;
