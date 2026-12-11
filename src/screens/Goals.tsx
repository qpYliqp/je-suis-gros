import { Lock, SlidersHorizontal } from 'lucide-react'
import type { Game } from '../hooks/useGame'
import type { Goal } from '../lib/goals'
import { BADGES } from '../lib/badges'
import { hrefs } from '../router'
import { BADGE_ICONS } from '../components/icons'
import { Card, ProgressBar, ScreenTitle, SectionTitle, cx } from '../components/ui'

function GoalRow({ goal }: { goal: Goal }) {
  return (
    <Card className="py-3">
      <div className="flex items-baseline justify-between gap-3">
        <span className="min-w-0">{goal.label}</span>
        <span className="shrink-0 font-display text-[26px] leading-none font-extrabold">
          {goal.percent}
          <span className="text-lg">%</span>
        </span>
      </div>
      <p className="mb-2 text-sm text-muted">
        {goal.current} / {goal.target} {goal.unit}
      </p>
      <ProgressBar value={goal.percent} label={goal.label} size="sm" />
    </Card>
  )
}

export function Goals({ game }: { game: Game }) {
  const unlocked = game.badges
  return (
    <div className="flex flex-col gap-3">
      <ScreenTitle
        right={
          <a href={hrefs.settings} aria-label="Modifier mes objectifs" className="inline-flex size-11 items-center justify-center rounded-lg bg-card-2">
            <SlidersHorizontal aria-hidden />
          </a>
        }
      >
        Objectifs
      </ScreenTitle>

      <SectionTitle>Cette semaine</SectionTitle>
      {game.weekly.map((g) => (
        <GoalRow key={g.id} goal={g} />
      ))}

      <SectionTitle>Long terme</SectionTitle>
      {game.long.map((g) => (
        <GoalRow key={g.id} goal={g} />
      ))}

      <SectionTitle>
        Badges · {unlocked.size}/{BADGES.length}
      </SectionTitle>
      <ul className="grid grid-cols-2 gap-2">
        {BADGES.map((b) => {
          const Icon = BADGE_ICONS[b.icon]
          const on = unlocked.has(b.id)
          return (
            <li key={b.id} className={cx('flex min-h-[132px] flex-col items-center gap-1 rounded-xl p-2 text-center', on ? 'bg-card-2' : 'bg-card')}>
              <span className={cx('relative flex size-11 items-center justify-center rounded-lg', on ? 'bg-primary text-on-primary' : 'bg-track text-muted')}>
                <Icon aria-hidden size={24} />
                {!on && <Lock aria-hidden size={14} className="absolute -right-1 -bottom-1 rounded-sm bg-card p-px" />}
              </span>
              <span className="font-display text-[19px] leading-tight font-bold">{b.name}</span>
              <span className="text-sm leading-tight text-muted">{b.description}</span>
              <span className="sr-only">{on ? 'débloqué' : 'verrouillé'}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
