import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo } from 'react'
import { db } from '../db'
import { DEFAULT_SETTINGS, type Profile, type Session, type Settings, type WeighIn } from '../lib/types'
import { computeScore, currentStreak, nextTier, scoreHistory, tierFor } from '../lib/scoring'
import { levelFromXp, totalXp } from '../lib/xp'
import { longGoals, weeklyGoals } from '../lib/goals'
import { unlockedBadges } from '../lib/badges'
import { today } from '../lib/dates'
import { backupReminder, type LastBackup } from '../lib/backupReminder'

export interface RawData {
  profile: Profile | null
  sessions: Session[]
  weights: WeighIn[]
  settings: Settings
  meta: Record<string, unknown>
}

export function useRawData(): RawData | undefined {
  return useLiveQuery(async () => {
    const [profile, sessions, weights, metaRows] = await Promise.all([
      db.profile.get('me'),
      db.sessions.orderBy('date').toArray(),
      db.weights.orderBy('date').toArray(),
      db.meta.toArray(),
    ])
    const meta = Object.fromEntries(metaRows.map((r) => [r.key, r.value]))
    const settings = { ...DEFAULT_SETTINGS, ...((meta.settings as Partial<Settings>) ?? {}) }
    return { profile: profile ?? null, sessions, weights, settings, meta }
  }, [])
}

export type Game = ReturnType<typeof computeGame>

export function computeGame(data: RawData & { profile: Profile }, ref = today()) {
  const { profile, sessions, weights, settings, meta } = data
  const score = computeScore(profile, sessions, weights, ref)
  const tier = tierFor(score.global)
  const xp = totalXp(sessions)
  const bestTier = Math.max(tier.index, Number(meta.bestTier ?? 0))
  return {
    ref,
    profile,
    sessions,
    weights,
    settings,
    score,
    tier,
    next: nextTier(score.global),
    xp,
    level: levelFromXp(xp),
    streak: currentStreak(sessions, ref),
    weekly: weeklyGoals(sessions, settings, ref),
    long: longGoals(profile, sessions, ref),
    badges: unlockedBadges({ profile, sessions, ref, bestTier }),
    history: scoreHistory(profile, sessions, weights, ref),
    backup: backupReminder(meta.lastBackup as LastBackup | undefined, sessions.length + weights.length, sessions.length, ref),
  }
}

export function useGame(data: RawData | undefined): Game | null {
  return useMemo(() => (data?.profile ? computeGame({ ...data, profile: data.profile }) : null), [data])
}
