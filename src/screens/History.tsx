import { useState } from 'react'
import { Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Pencil, Scale, Trash2 } from 'lucide-react'
import { db } from '../db'
import type { Game } from '../hooks/useGame'
import { useThemeColors } from '../hooks/useThemeColor'
import { useToast } from '../hooks/useToast'
import { formatDayFr, parseDay } from '../lib/dates'
import type { Gauges } from '../lib/scoring'
import { SESSION_LABELS, type Session, type WeighIn } from '../lib/types'
import { sessionXp } from '../lib/xp'
import { hrefs } from '../router'
import { TYPE_ICONS } from '../components/icons'
import { ConfirmDialog } from '../components/Dialog'
import { WeighInDialog } from '../components/WeighInDialog'
import { Button, Card, IconButton, ScreenTitle, SectionTitle } from '../components/ui'

const COLORS = ['primary', 'muted', 'card-2', 'fg', 'card'] as const
const shortDate = (d: string) => parseDay(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })

const GAUGE_LABELS: [keyof Gauges, string][] = [
  ['endurance', 'Endurance'],
  ['force', 'Force'],
  ['regularite', 'Régularité'],
  ['forme', 'Forme'],
]

export function History({ game }: { game: Game }) {
  const c = useThemeColors(COLORS)
  const notify = useToast()
  const [toDelete, setToDelete] = useState<{ kind: 'session'; item: Session } | { kind: 'weight'; item: WeighIn } | null>(null)
  const [weighIn, setWeighIn] = useState(false)
  const [limit, setLimit] = useState(20)
  const data = game.history.map((p) => ({ ...p, label: shortDate(p.date) }))
  const sessions = [...game.sessions].reverse()
  const weights = [...game.weights].reverse()

  const doDelete = async () => {
    if (!toDelete?.item.id) return
    if (toDelete.kind === 'session') await db.sessions.delete(toDelete.item.id)
    else await db.weights.delete(toDelete.item.id)
    notify(toDelete.kind === 'session' ? 'Séance supprimée' : 'Pesée supprimée')
  }

  return (
    <div className="flex flex-col gap-3">
      <ScreenTitle>Historique</ScreenTitle>

      <Card className="px-2 pb-2">
        <h2 className="mb-2 px-2 font-semibold">
          Score global <span className="font-display text-2xl font-bold text-primary">{game.score.global}</span>
        </h2>
        <div className="h-48" role="img" aria-label={`Évolution du score global : de ${data[0]?.global ?? 0} à ${game.score.global} sur ${data.length} points`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid stroke={c['card-2']} vertical={false} />
              <XAxis dataKey="label" tick={{ fill: c.muted, fontSize: 13 }} tickLine={false} axisLine={false} minTickGap={24} />
              <YAxis domain={[0, 100]} ticks={[0, 20, 40, 60, 80, 100]} interval={0} tick={{ fill: c.muted, fontSize: 13 }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: c.card, border: 'none', borderRadius: 8, color: c.fg }}
                labelStyle={{ color: c.muted }}
                formatter={(v) => [v, 'Score']}
                cursor={{ stroke: c.muted }}
              />
              <Area type="monotone" dataKey="global" stroke={c.primary} strokeWidth={3} fill={c.primary} fillOpacity={0.2} isAnimationActive={false} dot={data.length < 3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-2">
        {GAUGE_LABELS.map(([k, label]) => (
          <Card key={k} className="p-3">
            <div className="flex items-baseline justify-between">
              <span className="font-semibold">{label}</span>
              <span className="font-display text-2xl font-bold">{game.score.gauges[k]}%</span>
            </div>
            <div className="h-12" role="img" aria-label={`Évolution ${label}`}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 4, right: 2, left: 2, bottom: 2 }}>
                  <YAxis hide domain={[0, 100]} />
                  <Line type="monotone" dataKey={k} stroke={c.primary} strokeWidth={2.5} dot={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        ))}
      </div>

      <SectionTitle>Séances · {sessions.length}</SectionTitle>
      {sessions.length === 0 && (
        <Card>
          <p className="text-muted">Aucune séance pour l’instant.</p>
          <a href={hrefs.log} className="mt-2 inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">
            Enregistrer ma première séance
          </a>
        </Card>
      )}
      <ul className="flex flex-col gap-2">
        {sessions.slice(0, limit).map((s) => {
          const Icon = TYPE_ICONS[s.type]
          return (
            <li key={s.id} className="flex items-center gap-3 rounded-xl bg-card py-2 pr-2 pl-3">
              <Icon aria-hidden className="shrink-0 text-primary" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {SESSION_LABELS[s.type]} · {s.duration} min
                </p>
                <p className="truncate text-sm text-muted">
                  {formatDayFr(s.date)} · intensité {s.intensity}
                  {s.pushups ? ` · ${s.pushups} pompes` : ''}
                  {s.squats ? ` · ${s.squats} squats` : ''} · +{sessionXp(s)} XP
                </p>
              </div>
              <a href={hrefs.edit(s.id!)} aria-label={`Modifier la séance du ${formatDayFr(s.date)}`} className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-card-2">
                <Pencil aria-hidden size={20} />
              </a>
              <IconButton label={`Supprimer la séance du ${formatDayFr(s.date)}`} onClick={() => setToDelete({ kind: 'session', item: s })}>
                <Trash2 aria-hidden size={20} />
              </IconButton>
            </li>
          )
        })}
      </ul>
      {sessions.length > limit && (
        <Button variant="secondary" onClick={() => setLimit(limit + 20)}>
          Voir plus ({sessions.length - limit})
        </Button>
      )}

      <SectionTitle>Pesées · {weights.length}</SectionTitle>
      <ul className="flex flex-col gap-2">
        {weights.map((w) => (
          <li key={w.id} className="flex items-center gap-3 rounded-xl bg-card py-2 pr-2 pl-3">
            <Scale aria-hidden className="shrink-0 text-muted" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{w.weight.toLocaleString('fr-FR')} kg{w.waist ? ` · ${w.waist} cm` : ''}</p>
              <p className="text-sm text-muted">{formatDayFr(w.date)}</p>
            </div>
            <IconButton label={`Supprimer la pesée du ${formatDayFr(w.date)}`} onClick={() => setToDelete({ kind: 'weight', item: w })}>
              <Trash2 aria-hidden size={20} />
            </IconButton>
          </li>
        ))}
      </ul>
      <Button variant="secondary" onClick={() => setWeighIn(true)}>
        <Scale aria-hidden /> Ajouter une pesée
      </Button>

      <ConfirmDialog
        open={toDelete !== null}
        title={toDelete?.kind === 'weight' ? 'Supprimer la pesée ?' : 'Supprimer la séance ?'}
        message={toDelete ? `${formatDayFr(toDelete.item.date)} — cette action est définitive.` : ''}
        confirmLabel="Supprimer"
        danger
        onConfirm={() => void doDelete()}
        onClose={() => setToDelete(null)}
      />
      {weighIn && <WeighInDialog open onClose={() => setWeighIn(false)} lastWeight={game.weights.at(-1)?.weight ?? game.profile.startWeight} />}
    </div>
  )
}
