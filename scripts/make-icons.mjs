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

// Sources pour @capacitor/assets (icônes et écran de démarrage de l'APK)
{
  const { mkdirSync } = await import('node:fs')
  mkdirSync('assets', { recursive: true })
  const b = await chromium.launch()
  const p = await b.newPage()
  const svgFull = svg.replace('<svg ', '<svg width="100%" height="100%" ')
  // Premier plan sans le fond arrondi, centré dans la zone de sécurité (66 %) de l'icône adaptative
  const fg = svgFull.replace(/<rect width="512" height="512" rx="96" fill="#1F2937"\/>/, '')
  const render = async (file, size, html, transparent) => {
    await p.setViewportSize({ width: size, height: size })
    await p.setContent(`<html><body style="margin:0;background:${transparent ? 'transparent' : '#1F2937'}">${html}</body></html>`)
    await p.screenshot({ path: `assets/${file}`, omitBackground: transparent })
  }
  await render('icon-only.png', 1024, `<div style="width:1024px;height:1024px">${svgFull}</div>`)
  await render('icon-foreground.png', 1024, `<div style="width:1024px;height:1024px;display:flex;align-items:center;justify-content:center"><div style="width:600px;height:600px">${fg}</div></div>`, true)
  await render('icon-background.png', 1024, '', false)
  await render('splash.png', 2732, `<div style="width:2732px;height:2732px;display:flex;align-items:center;justify-content:center"><div style="width:600px;height:600px">${svgFull}</div></div>`)
  await render('splash-dark.png', 2732, `<div style="width:2732px;height:2732px;display:flex;align-items:center;justify-content:center"><div style="width:600px;height:600px">${svgFull}</div></div>`)
  await b.close()
  console.log('Sources Android générées dans assets/')
}
