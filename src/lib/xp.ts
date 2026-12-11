import type { Session } from './types'

/** XP d'une séance : (10 + durée plafonnée à 120 min) × (0,8 + 0,1 × intensité), +5 si des répétitions sont notées */
export function sessionXp(s: Pick<Session, 'duration' | 'intensity' | 'pushups' | 'squats'>): number {
  const base = (10 + Math.min(Math.max(0, s.duration), 120)) * (0.8 + 0.1 * s.intensity)
  const bonus = (s.pushups ?? 0) > 0 || (s.squats ?? 0) > 0 ? 5 : 0
  return Math.round(base) + bonus
}

export function totalXp(sessions: Session[]): number {
  return sessions.reduce((t, s) => t + sessionXp(s), 0)
}

/** XP nécessaire pour passer du niveau n au niveau n+1 */
export function xpToNext(level: number): number {
  return 100 + 50 * (level - 1)
}

export interface LevelInfo {
  level: number
  /** XP accumulée dans le niveau courant */
  current: number
  /** XP nécessaire pour finir le niveau courant */
  needed: number
}

export function levelFromXp(xp: number): LevelInfo {
  let level = 1
  let rest = Math.max(0, xp)
  while (rest >= xpToNext(level)) {
    rest -= xpToNext(level)
    level++
  }
  return { level, current: rest, needed: xpToNext(level) }
}
