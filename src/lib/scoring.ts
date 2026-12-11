/**
 * Calcul des 4 jauges, du score global et des paliers.
 * Toutes les formules sont documentées dans docs/scoring.md : garder les deux synchronisés.
 */
import { addDays, daysBetween, inLastDays, weekStart } from './dates'
import type { Day, Profile, Session, WeighIn } from './types'

export const SCORING = {
  /** Fenêtre (jours) pour retenir les meilleures performances récentes */
  bestWindow: 42,
  endurance: { bestTarget: 90, volumeWindow: 14, volumeTarget: 400 },
  force: { pushupsTarget: 30, squatsTarget: 50, volumeWindow: 14, volumeTarget: 180 },
  regularite: { window: 28, activeDaysTarget: 16, streakTarget: 12 },
  forme: { load7Target: 250, load28Target: 1000 },
  poids: { coefficient: 0.2, maxLossPct: 5, maxLossPctPerWeek: 0.75 },
} as const

const clamp01 = (x: number) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0)
const pct = (x: number) => Math.round(clamp01(x) * 100)

export interface Gauges {
  endurance: number
  force: number
  regularite: number
  forme: number
}

export interface ScoreResult {
  gauges: Gauges
  /** null si aucune pesée */
  weightScore: number | null
  global: number
}

/** Charge d'une séance = durée × facteur d'intensité (0,75 à 1,75) */
export function sessionLoad(s: Pick<Session, 'duration' | 'intensity'>): number {
  return s.duration * (0.5 + 0.25 * s.intensity)
}

const upTo = (sessions: Session[], ref: Day) => sessions.filter((s) => s.date <= ref)
const isCardio = (s: Session) => s.type === 'cardio' || s.type === 'marche'

export function bestRecent(profile: Profile, sessions: Session[], ref: Day) {
  const recent = upTo(sessions, ref).filter((s) => inLastDays(s.date, ref, SCORING.bestWindow))
  return {
    pushups: Math.max(profile.baseline.pushups, ...recent.map((s) => s.pushups ?? 0)),
    squats: Math.max(profile.baseline.squats, ...recent.map((s) => s.squats ?? 0)),
    continuous: Math.max(profile.baseline.walkMinutes, ...recent.filter(isCardio).map((s) => s.duration)),
  }
}

/** Meilleures valeurs de tous les temps (pour les objectifs longs et les badges) */
export function bestEver(profile: Profile, sessions: Session[], ref: Day) {
  const all = upTo(sessions, ref)
  return {
    pushups: Math.max(profile.baseline.pushups, ...all.map((s) => s.pushups ?? 0)),
    squats: Math.max(profile.baseline.squats, ...all.map((s) => s.squats ?? 0)),
    continuous: Math.max(profile.baseline.walkMinutes, ...all.filter(isCardio).map((s) => s.duration)),
  }
}

/** Ensemble des semaines (lundi) contenant au moins une séance */
export function activeWeeks(sessions: Session[], ref: Day): Set<Day> {
  return new Set(upTo(sessions, ref).map((s) => weekStart(s.date)))
}

/**
 * Série de semaines actives consécutives à la date `ref`.
 * La semaine en cours compte si elle est active ; sinon la série n'est pas encore cassée
 * et on compte à partir de la semaine précédente.
 */
export function currentStreak(sessions: Session[], ref: Day): number {
  const weeks = activeWeeks(sessions, ref)
  let w = weekStart(ref)
  if (!weeks.has(w)) w = addDays(w, -7)
  let n = 0
  while (weeks.has(w)) {
    n++
    w = addDays(w, -7)
  }
  return n
}

/** Plus longue série de semaines actives jamais réalisée */
export function bestStreak(sessions: Session[], ref: Day): number {
  const weeks = [...activeWeeks(sessions, ref)].sort()
  let best = 0
  let run = 0
  let prev: Day | null = null
  for (const w of weeks) {
    run = prev && daysBetween(prev, w) === 7 ? run + 1 : 1
    best = Math.max(best, run)
    prev = w
  }
  return best
}

export function computeGauges(profile: Profile, sessions: Session[], ref: Day): Gauges {
  const all = upTo(sessions, ref)
  const best = bestRecent(profile, sessions, ref)
  const E = SCORING.endurance
  const F = SCORING.force
  const R = SCORING.regularite
  const P = SCORING.forme

  const cardioMinutes = all.filter((s) => isCardio(s) && inLastDays(s.date, ref, E.volumeWindow)).reduce((t, s) => t + s.duration, 0)
  const endurance = 0.5 * clamp01(best.continuous / E.bestTarget) + 0.5 * clamp01(cardioMinutes / E.volumeTarget)

  const renfoMinutes = all.filter((s) => s.type === 'renfo' && inLastDays(s.date, ref, F.volumeWindow)).reduce((t, s) => t + s.duration, 0)
  const force =
    0.35 * clamp01(best.pushups / F.pushupsTarget) + 0.35 * clamp01(best.squats / F.squatsTarget) + 0.3 * clamp01(renfoMinutes / F.volumeTarget)

  const activeDays = new Set(all.filter((s) => inLastDays(s.date, ref, R.window)).map((s) => s.date)).size
  const regularite = 0.7 * clamp01(activeDays / R.activeDaysTarget) + 0.3 * clamp01(currentStreak(sessions, ref) / R.streakTarget)

  const load = (n: number) => all.filter((s) => inLastDays(s.date, ref, n)).reduce((t, s) => t + sessionLoad(s), 0)
  const forme = 0.6 * clamp01(load(7) / P.load7Target) + 0.4 * clamp01(load(28) / P.load28Target)

  return { endurance: pct(endurance), force: pct(force), regularite: pct(regularite), forme: pct(forme) }
}

/**
 * Score de pesée (0-100) ou null sans pesée.
 * - 50 pts : suivi (pesée dans les 14 derniers jours = 50, dans les 42 = 25)
 * - 50 pts : perte progressive, plafonnée à 5 % ET à 0,75 %/semaine depuis le départ.
 *   Une perte plus rapide ne rapporte rien de plus ; une prise de poids ne retire rien.
 */
export function computeWeightScore(profile: Profile, weights: WeighIn[], ref: Day): number | null {
  const ws = weights.filter((w) => w.date <= ref).sort((a, b) => a.date.localeCompare(b.date))
  if (ws.length === 0) return null
  const latest = ws[ws.length - 1]
  const refWeight = profile.startWeight ?? ws[0].weight
  const refDate = profile.startWeight ? profile.createdAt : ws[0].date
  const age = daysBetween(latest.date, ref)
  const tracking = age < 14 ? 50 : age < 42 ? 25 : 0
  const P = SCORING.poids
  const lossPct = Math.max(0, ((refWeight - latest.weight) / refWeight) * 100)
  const weeks = Math.max(1, daysBetween(refDate, latest.date) / 7)
  const counted = Math.min(lossPct, P.maxLossPctPerWeek * weeks, P.maxLossPct)
  const progress = (counted / P.maxLossPct) * 50
  return Math.round(tracking + progress)
}

export function computeScore(profile: Profile, sessions: Session[], weights: WeighIn[], ref: Day): ScoreResult {
  const gauges = computeGauges(profile, sessions, ref)
  const base = (gauges.endurance + gauges.force + gauges.regularite + gauges.forme) / 4
  const weightScore = computeWeightScore(profile, weights, ref)
  const c = SCORING.poids.coefficient
  const global = weightScore === null ? base : (1 - c) * base + c * weightScore
  return { gauges, weightScore, global: Math.round(global) }
}

// ---------- Paliers ----------

export interface Tier {
  index: number
  name: string
  tagline: string
  min: number
}

export const TIERS: Tier[] = [
  { index: 0, name: 'Recrue', tagline: 'Le canapé te regarde partir. Il est jaloux.', min: 0 },
  { index: 1, name: 'En route', tagline: 'Les escaliers commencent à te craindre.', min: 20 },
  { index: 2, name: 'Solide', tagline: 'Tu ne cherches plus l’ascenseur.', min: 40 },
  { index: 3, name: 'Athlète', tagline: 'Tes baskets ont des courbatures.', min: 60 },
  { index: 4, name: 'Machine', tagline: 'Tu es devenu le boss de fin de niveau.', min: 80 },
]

export function tierFor(score: number): Tier {
  let t = TIERS[0]
  for (const tier of TIERS) if (score >= tier.min) t = tier
  return t
}

export function nextTier(score: number): Tier | null {
  return TIERS.find((t) => t.min > score) ?? null
}

// ---------- Historique ----------

export interface ScorePoint extends Gauges {
  date: Day
  global: number
}

/** Score à la fin de chaque semaine depuis le début (max `maxWeeks`), plus aujourd'hui */
export function scoreHistory(profile: Profile, sessions: Session[], weights: WeighIn[], ref: Day, maxWeeks = 12): ScorePoint[] {
  const points: ScorePoint[] = []
  const firstDay = [profile.createdAt, ...sessions.map((s) => s.date)].sort()[0]
  let end = addDays(weekStart(ref), -1) // dimanche dernier
  const ends: Day[] = []
  while (end >= firstDay && ends.length < maxWeeks) {
    ends.unshift(end)
    end = addDays(end, -7)
  }
  for (const d of [...ends, ref]) {
    const r = computeScore(profile, sessions, weights, d)
    points.push({ date: d, global: r.global, ...r.gauges })
  }
  return points
}
