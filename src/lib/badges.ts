import { bestEver, bestStreak } from './scoring'
import { weekStart } from './dates'
import type { Day, Profile, Session } from './types'

export interface BadgeContext {
  profile: Profile
  sessions: Session[]
  ref: Day
  /** Meilleur palier atteint (index 0-4) */
  bestTier: number
}

export interface BadgeDef {
  id: string
  name: string
  description: string
  icon: 'footprints' | 'rocket' | 'repeat' | 'flame' | 'calendar' | 'timer' | 'medal' | 'dumbbell' | 'zap' | 'shapes' | 'trophy' | 'star'
  check: (c: BadgeContext) => boolean
}

const count = (c: BadgeContext) => c.sessions.filter((s) => s.date <= c.ref).length
const minutes = (c: BadgeContext) => c.sessions.filter((s) => s.date <= c.ref).reduce((t, s) => t + s.duration, 0)

export const BADGES: BadgeDef[] = [
  { id: 'first', name: 'Premier pas', description: 'Enregistrer ta première séance', icon: 'footprints', check: (c) => count(c) >= 1 },
  { id: 'five', name: 'Lancé', description: '5 séances enregistrées', icon: 'rocket', check: (c) => count(c) >= 5 },
  { id: 'twenty', name: 'Habitué', description: '20 séances enregistrées', icon: 'repeat', check: (c) => count(c) >= 20 },
  {
    id: 'full-week',
    name: 'Semaine pleine',
    description: '3 séances dans la même semaine',
    icon: 'calendar',
    check: (c) => {
      const per = new Map<Day, number>()
      for (const s of c.sessions) if (s.date <= c.ref) per.set(weekStart(s.date), (per.get(weekStart(s.date)) ?? 0) + 1)
      return [...per.values()].some((n) => n >= 3)
    },
  },
  { id: 'streak3', name: 'Trois à la suite', description: '3 semaines actives d’affilée', icon: 'flame', check: (c) => bestStreak(c.sessions, c.ref) >= 3 },
  { id: 'streak8', name: 'Inarrêtable', description: '8 semaines actives d’affilée', icon: 'zap', check: (c) => bestStreak(c.sessions, c.ref) >= 8 },
  { id: 'hour', name: 'Heure de vol', description: 'Une séance de 60 minutes ou plus', icon: 'timer', check: (c) => c.sessions.some((s) => s.date <= c.ref && s.duration >= 60) },
  { id: 'thousand', name: 'Mille minutes', description: '1 000 minutes d’activité au total', icon: 'medal', check: (c) => minutes(c) >= 1000 },
  {
    id: 'pushups-x2',
    name: 'Bras de fer',
    description: 'Doubler tes pompes de départ',
    icon: 'dumbbell',
    check: (c) => {
      const b = c.profile.baseline.pushups
      return bestEver(c.profile, c.sessions, c.ref).pushups >= Math.max(b * 2, 5)
    },
  },
  {
    id: 'squats-150',
    name: 'Cuisses d’acier',
    description: 'Améliorer tes squats de 50 %',
    icon: 'star',
    check: (c) => {
      const b = c.profile.baseline.squats
      return bestEver(c.profile, c.sessions, c.ref).squats >= Math.max(Math.round(b * 1.5), b + 5)
    },
  },
  {
    id: 'all-types',
    name: 'Polyvalent',
    description: 'Essayer les 4 types de séance',
    icon: 'shapes',
    check: (c) => new Set(c.sessions.filter((s) => s.date <= c.ref).map((s) => s.type)).size >= 4,
  },
  { id: 'tier-solide', name: 'Solide', description: 'Atteindre le palier Solide', icon: 'trophy', check: (c) => c.bestTier >= 2 },
]

export function unlockedBadges(c: BadgeContext): Set<string> {
  return new Set(BADGES.filter((b) => b.check(c)).map((b) => b.id))
}
