import type { Profile, Session } from './types'

export const profile = (over: Partial<Profile> = {}): Profile => ({
  id: 'me',
  name: 'Alex',
  createdAt: '2026-11-02',
  baseline: { pushups: 6, squats: 20, walkMinutes: 15 },
  ...over,
})

let n = 0
export const session = (date: string, over: Partial<Session> = {}): Session => ({
  id: ++n,
  date,
  type: 'cardio',
  duration: 30,
  intensity: 3,
  ...over,
})
