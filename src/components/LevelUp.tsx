import { useEffect, useRef } from 'react'
import { TrendingUp } from 'lucide-react'
import type { Tier } from '../lib/scoring'
import { Button } from './ui'

export function LevelUp({ tier, score, onClose }: { tier: Tier; score: number; onClose: () => void }) {
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    btn.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="levelup-title"
      aria-describedby="levelup-desc"
      className="fixed inset-0 z-50 flex animate-fade flex-col items-center justify-center gap-4 bg-scrim px-6 backdrop-blur-md pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-center"
    >
      <div className="mb-4 flex size-36 animate-pop items-center justify-center rounded-2xl bg-primary text-on-primary">
        <TrendingUp aria-hidden size={72} strokeWidth={2.5} className="-rotate-45" />
      </div>
      <p className="font-semibold tracking-[0.12em] text-muted uppercase">Nouveau palier · {tier.index + 1}/5</p>
      <h2 id="levelup-title" className="animate-rise font-display text-[64px] leading-none font-extrabold text-primary uppercase">
        {tier.name}
      </h2>
      <p id="levelup-desc" className="max-w-[30ch] text-lg text-muted">
        Score global {score}. {tier.tagline}
      </p>
      <Button ref={btn} className="mt-2 max-w-[280px]" onClick={onClose}>
        Continuer
      </Button>
    </div>
  )
}
