import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const OUT = path.join(process.cwd(), '.playwright-mcp', 'engine-landing')
await mkdir(OUT, { recursive: true })

const BASE = process.env.B2B_URL || 'http://localhost:3000/'
const SECTIONS = [
  'top',
  'reality',
  'outcome',
  'system',
  'journey',
  'proof',
  'pricing',
  'freedom',
  'team',
  'book',
]

const browser = await chromium.launch()
const results = { base: BASE, checks: {}, shots: [], issues: [] }

async function shot(page, name, fullPage = false) {
  const file = path.join(OUT, name)
  await page.screenshot({ path: file, fullPage })
  results.shots.push(name)
}

{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 90000 })
  await page.waitForTimeout(900)

  const metrics = await page.evaluate((sections) => {
    const doc = document.documentElement
    const overflow = doc.scrollWidth > window.innerWidth + 2
    const h1 = document.querySelector('#top h1')?.textContent?.trim() || ''
    const found = Object.fromEntries(sections.map((id) => [id, !!document.getElementById(id)]))
    const ctas = [...document.querySelectorAll('a.engine-btn-neon')].map((a) => ({
      text: a.textContent?.trim(),
      href: a.getAttribute('href'),
    }))
    const pricingText = document.getElementById('pricing')?.innerText || ''
    const stage = !!document.querySelector('.engine-stage')
    const linkedinNode = document.querySelector('.engine-node-linkedin')
    const linkedinMark =
      linkedinNode?.querySelector('svg') != null ||
      linkedinNode?.querySelector('img') != null ||
      /linkedin/i.test(linkedinNode?.getAttribute('aria-label') || '') ||
      !!linkedinNode?.querySelector('[aria-label="LinkedIn"]')
    return {
      overflow,
      h1,
      found,
      ctas,
      priceOk: /\$500/.test(pricingText),
      guaranteeOk: /Minimum\s*5/i.test(pricingText) && /keep working/i.test(pricingText),
      stage,
      linkedinMark,
      title: document.title,
      hasEngineClass: document.querySelector('.engine') != null,
    }
  }, SECTIONS)

  results.checks.desktop = metrics

  if (metrics.overflow) results.issues.push('Desktop horizontal overflow')
  if (!/sales engine/i.test(metrics.h1)) results.issues.push('Hero missing sales engine')
  if (!metrics.hasEngineClass) results.issues.push('Missing .engine root')
  if (!metrics.stage) results.issues.push('Missing LinkedIn connect stage')
  if (!metrics.linkedinMark) results.issues.push('LinkedIn mark missing')
  for (const id of SECTIONS) {
    if (!metrics.found[id]) results.issues.push(`Missing #${id}`)
  }
  if (!metrics.priceOk) results.issues.push('Pricing missing $500')
  if (!metrics.guaranteeOk) results.issues.push('Guarantee incomplete')
  const bad = metrics.ctas.filter((c) => c.href !== '/call')
  if (bad.length) results.issues.push(`CTA not /call: ${JSON.stringify(bad)}`)
  if (!metrics.ctas.length) results.issues.push('No neon CTAs')

  await shot(page, 'desktop-full.png', true)
  await shot(page, 'desktop-hero.png', false)
  for (const id of ['system', 'journey', 'proof', 'pricing', 'team', 'book']) {
    const el = page.locator(`#${id}`)
    if (await el.count()) {
      await el.scrollIntoViewIfNeeded()
      await page.waitForTimeout(250)
      await shot(page, `desktop-${id}.png`, false)
    }
  }
  await page.close()
}

{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 90000 })
  await page.waitForTimeout(700)
  const metrics = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > window.innerWidth + 2,
  }))
  results.checks.mobile = metrics
  if (metrics.overflow) results.issues.push('Mobile horizontal overflow')
  await shot(page, 'mobile-full.png', true)
  await shot(page, 'mobile-hero.png', false)
  await page.close()
}

await writeFile(path.join(OUT, 'report.json'), JSON.stringify(results, null, 2))
await browser.close()

const pass = results.issues.length === 0
console.log(JSON.stringify({ pass, issues: results.issues, shots: results.shots.length, out: OUT }, null, 2))
process.exit(pass ? 0 : 1)
