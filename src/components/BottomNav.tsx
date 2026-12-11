import { ChartLine, House, Plus, Target } from 'lucide-react'
import { hrefs, type Route } from '../router'
import { cx } from './ui'

const TABS = [
  { href: hrefs.home, label: 'Accueil', icon: House, match: ['home', 'settings'] },
  { href: hrefs.log, label: 'Séance', icon: Plus, match: ['log'] },
  { href: hrefs.goals, label: 'Objectifs', icon: Target, match: ['goals'] },
  { href: hrefs.history, label: 'Historique', icon: ChartLine, match: ['history'] },
] as const

export function BottomNav({ route }: { route: Route }) {
  return (
    <nav aria-label="Navigation principale" className="fixed inset-x-0 bottom-0 z-30 bg-card pb-[env(safe-area-inset-bottom)] shadow-[0_-1px_0_var(--color-card-2)]">
      <ul className="mx-auto grid max-w-[480px] grid-cols-4">
        {TABS.map((t) => {
          const active = (t.match as readonly string[]).includes(route.name)
          const Icon = t.icon
          return (
            <li key={t.href}>
              <a
                href={t.href}
                aria-current={active ? 'page' : undefined}
                className={cx(
                  'relative flex min-h-16 flex-col items-center justify-center gap-0.5 text-sm font-semibold transition-colors duration-150',
                  active ? 'text-fg' : 'text-muted',
                )}
              >
                {/* Libellé actif en blanc : l'orange sur la carte n'atteint pas 4,5:1 pour du petit texte */}
                {active && <span aria-hidden className="absolute inset-x-5 top-0 h-1 bg-primary" />}
                <Icon aria-hidden size={26} strokeWidth={active ? 2.5 : 2} className={active ? 'text-primary' : undefined} />
                {t.label}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
