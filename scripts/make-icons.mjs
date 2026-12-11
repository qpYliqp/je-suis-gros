// Génère les icônes PNG de la PWA à partir de public/favicon.svg (via le Chromium de Playwright)
import { createRequire } from 'node:module'
// Playwright est préinstallé globalement (NODE_PATH) : require() le trouve, pas import
const { chromium } = createRequire(import.meta.url)('playwright')
import { readFileSync } from 'node:fs'
const svg = readFileSync('public/favicon.svg', 'utf8')
const browser = await chromium.launch()
const page = await browser.newPage()
async function render(file, size, maskable = false) {
  await page.setViewportSize({ width: size, height: size })
  const inner = maskable
    ? `<div style="width:${size}px;height:${size}px;background:#1F2937;display:flex;align-items:center;justify-content:center"><div style="width:${size * 0.7}px;height:${size * 0.7}px">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div></div>`
    : `<div style="width:${size}px;height:${size}px">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div>`
  await page.setContent(`<html><body style="margin:0;background:transparent">${inner}</body></html>`)
  await page.screenshot({ path: `public/${file}`, omitBackground: !maskable })
}
await render('pwa-192.png', 192)
await render('pwa-512.png', 512)
await render('pwa-maskable-512.png', 512, true)
await render('apple-touch-icon.png', 180, true)
await browser.close()
console.log('Icônes générées')
