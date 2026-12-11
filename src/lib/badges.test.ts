import { describe, expect, it } from 'vitest'
import { BADGES, unlockedBadges } from './badges'
import { profile, session } from './fixtures.test-helpers'
import { addDays } from './dates'

const REF = '2026-12-11'
const ctx = (sessions = [] as ReturnType<typeof session>[], bestTier = 0) => ({ profile: profile(), sessions, ref: REF, bestTier })

describe('badges', () => {
  it('une dizaine de badges aux identifiants uniques', () => {
    expect(BADGES.length).toBeGreaterThanOrEqual(10)
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length)
  })
  it('aucun badge au départ', () => {
    expect(unlockedBadges(ctx()).size).toBe(0)
  })
  it('premier pas, semaine pleine, heure de vol', () => {
    const u = unlockedBadges(ctx([session('2026-12-08'), session('2026-12-09'), session('2026-12-10', { duration: 60 })]))
    expect(u.has('first')).toBe(true)
    expect(u.has('full-week')).toBe(true)
    expect(u.has('hour')).toBe(true)
    expect(u.has('five')).toBe(false)
  })
  it('séries', () => {
    const s = Array.from({ length: 8 }, (_, i) => session(addDays(REF, -7 * i)))
    const u = unlockedBadges(ctx(s))
    expect(u.has('streak3')).toBe(true)
    expect(u.has('streak8')).toBe(true)
  })
  it('pompes doublées et squats +50 %', () => {
    const u = unlockedBadges(ctx([session('2026-12-10', { type: 'renfo', pushups: 12, squats: 30 })]))
    expect(u.has('pushups-x2')).toBe(true)
    expect(u.has('squats-150')).toBe(true)
  })
  it('polyvalent, mille minutes, palier', () => {
    const s = (['cardio', 'renfo', 'marche', 'autre'] as const).map((t) => session('2026-12-01', { type: t, duration: 250 }))
    const u = unlockedBadges(ctx(s, 2))
    expect(u.has('all-types')).toBe(true)
    expect(u.has('thousand')).toBe(true)
    expect(u.has('tier-solide')).toBe(true)
  })
})
