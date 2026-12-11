import { useRef, useState } from 'react'
import { ArrowLeft, Download, RotateCcw, Upload } from 'lucide-react'
import { db, exportBackup, resetAll, restoreBackup, setMeta } from '../db'
import type { Game } from '../hooks/useGame'
import { useToast } from '../hooks/useToast'
import { BackupError, parseBackup, type Backup } from '../lib/backup'
import { today } from '../lib/dates'
import type { Settings as SettingsT } from '../lib/types'
import { hrefs } from '../router'
import { ConfirmDialog } from '../components/Dialog'
import { Button, Card, NumberStepper, ScreenTitle, SectionTitle, TextField } from '../components/ui'

export function Settings({ game }: { game: Game }) {
  const notify = useToast()
  const file = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(game.profile.name)
  const [pending, setPending] = useState<Backup | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [error, setError] = useState('')

  const saveSettings = (patch: Partial<SettingsT>) => setMeta('settings', { ...game.settings, ...patch })
  const saveBaseline = (patch: Partial<typeof game.profile.baseline>) => db.profile.update('me', { baseline: { ...game.profile.baseline, ...patch } })

  const doExport = async () => {
    const backup = await exportBackup()
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `je-suis-gros-sauvegarde-${today()}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    notify('Sauvegarde téléchargée')
  }

  const onFile = async (f: File | undefined) => {
    setError('')
    if (!f) return
    try {
      setPending(parseBackup(JSON.parse(await f.text())))
    } catch (e) {
      setError(e instanceof BackupError ? e.message : 'Fichier illisible : ce n’est pas une sauvegarde JSON valide.')
    } finally {
      if (file.current) file.current.value = ''
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ScreenTitle
        right={
          <a href={hrefs.home} aria-label="Retour à l’accueil" className="inline-flex size-11 items-center justify-center rounded-lg bg-card-2">
            <ArrowLeft aria-hidden />
          </a>
        }
      >
        Réglages
      </ScreenTitle>

      <SectionTitle>Profil</SectionTitle>
      <TextField
        id="set-name"
        label="Prénom"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={() => name.trim() && db.profile.update('me', { name: name.trim() })}
      />

      <SectionTitle>Objectifs de la semaine</SectionTitle>
      <NumberStepper id="set-sessions" label="Séances par semaine" value={game.settings.weeklySessions} min={1} max={14} onChange={(v) => void saveSettings({ weeklySessions: v })} />
      <NumberStepper id="set-minutes" label="Minutes par semaine" unit="min" value={game.settings.weeklyMinutes} min={15} max={1500} step={15} onChange={(v) => void saveSettings({ weeklyMinutes: v })} />

      <SectionTitle>Tests de référence</SectionTitle>
      <p className="-mt-2 text-muted">Ton point de départ. Corrige-le seulement en cas d’erreur de saisie : tes progrès se notent dans les séances.</p>
      <NumberStepper id="set-pushups" label="Pompes max" value={game.profile.baseline.pushups} max={200} onChange={(v) => void saveBaseline({ pushups: v })} />
      <NumberStepper id="set-squats" label="Squats en 1 min" value={game.profile.baseline.squats} max={200} onChange={(v) => void saveBaseline({ squats: v })} />
      <NumberStepper id="set-walk" label="Marche/course la plus longue" unit="min" step={5} value={game.profile.baseline.walkMinutes} max={600} onChange={(v) => void saveBaseline({ walkMinutes: v })} />

      <SectionTitle>Mes données</SectionTitle>
      <Card className="flex flex-col gap-3">
        <p className="text-muted">Tout reste sur ce téléphone. Exporte une sauvegarde de temps en temps (par ex. dans Google Drive) pour ne rien perdre.</p>
        <Button onClick={() => void doExport()}>
          <Download aria-hidden /> Exporter (JSON)
        </Button>
        <Button variant="secondary" onClick={() => file.current?.click()}>
          <Upload aria-hidden /> Importer une sauvegarde
        </Button>
        <input ref={file} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => void onFile(e.target.files?.[0])} />
        {error && (
          <p role="alert" className="rounded-lg border-2 border-danger p-3 text-fg">
            {error}
          </p>
        )}
      </Card>

      <Button variant="ghost" className="border-2 border-danger text-lg normal-case" onClick={() => setConfirmReset(true)}>
        <RotateCcw aria-hidden /> Tout effacer et recommencer
      </Button>

      <p className="text-center text-sm text-muted">
        Version {__APP_VERSION__} ·{' '}
        <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="mockups/">
          Maquettes
        </a>{' '}
        ·{' '}
        <a className="inline-flex min-h-11 min-w-11 items-center justify-center underline underline-offset-4" href="https://github.com/qpYliqp/je-suis-gros#readme">
          Aide
        </a>
      </p>

      <ConfirmDialog
        open={pending !== null}
        title="Remplacer les données ?"
        message={pending ? `La sauvegarde contient ${pending.sessions.length} séance(s) et ${pending.weights.length} pesée(s). Les données actuelles seront remplacées.` : ''}
        confirmLabel="Importer"
        onConfirm={() => {
          if (!pending) return
          void restoreBackup(pending).then(() => notify('Sauvegarde restaurée'))
        }}
        onClose={() => setPending(null)}
      />
      <ConfirmDialog
        open={confirmReset}
        title="Tout effacer ?"
        message="Profil, séances, pesées et badges seront supprimés de ce téléphone. Pense à exporter une sauvegarde avant."
        confirmLabel="Effacer"
        danger
        onConfirm={() => void resetAll().then(() => (location.hash = hrefs.home))}
        onClose={() => setConfirmReset(false)}
      />
    </div>
  )
}
