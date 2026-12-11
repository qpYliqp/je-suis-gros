import {
  Calendar,
  Dumbbell,
  Flame,
  Footprints,
  HeartPulse,
  Medal,
  Repeat,
  Rocket,
  Shapes,
  Star,
  Timer,
  Trophy,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import type { BadgeDef } from '../lib/badges'
import type { SessionType } from '../lib/types'

export const TYPE_ICONS: Record<SessionType, LucideIcon> = {
  cardio: HeartPulse,
  renfo: Dumbbell,
  marche: Footprints,
  autre: Shapes,
}

export const BADGE_ICONS: Record<BadgeDef['icon'], LucideIcon> = {
  footprints: Footprints,
  rocket: Rocket,
  repeat: Repeat,
  flame: Flame,
  calendar: Calendar,
  timer: Timer,
  medal: Medal,
  dumbbell: Dumbbell,
  zap: Zap,
  shapes: Shapes,
  trophy: Trophy,
  star: Star,
}
