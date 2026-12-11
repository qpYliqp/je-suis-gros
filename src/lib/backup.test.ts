import { describe, expect, it } from 'vitest'
import { BackupError, parseBackup } from './backup'
import { profile } from './fixtures.test-helpers'

const valid = {
  app: 'je-suis-gros',
  version: 1,
  exportedAt: '2026-12-11T10:00:00.000Z',
  profile: profile({ startWeight: 98.5 }),
  sessions: [{ id: 3, date: '2026-12-10', type: 'renfo', duration: 30, intensity: 4, pushups: 8 }],
  weights: [{ id: 1, date: '2026-12-10', weight: 98 }],
  settings: { weeklySessions: 4, weeklyMinutes: 120 },
  meta: { lastTier: 1 },
}

describe('sauvegarde', () => {
  it('accepte une sauvegarde valide et retire les id', () => {
    const b = parseBackup(JSON.parse(JSON.stringify(valid)))
    expect(b.profile?.startWeight).toBe(98.5)
    expect(b.sessions[0]).toMatchObject({ date: '2026-12-10', type: 'renfo', pushups: 8 })
    expect(b.sessions[0]).not.toHaveProperty('id')
    expect(b.settings).toEqual({ weeklySessions: 4, weeklyMinutes: 120 })
  })
  it('refuse un autre fichier', () => {
    expect(() => parseBackup({ foo: 1 })).toThrow(BackupError)
    expect(() => parseBackup(null)).toThrow(BackupError)
  })
  it('refuse une séance invalide', () => {
    expect(() => parseBackup({ ...valid, sessions: [{ date: 'hier', type: 'renfo', duration: 30, intensity: 3 }] })).toThrow(/Séance n°1/)
    expect(() => parseBackup({ ...valid, sessions: [{ date: '2026-12-10', type: 'yoga', duration: 30, intensity: 3 }] })).toThrow(BackupError)
    expect(() => parseBackup({ ...valid, sessions: [{ date: '2026-12-10', type: 'renfo', duration: 30, intensity: 9 }] })).toThrow(BackupError)
  })
  it('refuse une version future', () => {
    expect(() => parseBackup({ ...valid, version: 99 })).toThrow(/Version/)
  })
})
