import Dexie, { type Table } from 'dexie'
import type { Profile, Session, Settings, WeighIn } from './lib/types'
import { DEFAULT_SETTINGS } from './lib/types'
import { BACKUP_APP, BACKUP_VERSION, type Backup } from './lib/backup'

export interface MetaRow {
  key: string
  value: unknown
}

class AppDB extends Dexie {
  profile!: Table<Profile, string>
  sessions!: Table<Session, number>
  weights!: Table<WeighIn, number>
  meta!: Table<MetaRow, string>

  constructor() {
    super('je-suis-gros')
    this.version(1).stores({
      profile: 'id',
      sessions: '++id, date, type',
      weights: '++id, date',
      meta: 'key',
    })
  }
}

export const db = new AppDB()

export async function getMeta<T>(key: string, fallback: T): Promise<T> {
  const row = await db.meta.get(key)
  return (row?.value as T) ?? fallback
}

export function setMeta(key: string, value: unknown) {
  return db.meta.put({ key, value })
}

export async function getSettings(): Promise<Settings> {
  return { ...DEFAULT_SETTINGS, ...(await getMeta<Partial<Settings>>('settings', {})) }
}

export async function exportBackup(): Promise<Backup> {
  const [profile, sessions, weights, metaRows] = await Promise.all([db.profile.get('me'), db.sessions.toArray(), db.weights.toArray(), db.meta.toArray()])
  const meta = Object.fromEntries(metaRows.map((r) => [r.key, r.value]))
  const { settings, ...rest } = meta
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    profile: profile ?? null,
    sessions,
    weights,
    settings: (settings as Settings) ?? null,
    meta: rest,
  }
}

/** Remplace toutes les données locales par celles de la sauvegarde (déjà validée) */
export async function restoreBackup(b: Backup) {
  await db.transaction('rw', db.profile, db.sessions, db.weights, db.meta, async () => {
    await Promise.all([db.profile.clear(), db.sessions.clear(), db.weights.clear(), db.meta.clear()])
    if (b.profile) await db.profile.put(b.profile)
    await db.sessions.bulkAdd(b.sessions)
    await db.weights.bulkAdd(b.weights)
    const rows: MetaRow[] = Object.entries(b.meta).map(([key, value]) => ({ key, value }))
    if (b.settings) rows.push({ key: 'settings', value: b.settings })
    await db.meta.bulkPut(rows)
  })
}

export async function resetAll() {
  await db.transaction('rw', db.profile, db.sessions, db.weights, db.meta, async () => {
    await Promise.all([db.profile.clear(), db.sessions.clear(), db.weights.clear(), db.meta.clear()])
  })
}
