import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { setMeta } from './db'
import { useGame, useRawData } from './hooks/useGame'
import { ToastContext } from './hooks/useToast'
import { TIERS, type Tier } from './lib/scoring'
import type { LastBackup } from './lib/backupReminder'
import { useRoute } from './router'
import { BottomNav } from './components/BottomNav'
import { LevelUp } from './components/LevelUp'
import { Onboarding } from './screens/Onboarding'
import { Home } from './screens/Home'
import { LogSession } from './screens/LogSession'
import { Goals } from './screens/Goals'
// Recharts est lourd : l'historique est chargé à la demande (il reste précaché pour le hors ligne)
const History = lazy(() => import('./screens/History').then((m) => ({ default: m.History })))
import { Settings } from './screens/Settings'

export default function App() {
  const raw = useRawData()
  const game = useGame(raw)
  const route = useRoute()
  const [toast, setToast] = useState<{ msg: string; id: number } | null>(null)
  const [levelUp, setLevelUp] = useState<Tier | null>(null)
  const timer = useRef<number>(undefined)

  const notify = useCallback((msg: string) => {
    setToast({ msg, id: Date.now() })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  // Détection d'un changement de palier → animation « level up » (uniquement à la hausse)
  const tierIndex = game?.tier.index
  const lastTier = raw?.meta.lastTier as number | undefined
  const bestTier = raw?.meta.bestTier as number | undefined
  useEffect(() => {
    if (tierIndex === undefined) return
    if (lastTier === undefined) {
      void setMeta('lastTier', tierIndex)
      return
    }
    if (tierIndex > lastTier) setLevelUp(TIERS[tierIndex])
    if (tierIndex !== lastTier) void setMeta('lastTier', tierIndex)
    if (tierIndex > (bestTier ?? -1)) void setMeta('bestTier', tierIndex)
  }, [tierIndex, lastTier, bestTier])

  if (raw === undefined) return <div className="min-h-dvh bg-bg" aria-busy="true" />
  if (!game) return <Onboarding />

  let screen
  switch (route.name) {
    case 'log':
      screen = <LogSession key={route.editId ?? 'new'} game={game} editId={route.editId} />
      break
    case 'goals':
      screen = <Goals game={game} />
      break
    case 'history':
      screen = (
        <Suspense fallback={<p className="text-muted">Chargement…</p>}>
          <History game={game} />
        </Suspense>
      )
      break
    case 'settings':
      screen = <Settings game={game} lastBackup={raw.meta.lastBackup as LastBackup | undefined} />
      break
    default:
      screen = <Home game={game} />
  }

  return (
    <ToastContext.Provider value={notify}>
      <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col px-4 pt-[max(12px,env(safe-area-inset-top))] pb-[calc(80px+env(safe-area-inset-bottom))]">
        <div key={route.name} className="flex flex-1 animate-fade flex-col">
          {screen}
        </div>
      </main>
      <BottomNav route={route} />
      <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-[calc(84px+env(safe-area-inset-bottom))] z-40 flex justify-center px-4">
        {toast && (
          <p key={toast.id} className="animate-rise rounded-xl bg-success px-4 py-3 font-semibold text-on-primary shadow-lg">
            {toast.msg}
          </p>
        )}
      </div>
      {levelUp && game && <LevelUp tier={levelUp} score={game.score.global} onClose={() => setLevelUp(null)} />}
    </ToastContext.Provider>
  )
}
