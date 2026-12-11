import { describe, expect, it } from 'vitest'
import { longGoals, longTargets, progressPct, weeklyGoals } from './goals'
import { profile, session } from './fixtures.test-helpers'

const REF = '2026-12-11'

describe('objectifs hebdomadaires', () => {
  it('compte seulement la semaine en cours (lundi → aujourd’hui)', () => {
    const s = [session('2026-12-06', { duration: 60 }), session('2026-12-07', { duration: 30 }), session('2026-12-10', { duration: 45 })]
    const [count, minutes] = weeklyGoals(s, { weeklySessions: 3, weeklyMinutes: 90 }, REF)
    expect(count.current).toBe(2)
    expect(count.percent).toBe(67)
    expect(minutes.current).toBe(75)
    expect(minutes.percent).toBe(83)
  })
  it('plafonné à 100 %', () => {
    const s = Array.from({ length: 5 }, () => session('2026-12-08', { duration: 60 }))
    const goals = weeklyGoals(s, { weeklySessions: 3, weeklyMinutes: 90 }, REF)
    expect(goals.every((g) => g.percent === 100)).toBe(true)
  })
})

describe('objectifs longs', () => {
  it('progressPct part de la référence', () => {
    expect(progressPct(6, 6, 12)).toBe(0)
    expect(progressPct(6, 9, 12)).toBe(50)
    expect(progressPct(6, 20, 12)).toBe(100)
    expect(progressPct(6, 3, 12)).toBe(0)
    expect(progressPct(10, 10, 10)).toBe(100)
  })
  it('cibles', () => {
    expect(longTargets.pushups(6)).toBe(12)
    expect(longTargets.pushups(0)).toBe(5)
    expect(longTargets.squats(20)).toBe(30)
    expect(longTargets.squats(4)).toBe(9)
    expect(longTargets.continuous(15)).toBe(30)
    expect(longTargets.continuous(40)).toBe(80)
  })
  it('calcule les % avec les meilleures performances', () => {
    const s = [session('2026-12-01', { type: 'renfo', pushups: 9, squats: 25 }), session('2026-12-08', { type: 'marche', duration: 25 })]
    const g = Object.fromEntries(longGoals(profile(), s, REF).map((x) => [x.id, x.percent]))
    expect(g['long-pushups']).toBe(50) // 6 → 12, meilleur 9
    expect(g['long-squats']).toBe(50) // 20 → 30, meilleur 25
    expect(g['long-continuous']).toBe(67) // 15 → 30, meilleur 25
    expect(g['long-streak']).toBe(25) // 2 semaines / 8
  })
})
