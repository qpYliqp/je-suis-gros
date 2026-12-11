import { describe, expect, it } from 'vitest'
import { backupReminder } from './backupReminder'

const REF = '2026-12-11'

describe('rappel de sauvegarde', () => {
  it('jamais sauvegardé : rappel à partir de 3 séances', () => {
    expect(backupReminder(undefined, 2, 2, REF).due).toBe(false)
    expect(backupReminder(undefined, 4, 3, REF)).toEqual({ due: true, daysSince: null, unsaved: 4 })
  })
  it('sauvegarde récente : pas de rappel', () => {
    expect(backupReminder({ day: '2026-12-08', items: 5 }, 9, 9, REF).due).toBe(false)
  })
  it('sauvegarde ancienne avec des nouveautés : rappel', () => {
    expect(backupReminder({ day: '2026-12-04', items: 5 }, 9, 9, REF)).toEqual({ due: true, daysSince: 7, unsaved: 4 })
  })
  it('sauvegarde ancienne sans nouveauté : pas de rappel', () => {
    expect(backupReminder({ day: '2026-10-01', items: 9 }, 9, 9, REF).due).toBe(false)
  })
})
