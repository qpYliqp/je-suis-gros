export type SessionType = 'cardio' | 'renfo' | 'marche' | 'autre'
export type Intensity = 1 | 2 | 3 | 4 | 5

/** Date locale au format AAAA-MM-JJ */
export type Day = string

export interface Baseline {
  /** Pompes max d'affilée */
  pushups: number
  /** Squats max en 1 minute */
  squats: number
  /** Marche/course la plus longue, en minutes */
  walkMinutes: number
}

export interface Profile {
  id: 'me'
  name: string
  startWeight?: number
  startWaist?: number
  baseline: Baseline
  createdAt: Day
}

export interface Session {
  id?: number
  date: Day
  type: SessionType
  /** minutes */
  duration: number
  intensity: Intensity
  pushups?: number
  squats?: number
  createdAt?: number
}

export interface WeighIn {
  id?: number
  date: Day
  weight: number
  waist?: number
}

export interface Settings {
  weeklySessions: number
  weeklyMinutes: number
}

export const DEFAULT_SETTINGS: Settings = { weeklySessions: 3, weeklyMinutes: 90 }

export const SESSION_TYPES: SessionType[] = ['cardio', 'renfo', 'marche', 'autre']
export const SESSION_LABELS: Record<SessionType, string> = {
  cardio: 'Cardio',
  renfo: 'Renfo',
  marche: 'Marche',
  autre: 'Autre',
}
