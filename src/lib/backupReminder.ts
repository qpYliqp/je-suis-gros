import { daysBetween } from './dates'
import type { Day } from './types'

export interface LastBackup {
  day: Day
  /** Nombre de séances + pesées au moment de la sauvegarde */
  items: number
}

export const REMINDER = { firstAfterSessions: 3, everyDays: 7 } as const

/**
 * Faut-il rappeler de sauvegarder ?
 * - jamais sauvegardé : dès 3 séances enregistrées ;
 * - sinon : s'il y a des nouveautés depuis la dernière sauvegarde et qu'elle date d'au moins 7 jours.
 */
export function backupReminder(last: LastBackup | undefined, items: number, sessions: number, ref: Day) {
  if (!last) {
    return { due: sessions >= REMINDER.firstAfterSessions, daysSince: null as number | null, unsaved: items }
  }
  const daysSince = Math.max(0, daysBetween(last.day, ref))
  const unsaved = Math.max(0, items - last.items)
  return { due: unsaved > 0 && daysSince >= REMINDER.everyDays, daysSince, unsaved }
}
