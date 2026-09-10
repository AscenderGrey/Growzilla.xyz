/** Productized pricing — public face of Growzilla B2B LinkedIn engine */

export const B2B_PRICING = {
  monthly: 500,
  /** @deprecated alias — use monthly */
  retainerMonthly: 500,
  setupStart: 500,
  setupEnd: 500,
  setupTotal: 1000,
  clientsUntil: 20,
  extraAeSeat: 250,
  teamOfTenRetainer: 3000,
  minBookedCallsMonth1: 5,
  meetingsPerWeek: '5–10',
  /** @deprecated alias — use meetingsPerWeek */
  targetBookedCallsRange: '5–10',
} as const;

export const B2B_CTA = {
  primary: 'Book a free fit call',
  primaryArrow: 'Book a free fit call →',
  secondary: 'See how it works',
  href: '/call',
  secondaryHref: '#how',
} as const;
