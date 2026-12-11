import { bestEver, currentStreak } from './scoring'
import { weekStart } from './dates'
import type { Day, Profile, Session, Settings } from './types'

export interface Goal {
  id: string
  label: string
  current: number
  target: number
  unit: string
  /** 0 à 100 */
  percent: number
}

const clampPct = (x: number) => Math.round(Math.min(1, Math.max(0, Number.isFinite(x) ? x : 0)) * 100)

export function weeklyGoals(sessions: Session[], settings: Settings, ref: Day): Goal[] {
  const ws = weekStart(ref)
  const week = sessions.filter((s) => s.date >= ws && s.date <= ref)
  const count = week.length
  const minutes = week.reduce((t, s) => t + s.duration, 0)
  return [
    { id: 'week-sessions', label: 'Séances', current: count, target: settings.weeklySessions, unit: '', percent: clampPct(count / settings.weeklySessions) },
    { id: 'week-minutes', label: 'Minutes actives', current: minutes, target: settings.weeklyMinutes, unit: 'min', percent: clampPct(minutes / settings.weeklyMinutes) },
  ]
}

/** Progression de `start` vers `target` (0 % au départ, 100 % à la cible) */
export function progressPct(start: number, current: number, target: number): number {
  if (target <= start) return current >= target ? 100 : 0
  return clampPct((current - start) / (target - start))
}

export const longTargets = {
  pushups: (b: number) => Math.max(b * 2, 5),
  squats: (b: number) => Math.max(Math.round(b * 1.5), b + 5),
  continuous: (b: number) => Math.max(b * 2, 30),
  streak: 8,
}

export function longGoals(profile: Profile, sessions: Session[], ref: Day): Goal[] {
  const b = profile.baseline
  const best = bestEver(profile, sessions, ref)
  const tp = longTargets.pushups(b.pushups)
  const ts = longTargets.squats(b.squats)
  const tc = longTargets.continuous(b.walkMinutes)
  const streak = currentStreak(sessions, ref)
  return [
    { id: 'long-pushups', label: `Doubler mes pompes (${b.pushups} → ${tp})`, current: best.pushups, target: tp, unit: '', percent: progressPct(b.pushups, best.pushups, tp) },
    { id: 'long-squats', label: `Squats +50 % (${b.squats} → ${ts})`, current: best.squats, target: ts, unit: '', percent: progressPct(b.squats, best.squats, ts) },
    { id: 'long-continuous', label: `Bouger ${tc} min d’affilée`, current: best.continuous, target: tc, unit: 'min', percent: progressPct(b.walkMinutes, best.continuous, tc) },
    { id: 'long-streak', label: `${longTargets.streak} semaines actives d’affilée`, current: streak, target: longTargets.streak, unit: 'sem.', percent: progressPct(0, streak, longTargets.streak) },
  ]
}
