import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { db, setMeta } from '../db'
import { today } from '../lib/dates'
import { computeScore, tierFor } from '../lib/scoring'
import type { Profile } from '../lib/types'
import { Button, IconButton, NumberStepper, TextField } from '../components/ui'

const parseOpt = (s: string) => {
  const n = Number(s.replace(',', '.'))
  return s.trim() && Number.isFinite(n) && n > 0 ? Math.round(n * 10) / 10 : undefined
}

export function Onboarding() {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [weight, setWeight] = useState('')
  const [waist, setWaist] = useState('')
  const [pushups, setPushups] = useState(5)
  const [squats, setSquats] = useState(15)
  const [walk, setWalk] = useState(15)

  const finish = async () => {
    const profile: Profile = {
      id: 'me',
      name: name.trim() || 'Champion',
      createdAt: today(),
      baseline: { pushups, squats, walkMinutes: walk },
      ...(parseOpt(weight) ? { startWeight: parseOpt(weight) } : {}),
      ...(parseOpt(waist) ? { startWaist: parseOpt(waist) } : {}),
    }
    // Palier de départ mémorisé pour ne pas déclencher de « level up » à l'ouverture
    const tier = tierFor(computeScore(profile, [], [], profile.createdAt).global).index
    await setMeta('lastTier', tier)
    await setMeta('bestTier', tier)
    await db.profile.put(profile)
  }

  const steps = [
    {
      title: 'Bienvenue',
      body: (
        <>
          <p className="text-lg text-muted">
            Ici, chaque séance fait monter tes stats. Pas de régime miracle : c’est la <strong className="text-fg">régularité</strong> et tes{' '}
            <strong className="text-fg">progrès physiques</strong> qui te font passer les paliers.
          </p>
          <TextField id="ob-name" label="Ton prénom" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" placeholder="ex. Alex" />
        </>
      ),
    },
    {
      title: 'Point de départ',
      body: (
        <>
          <p className="text-lg text-muted">Facultatif. Ça sert seulement de repère, ça ne décide pas de ton palier.</p>
          <TextField id="ob-weight" label="Poids actuel (kg)" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="ex. 98,5" />
          <TextField id="ob-waist" label="Tour de taille (cm)" inputMode="decimal" value={waist} onChange={(e) => setWaist(e.target.value)} placeholder="ex. 110" />
        </>
      ),
    },
    {
      title: 'Tests de référence',
      body: (
        <>
          <p className="text-muted">Fais ce que tu peux aujourd’hui, sans te blesser. Zéro, c’est aussi un départ.</p>
          <NumberStepper id="ob-pushups" label="Pompes max d’affilée (sur les genoux, ça compte)" value={pushups} onChange={setPushups} max={200} />
          <NumberStepper id="ob-squats" label="Squats max en 1 minute" value={squats} onChange={setSquats} max={200} />
          <NumberStepper id="ob-walk" label="Marche ou course la plus longue" unit="min" value={walk} onChange={setWalk} step={5} max={600} />
        </>
      ),
    },
  ]
  const last = step === steps.length - 1

  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col gap-5 px-4 pt-[max(16px,env(safe-area-inset-top))] pb-[max(16px,env(safe-area-inset-bottom))]">
      <div className="flex items-center gap-3">
        {step > 0 ? (
          <IconButton label="Étape précédente" onClick={() => setStep(step - 1)}>
            <ArrowLeft aria-hidden />
          </IconButton>
        ) : (
          <span className="size-11" />
        )}
        <div className="flex flex-1 gap-2" aria-label={`Étape ${step + 1} sur ${steps.length}`} role="img">
          {steps.map((_, i) => (
            <span key={i} className={i <= step ? 'h-2 flex-1 bg-primary' : 'h-2 flex-1 bg-card-2'} />
          ))}
        </div>
      </div>
      <h1 className="font-display text-[40px] leading-none font-extrabold uppercase">{steps[step].title}</h1>
      <div key={step} className="flex animate-rise flex-col gap-4">
        {steps[step].body}
      </div>
      <div className="flex-1" />
      <Button onClick={() => (last ? void finish() : setStep(step + 1))}>
        {last ? (
          <>
            <Check aria-hidden /> C’est parti
          </>
        ) : (
          <>
            Suivant <ArrowRight aria-hidden />
          </>
        )}
      </Button>
    </main>
  )
}
