import { SESSION_TYPES, type Profile, type Session, type Settings, type WeighIn } from './types'

export const BACKUP_APP = 'je-suis-gros'
export const BACKUP_VERSION = 1

export interface Backup {
  app: typeof BACKUP_APP
  version: number
  exportedAt: string
  profile: Profile | null
  sessions: Session[]
  weights: WeighIn[]
  settings: Settings | null
  meta: Record<string, unknown>
}

const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0
const optNum = (v: unknown) => v === undefined || v === null || isNum(v)

export class BackupError extends Error {}

/** Valide un objet importé et le normalise. Lève BackupError si le fichier est invalide. */
export function parseBackup(raw: unknown): Backup {
  if (!raw || typeof raw !== 'object') throw new BackupError('Fichier vide ou illisible.')
  const o = raw as Record<string, unknown>
  if (o.app !== BACKUP_APP) throw new BackupError('Ce fichier ne vient pas de cette application.')
  if (typeof o.version !== 'number' || o.version > BACKUP_VERSION) throw new BackupError('Version de sauvegarde non prise en charge.')
  if (!Array.isArray(o.sessions) || !Array.isArray(o.weights)) throw new BackupError('Sauvegarde incomplète.')

  let profile: Profile | null = null
  if (o.profile) {
    const p = o.profile as Record<string, unknown>
    const b = (p.baseline ?? {}) as Record<string, unknown>
    if (typeof p.name !== 'string' || !isDay(p.createdAt) || !isNum(b.pushups) || !isNum(b.squats) || !isNum(b.walkMinutes))
      throw new BackupError('Profil invalide.')
    if (!optNum(p.startWeight) || !optNum(p.startWaist)) throw new BackupError('Profil invalide.')
    profile = {
      id: 'me',
      name: p.name,
      createdAt: p.createdAt,
      baseline: { pushups: b.pushups, squats: b.squats, walkMinutes: b.walkMinutes },
      ...(isNum(p.startWeight) ? { startWeight: p.startWeight } : {}),
      ...(isNum(p.startWaist) ? { startWaist: p.startWaist } : {}),
    }
  }

  const sessions: Session[] = o.sessions.map((x, i) => {
    const s = x as Record<string, unknown>
    if (!isDay(s.date) || !SESSION_TYPES.includes(s.type as Session['type']) || !isNum(s.duration) || ![1, 2, 3, 4, 5].includes(s.intensity as number))
      throw new BackupError(`Séance n°${i + 1} invalide.`)
    if (!optNum(s.pushups) || !optNum(s.squats)) throw new BackupError(`Séance n°${i + 1} invalide.`)
    return {
      date: s.date,
      type: s.type as Session['type'],
      duration: s.duration,
      intensity: s.intensity as Session['intensity'],
      ...(isNum(s.pushups) ? { pushups: s.pushups } : {}),
      ...(isNum(s.squats) ? { squats: s.squats } : {}),
      createdAt: isNum(s.createdAt) ? s.createdAt : Date.now(),
    }
  })

  const weights: WeighIn[] = o.weights.map((x, i) => {
    const w = x as Record<string, unknown>
    if (!isDay(w.date) || !isNum(w.weight) || !optNum(w.waist)) throw new BackupError(`Pesée n°${i + 1} invalide.`)
    return { date: w.date, weight: w.weight, ...(isNum(w.waist) ? { waist: w.waist } : {}) }
  })

  let settings: Settings | null = null
  if (o.settings) {
    const s = o.settings as Record<string, unknown>
    if (isNum(s.weeklySessions) && isNum(s.weeklyMinutes) && s.weeklySessions > 0 && s.weeklyMinutes > 0)
      settings = { weeklySessions: s.weeklySessions, weeklyMinutes: s.weeklyMinutes }
  }

  const meta = o.meta && typeof o.meta === 'object' ? (o.meta as Record<string, unknown>) : {}
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: typeof o.exportedAt === 'string' ? o.exportedAt : '', profile, sessions, weights, settings, meta }
}
