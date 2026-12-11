import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { db, exportBackup, resetAll, restoreBackup, setMeta } from './db'
import { parseBackup } from './lib/backup'

describe('base locale (IndexedDB)', () => {
  it('export → import aller-retour', async () => {
    await resetAll()
    await db.profile.put({ id: 'me', name: 'Alex', createdAt: '2026-12-01', baseline: { pushups: 5, squats: 20, walkMinutes: 15 } })
    await db.sessions.add({ date: '2026-12-02', type: 'cardio', duration: 30, intensity: 3 })
    await db.weights.add({ date: '2026-12-02', weight: 99 })
    await setMeta('settings', { weeklySessions: 4, weeklyMinutes: 100 })
    await setMeta('lastTier', 1)

    const json = JSON.parse(JSON.stringify(await exportBackup()))
    await resetAll()
    expect(await db.sessions.count()).toBe(0)

    await restoreBackup(parseBackup(json))
    expect((await db.profile.get('me'))?.name).toBe('Alex')
    expect(await db.sessions.count()).toBe(1)
    expect(await db.weights.count()).toBe(1)
    expect((await db.meta.get('settings'))?.value).toEqual({ weeklySessions: 4, weeklyMinutes: 100 })
    expect((await db.meta.get('lastTier'))?.value).toBe(1)
  })
})
