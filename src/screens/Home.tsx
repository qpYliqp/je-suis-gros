import { useState } from 'react'
import { Activity, CalendarCheck, Dumbbell, Flame, HeartPulse, Plus, Scale, Settings, ShieldAlert, type LucideIcon } from 'lucide-react'
import { saveBackupFile } from '../backupFile'
import { useToast } from '../hooks/useToast'
import type { Game } from '../hooks/useGame'
import type { Gauges } from '../lib/scoring'
import { hrefs } from '../router'
import { Card, ProgressBar } from '../components/ui'
import { WeighInDialog } from '../components/WeighInDialog'

const GAUGES: { key: keyof Gauges; label: string; hint: string; icon: LucideIcon }[] = [
  { key: 'endurance', label: 'Endurance', hint: 'Durée d’effort et volume cardio', icon: HeartPulse },
  { key: 'force', label: 'Force', hint: 'Pompes, squats et renfo', icon: Dumbbell },
  { key: 'regularite', label: 'Régularité', hint: 'Jours actifs et série', icon: CalendarCheck },
  { key: 'forme', label: 'Forme', hint: 'Charge récente × intensité', icon: Activity },
]

export function Home({ game }: { game: Game }) {
  const [weighIn, setWeighIn] = useState(false)
  const notify = useToast()
  const save = async () => {
    try {
      const r = await saveBackupFile()
      if (r !== 'cancelled') notify(r === 'shared' ? 'Sauvegarde envoyée' : 'Sauvegarde téléchargée')
    } catch {
      notify('Sauvegarde impossible : essaie depuis les Réglages')
    }
  }
  const { profile, tier, score, level, streak, next } = game
  const lastWeight = game.weights.at(-1)?.weight ?? profile.startWeight

  return (
    <div className="flex min-h-full flex-col gap-3">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-muted">Salut {profile.name}</p>
          <p className="font-display text-[28px] leading-tight font-bold">
            Niveau {level.level} · {game.xp} XP
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-primary" aria-label={`Série : ${streak} semaine${streak > 1 ? 's' : ''} active${streak > 1 ? 's' : ''}`}>
            <Flame aria-hidden size={26} />
            <span className="font-display text-[26px] font-bold">{streak} sem.</span>
          </div>
          <a href={hrefs.settings} aria-label="Réglages" className="inline-flex size-11 items-center justify-center rounded-lg bg-card-2 text-fg">
            <Settings aria-hidden />
          </a>
        </div>
      </header>

      <section aria-label="Palier et score" className="flex items-end justify-between gap-3 rounded-xl bg-primary p-4 text-on-primary">
        <div className="min-w-0">
          <p className="font-semibold">Palier {tier.index + 1} / 5</p>
          <p className="font-display text-[44px] leading-none font-extrabold uppercase">{tier.name}</p>
          <p className="mt-1 text-[15px] leading-snug font-medium">{tier.tagline}</p>
        </div>
        <div className="text-right">
          <p className="font-display text-[64px] leading-[0.9] font-extrabold">{score.global}</p>
          <p className="text-sm font-semibold">/ 100</p>
        </div>
      </section>

      <div>
        <div className="mb-1 flex justify-between text-sm text-muted">
          <span>XP vers niveau {level.level + 1}</span>
          <span>
            {level.current} / {level.needed}
          </span>
        </div>
        <ProgressBar value={(level.current / level.needed) * 100} tone="success" size="sm" label="Progression d’XP" />
      </div>

      <Card className="flex flex-col gap-4">
        <h2 className="sr-only">Jauges</h2>
        {GAUGES.map(({ key, label, hint, icon: Icon }) => (
          <div key={key} className="grid grid-cols-[28px_1fr_auto] items-center gap-x-2.5 gap-y-1">
            <Icon aria-hidden size={24} className="text-muted" />
            <div className="min-w-0">
              <p className="leading-tight font-semibold">{label}</p>
              <p className="truncate text-sm text-muted">{hint}</p>
            </div>
            <span className="font-display text-[26px] font-bold">{score.gauges[key]}%</span>
            <div className="col-span-3">
              <ProgressBar value={score.gauges[key]} label={label} />
            </div>
          </div>
        ))}
      </Card>

      <Card className="flex items-center justify-between gap-3 py-3">
        {next ? (
          <>
            <span className="text-muted">
              Prochain palier : <strong className="text-fg">{next.name}</strong> à {next.min}
            </span>
            <span className="font-display text-[22px] font-bold text-success">+{next.min - score.global}</span>
          </>
        ) : (
          <span className="text-muted">Palier maximal atteint. Reste une machine.</span>
        )}
      </Card>

      {game.backup.due && (
        <section aria-label="Rappel de sauvegarde" className="flex items-center gap-3 rounded-xl border-2 border-primary bg-card p-3">
          <ShieldAlert aria-hidden className="shrink-0 text-primary" />
          <p className="min-w-0 flex-1 leading-snug">
            {game.backup.daysSince === null ? 'Tes progrès ne sont pas encore sauvegardés.' : `Dernière sauvegarde il y a ${game.backup.daysSince} jours.`}
          </p>
          <button type="button" onClick={() => void save()} className="min-h-11 shrink-0 rounded-lg bg-card-2 px-3 font-semibold">
            Sauvegarder
          </button>
        </section>
      )}

      {/* Une seule action secondaire à la fois, pour garder « Nouvelle séance » visible sans défiler */}
      {!game.backup.due && (
        <button type="button" onClick={() => setWeighIn(true)} className="inline-flex min-h-11 items-center gap-2 self-start rounded-lg px-1 font-semibold text-muted underline-offset-4 hover:underline">
          <Scale aria-hidden size={20} /> Ajouter une pesée (facultatif)
        </button>
      )}

      <div className="flex-1" />
      <a href={hrefs.log} className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-primary font-display text-[22px] font-bold tracking-wide text-on-primary uppercase transition-transform duration-150 active:scale-[0.98]">
        <Plus aria-hidden /> Nouvelle séance
      </a>
      {weighIn && <WeighInDialog open onClose={() => setWeighIn(false)} lastWeight={lastWeight} />}
    </div>
  )
}
