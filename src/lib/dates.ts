import type { Day } from './types'

const pad = (n: number) => String(n).padStart(2, '0')

export function toDay(d: Date): Day {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function today(): Day {
  return toDay(new Date())
}

/** Minuit local du jour donné */
export function parseDay(day: Day): Date {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(day: Day, n: number): Day {
  const d = parseDay(day)
  d.setDate(d.getDate() + n)
  return toDay(d)
}

/** Nombre de jours de a à b (b - a), robuste aux changements d'heure */
export function daysBetween(a: Day, b: Day): number {
  const da = parseDay(a)
  const db = parseDay(b)
  return Math.round((Date.UTC(db.getFullYear(), db.getMonth(), db.getDate()) - Date.UTC(da.getFullYear(), da.getMonth(), da.getDate())) / 86400000)
}

/** Lundi de la semaine (ISO) contenant ce jour */
export function weekStart(day: Day): Day {
  const d = parseDay(day)
  const dow = (d.getDay() + 6) % 7 // lundi = 0
  return addDays(day, -dow)
}

/** Vrai si `day` est dans la fenêtre des `n` derniers jours se terminant à `ref` (inclus) */
export function inLastDays(day: Day, ref: Day, n: number): boolean {
  const diff = daysBetween(day, ref)
  return diff >= 0 && diff < n
}

export function formatDayFr(day: Day): string {
  return parseDay(day).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })
}
