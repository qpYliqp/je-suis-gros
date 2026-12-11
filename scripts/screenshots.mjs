// Vérification visuelle et accessibilité à 412×915 (Galaxy S25 Ultra) avec Playwright.
// Usage : npm run build && npm run screenshots  (Playwright préinstallé globalement ou en local)
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'

const { chromium } = createRequire(import.meta.url)('playwright')
const OUT = 'docs/screenshots'
const PORT = 4179
const BASE = `http://localhost:${PORT}/je-suis-gros/`
mkdirSync(OUT, { recursive: true })

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' })
const stop = () => server.kill()
await new Promise((r) => setTimeout(r, 2500))

// ---------- Jeu de données de démonstration (7 semaines de reprise) ----------
const pad = (n) => String(n).padStart(2, '0')
const day = (offset) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const sessions = []
for (let w = 7; w >= 0; w--) {
  for (const [i, dow] of [0, 2, 4].entries()) {
    const off = -w * 7 - (6 - dow)
    if (off > 0) continue
    const type = ['marche', 'renfo', 'cardio'][i]
    sessions.push({
      date: day(off),
      type,
      duration: 20 + (7 - w) * 3 + i * 5,
      intensity: Math.min(5, 2 + Math.floor((7 - w) / 3)),
      ...(type === 'renfo' ? { pushups: 6 + (7 - w), squats: 20 + (7 - w) * 2 } : {}),
    })
  }
}
const weights = Array.from({ length: 7 }, (_, i) => ({ date: day(-49 + i * 7), weight: 104 - i * 0.6 }))
const backup = {
  app: 'je-suis-gros',
  version: 1,
  exportedAt: new Date().toISOString(),
  profile: { id: 'me', name: 'Alex', createdAt: day(-52), startWeight: 104, startWaist: 112, baseline: { pushups: 6, squats: 20, walkMinutes: 15 } },
  sessions,
  weights,
  settings: { weeklySessions: 3, weeklyMinutes: 90 },
  meta: { lastTier: 0, bestTier: 0 },
}
const backupPath = '/tmp/claude-0/s/411444916306/scratchpad/demo-backup.json'
mkdirSync('/tmp/claude-0/s/411444916306/scratchpad', { recursive: true })
writeFileSync(backupPath, JSON.stringify(backup))

// ---------- Contrôles ----------
const report = []
async function audit(page, name) {
  const r = await page.evaluate(() => {
    const doc = document.documentElement
    const overflowX = doc.scrollWidth > doc.clientWidth
    const small = []
    for (const el of document.querySelectorAll('button, a[href], input:not([type=file]), [role=button]')) {
      const b = el.getBoundingClientRect()
      const style = getComputedStyle(el)
      if (b.width === 0 || style.visibility === 'hidden' || el.closest('[aria-hidden=true]')) continue
      if (b.width < 44 || b.height < 44) small.push(`${el.tagName.toLowerCase()} « ${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 30)} » ${Math.round(b.width)}×${Math.round(b.height)}`)
    }
    const wide = [...document.querySelectorAll('body *')].filter((el) => el.getBoundingClientRect().right > doc.clientWidth + 1).map((el) => el.tagName + '.' + el.className).slice(0, 5)
    return { overflowX, small, wide }
  })
  report.push({ screen: name, ...r })
}
// Capture à hauteur d'écran (912 px utiles) ; si l'écran défile, une 2e capture du bas
async function shot(page, name, scroll = true) {
  await page.waitForTimeout(400)
  await audit(page, name)
  await page.screenshot({ path: `${OUT}/${name}.png` })
  const scrollable = await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 40)
  if (scroll && scrollable) {
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${OUT}/${name}-bas.png` })
    await page.evaluate(() => scrollTo(0, 0))
  }
}

const browser = await chromium.launch()
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'fr-FR', reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))

  await page.goto(BASE)
  await page.getByRole('heading', { name: 'Bienvenue' }).waitFor()
  await page.getByLabel('Ton prénom').fill('Alex')
  await shot(page, '01-onboarding-prenom', false)
  await page.getByRole('button', { name: /Suivant/ }).click()
  await page.getByLabel('Poids actuel (kg)').fill('104')
  await shot(page, '02-onboarding-depart', false)
  await page.getByRole('button', { name: /Suivant/ }).click()
  await shot(page, '03-onboarding-tests', false)
  await page.getByRole('button', { name: /C’est parti/ }).click()
  await page.getByText('Salut Alex').waitFor()
  await shot(page, '04-accueil-nouveau', false)

  // Saisie d'une séance en 2 taps (onglet + enregistrer)
  await page.getByRole('link', { name: 'Séance', exact: true }).click()
  await shot(page, '05-saisie', false)
  await page.getByRole('button', { name: /Date, pompes/ }).click()
  await shot(page, '06-saisie-details')
  await page.getByRole('button', { name: /Enregistrer/ }).click()
  await page.getByText(/Séance enregistrée/).waitFor()
  await shot(page, '07-accueil-apres-seance', false)

  // Import du jeu de démonstration → doit déclencher le level up
  await page.getByRole('link', { name: 'Réglages' }).click()
  await shot(page, '08-reglages')
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: /Importer une/ }).click()])
  await chooser.setFiles(backupPath)
  await page.getByRole('button', { name: 'Importer', exact: true }).click()
  await page.getByRole('alertdialog').waitFor({ timeout: 5000 })
  await shot(page, '09-level-up', false)
  await page.getByRole('button', { name: 'Continuer' }).click()
  await page.getByRole('link', { name: 'Accueil', exact: true }).click()
  await shot(page, '10-accueil', false)

  await page.getByRole('link', { name: 'Objectifs', exact: true }).click()
  await shot(page, '11-objectifs')
  await page.getByRole('link', { name: 'Historique', exact: true }).click()
  await page.locator('.recharts-surface').first().waitFor()
  await shot(page, '12-historique')
  await page.getByRole('link', { name: /Modifier la séance/ }).first().click()
  await shot(page, '13-modifier-seance', false)
  await page.getByRole('link', { name: 'Historique', exact: true }).click()
  await page.getByRole('button', { name: /Ajouter une pesée/ }).click()
  await shot(page, '14-pesee', false)
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: 'Accueil', exact: true }).click()

  // Focus visible : tabulation sur l'accueil
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await shot(page, '15-focus-visible', false)

  // Hors ligne : le service worker doit servir l'app
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await page.waitForTimeout(500)
  await ctx.setOffline(true)
  await page.reload()
  const offlineOk = await page.getByText('Salut Alex').waitFor({ timeout: 5000 }).then(() => true, () => false)
  await page.getByRole('link', { name: 'Historique', exact: true }).click()
  const offlineHistory = await page.locator('.recharts-surface').first().waitFor({ timeout: 5000 }).then(() => true, () => false)
  await shot(page, '16-hors-ligne', false)
  await ctx.setOffline(false)

  report.push({ offlineOk, offlineHistory, errors })
} finally {
  await browser.close()
  stop()
}
console.log(JSON.stringify(report, null, 1))
