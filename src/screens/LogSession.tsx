import { useEffect, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { db } from '../db'
import type { Game } from '../hooks/useGame'
import { useToast } from '../hooks/useToast'
import { today } from '../lib/dates'
import { sessionXp } from '../lib/xp'
import { SESSION_LABELS, SESSION_TYPES, type Intensity, type Session, type SessionType } from '../lib/types'
import { hrefs, navigate } from '../router'
import { TYPE_ICONS } from '../components/icons'
import { Button, NumberStepper, ScreenTitle, SectionTitle, TextField, cx } from '../components/ui'

const INTENSITY_HINT: Record<Intensity, string> = {
  1: 'Tranquille',
  2: 'Facile',
  3: 'Modéré',
  4: 'Dur',
  5: 'À fond',
}

/** Valeurs par défaut : celles de la dernière séance du même type, sinon 30 min / intensité 3 */
function defaultsFor(sessions: Session[], type: SessionType) {
  const last = [...sessions].reverse().find((s) => s.type === type)
  return { duration: last?.duration ?? 30, intensity: last?.intensity ?? 3 }
}

export function LogSession({ game, editId }: { game: Game; editId?: number }) {
  const notify = useToast()
  const editing = editId !== undefined ? game.sessions.find((s) => s.id === editId) : undefined
  const lastType = game.sessions.at(-1)?.type ?? 'cardio'
  const initial = editing ?? { type: lastType, ...defaultsFor(game.sessions, lastType), date: today() }

  const [type, setType] = useState<SessionType>(initial.type)
  const [duration, setDuration] = useState(initial.duration)
  const [intensity, setIntensity] = useState<Intensity>(initial.intensity)
  const [date, setDate] = useState(initial.date)
  const [pushups, setPushups] = useState(editing?.pushups ? String(editing.pushups) : '')
  const [squats, setSquats] = useState(editing?.squats ? String(editing.squats) : '')
  const [details, setDetails] = useState(Boolean(editing?.pushups || editing?.squats))

  useEffect(() => {
    if (editId !== undefined && !editing) navigate(hrefs.history)
  }, [editId, editing])

  const pickType = (t: SessionType) => {
    setType(t)
    if (!editing) {
      const d = defaultsFor(game.sessions, t)
      setDuration(d.duration)
      setIntensity(d.intensity)
    }
  }

  const reps = (s: string) => {
    const n = Math.round(Number(s))
    return Number.isFinite(n) && n > 0 ? n : undefined
  }
  const draft: Session = {
    date,
    type,
    duration: Math.max(1, duration),
    intensity,
    ...(reps(pushups) ? { pushups: reps(pushups) } : {}),
    ...(reps(squats) ? { squats: reps(squats) } : {}),
  }
  const xp = sessionXp(draft)

  const save = async () => {
    if (editing?.id !== undefined) {
      await db.sessions.put({ ...draft, id: editing.id, createdAt: editing.createdAt })
      notify('Séance modifiée')
      navigate(hrefs.history)
    } else {
      await db.sessions.add({ ...draft, createdAt: Date.now() })
      notify(`Séance enregistrée · +${xp} XP`)
      navigate(hrefs.home)
    }
  }

  return (
    <div className="flex min-h-full flex-col gap-4">
      <ScreenTitle>{editing ? 'Modifier la séance' : 'Nouvelle séance'}</ScreenTitle>

      <fieldset>
        <legend className="mb-2">
          <SectionTitle as="h3">Type</SectionTitle>
        </legend>
        <div className="grid grid-cols-2 gap-2.5">
          {SESSION_TYPES.map((t) => {
            const Icon = TYPE_ICONS[t]
            const on = t === type
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => pickType(t)}
                className={cx(
                  'flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-xl border-[3px] font-display text-xl font-bold uppercase transition-colors duration-150',
                  on ? 'border-primary bg-card-2 text-fg' : 'border-transparent bg-card text-muted',
                )}
              >
                <Icon aria-hidden size={26} className={on ? 'text-primary' : undefined} />
                {SESSION_LABELS[t]}
              </button>
            )
          })}
        </div>
      </fieldset>

      <NumberStepper id="log-duration" label="Durée" unit="min" value={duration} onChange={setDuration} step={5} min={1} max={600} />

      <fieldset>
        <legend className="mb-2">
          <SectionTitle as="h3">Intensité ressentie</SectionTitle>
        </legend>
        <div className="grid grid-cols-5 gap-1.5">
          {([1, 2, 3, 4, 5] as Intensity[]).map((i) => (
            <button
              key={i}
              type="button"
              aria-pressed={i === intensity}
              aria-label={`${i} — ${INTENSITY_HINT[i]}`}
              onClick={() => setIntensity(i)}
              className={cx(
                'min-h-12 rounded-lg font-display text-[24px] font-bold transition-colors duration-150',
                i === intensity ? 'bg-primary text-on-primary' : 'bg-card text-fg',
              )}
            >
              {i}
            </button>
          ))}
        </div>
        <p className="mt-1 text-sm text-muted">
          {intensity} = {INTENSITY_HINT[intensity].toLowerCase()} · 1 tranquille, 5 à fond
        </p>
      </fieldset>

      <div className="rounded-xl bg-card">
        <button
          type="button"
          aria-expanded={details}
          aria-controls="log-details"
          onClick={() => setDetails(!details)}
          className="flex min-h-14 w-full items-center justify-between px-4 text-left font-semibold"
        >
          Date, pompes, squats (facultatif)
          <ChevronDown aria-hidden className={cx('transition-transform duration-200', details && 'rotate-180')} />
        </button>
        {details && (
          <div id="log-details" className="flex animate-rise flex-col gap-3 px-4 pb-4">
            <TextField id="log-date" label="Date" type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value || today())} />
            <div className="grid grid-cols-2 gap-3">
              <TextField id="log-pushups" label="Pompes max" inputMode="numeric" value={pushups} onChange={(e) => setPushups(e.target.value.replace(/\D/g, ''))} placeholder="—" />
              <TextField id="log-squats" label="Squats en 1 min" inputMode="numeric" value={squats} onChange={(e) => setSquats(e.target.value.replace(/\D/g, ''))} placeholder="—" />
            </div>
            <p className="text-sm text-muted">Note tes meilleurs essais du jour : ils font monter la jauge Force et les objectifs longs.</p>
          </div>
        )}
      </div>

      <div className="flex-1" />
      <Button onClick={() => void save()}>
        <Check aria-hidden /> {editing ? 'Enregistrer' : `Enregistrer · +${xp} XP`}
      </Button>
    </div>
  )
}
