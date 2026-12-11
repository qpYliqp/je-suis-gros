import { describe, expect, it } from 'vitest'
import { levelFromXp, sessionXp, totalXp, xpToNext } from './xp'
import { session } from './fixtures.test-helpers'

describe('XP', () => {
  it('XP d’une séance', () => {
    expect(sessionXp({ duration: 30, intensity: 3 })).toBe(44) // 40 × 1,1
    expect(sessionXp({ duration: 30, intensity: 3, pushups: 10 })).toBe(49)
    expect(sessionXp({ duration: 0, intensity: 1 })).toBe(9)
  })
  it('la durée est plafonnée à 120 min', () => {
    expect(sessionXp({ duration: 500, intensity: 5 })).toBe(sessionXp({ duration: 120, intensity: 5 }))
  })
  it('plus intense = plus d’XP', () => {
    expect(sessionXp({ duration: 30, intensity: 5 })).toBeGreaterThan(sessionXp({ duration: 30, intensity: 1 }))
  })
  it('total', () => {
    expect(totalXp([session('2026-12-01'), session('2026-12-02')])).toBe(88)
    expect(totalXp([])).toBe(0)
  })
  it('niveaux', () => {
    expect(xpToNext(1)).toBe(100)
    expect(xpToNext(3)).toBe(200)
    expect(levelFromXp(0)).toEqual({ level: 1, current: 0, needed: 100 })
    expect(levelFromXp(99)).toEqual({ level: 1, current: 99, needed: 100 })
    expect(levelFromXp(100)).toEqual({ level: 2, current: 0, needed: 150 })
    expect(levelFromXp(260)).toEqual({ level: 3, current: 10, needed: 200 })
    expect(levelFromXp(-5).level).toBe(1)
  })
})
