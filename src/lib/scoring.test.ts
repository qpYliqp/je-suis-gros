import { describe, expect, it } from 'vitest'
import {
  bestStreak,
  computeGauges,
  computeScore,
  computeWeightScore,
  currentStreak,
  nextTier,
  scoreHistory,
  sessionLoad,
  tierFor,
  TIERS,
} from './scoring'
import { profile, session } from './fixtures.test-helpers'
import { addDays } from './dates'

const REF = '2026-12-11' // vendredi

describe('jauges', () => {
  it('sans séance, seules les références comptent', () => {
    const g = computeGauges(profile(), [], REF)
    // Endurance : 0,5 × 15/90 = 8,3 % → 8
    expect(g.endurance).toBe(8)
    // Force : 0,35 × 6/30 + 0,35 × 20/50 = 0,07 + 0,14 = 21 %
    expect(g.force).toBe(21)
    expect(g.regularite).toBe(0)
    expect(g.forme).toBe(0)
  })

  it('restent entre 0 et 100 même avec des valeurs extrêmes', () => {
    const p = profile({ baseline: { pushups: 500, squats: 500, walkMinutes: 500 } })
    const many = Array.from({ length: 40 }, (_, i) => session(addDays(REF, -i), { duration: 300, intensity: 5, type: i % 2 ? 'renfo' : 'cardio' }))
    const g = computeGauges(p, many, REF)
    for (const v of Object.values(g)) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(100)
    }
    expect(g.endurance).toBe(100)
    expect(g.force).toBe(100)
    expect(g.forme).toBe(100)
  })

  it('l’endurance utilise la meilleure durée cardio/marche récente et le volume sur 14 jours', () => {
    const s = [session('2026-12-10', { type: 'marche', duration: 45 }), session('2026-12-01', { type: 'cardio', duration: 30 })]
    const g = computeGauges(profile(), s, REF)
    // 0,5 × 45/90 + 0,5 × 75/400 = 0,25 + 0,094 = 34 %
    expect(g.endurance).toBe(34)
  })

  it('une séance de renfo ne compte pas pour l’endurance', () => {
    const g = computeGauges(profile(), [session('2026-12-10', { type: 'renfo', duration: 90 })], REF)
    expect(g.endurance).toBe(8)
  })

  it('la force intègre les répétitions récentes et le volume de renfo', () => {
    const s = [session('2026-12-10', { type: 'renfo', duration: 60, pushups: 15, squats: 25 })]
    const g = computeGauges(profile(), s, REF)
    // 0,35 × 15/30 + 0,35 × 25/50 + 0,3 × 60/180 = 0,175 + 0,175 + 0,1 = 45 %
    expect(g.force).toBe(45)
  })

  it('les performances de plus de 42 jours ne comptent plus pour la force', () => {
    const s = [session(addDays(REF, -50), { type: 'renfo', pushups: 30, squats: 50 })]
    expect(computeGauges(profile(), s, REF).force).toBe(21)
  })

  it('les séances futures sont ignorées', () => {
    const g = computeGauges(profile(), [session('2026-12-20', { duration: 120 })], REF)
    expect(g.forme).toBe(0)
  })

  it('la régularité combine jours actifs sur 28 jours et série', () => {
    // 3 séances/semaine pendant 4 semaines = 12 jours actifs
    const s = [0, 2, 4, 7, 9, 11, 14, 16, 18, 21, 23, 25].map((d) => session(addDays(REF, -d)))
    const g = computeGauges(profile(), s, REF)
    // 0,7 × 12/16 + 0,3 × série/12 ; série = 4 ou 5 semaines selon le découpage
    const streak = currentStreak(s, REF)
    expect(g.regularite).toBe(Math.round((0.7 * (12 / 16) + (0.3 * streak) / 12) * 100))
  })

  it('la forme dépend de la charge (durée × intensité)', () => {
    expect(sessionLoad({ duration: 30, intensity: 3 })).toBe(37.5)
    expect(sessionLoad({ duration: 40, intensity: 1 })).toBe(30)
    const g = computeGauges(profile(), [session(REF, { duration: 60, intensity: 5 })], REF)
    // charge 105 : 0,6 × 105/250 + 0,4 × 105/1000 = 0,252 + 0,042 = 29 %
    expect(g.forme).toBe(29)
  })
})

describe('séries de semaines', () => {
  it('la semaine en cours non active ne casse pas la série', () => {
    const s = [session('2026-12-01'), session('2026-11-24'), session('2026-11-17')]
    expect(currentStreak(s, REF)).toBe(3)
  })
  it('un trou casse la série', () => {
    const s = [session('2026-12-08'), session('2026-11-24')]
    expect(currentStreak(s, REF)).toBe(1)
  })
  it('aucune séance → 0', () => {
    expect(currentStreak([], REF)).toBe(0)
    expect(bestStreak([], REF)).toBe(0)
  })
  it('meilleure série historique', () => {
    const s = ['2026-10-05', '2026-10-12', '2026-10-19', '2026-10-26', '2026-11-16', '2026-11-23'].map((d) => session(d))
    expect(bestStreak(s, REF)).toBe(4)
  })
})

describe('poids', () => {
  const p = profile({ startWeight: 100 })
  it('sans pesée → null, et le score global = moyenne des jauges', () => {
    expect(computeWeightScore(p, [], REF)).toBeNull()
    const r = computeScore(p, [], [], REF)
    const g = r.gauges
    expect(r.global).toBe(Math.round((g.endurance + g.force + g.regularite + g.forme) / 4))
  })
  it('une perte rapide ne rapporte pas plus qu’une perte de 0,75 %/semaine', () => {
    // départ le 2026-11-02, pesée 5 semaines plus tard
    const slow = computeWeightScore(p, [{ date: '2026-12-07', weight: 96.25 }], REF)! // -3,75 % = 0,75 × 5
    const fast = computeWeightScore(p, [{ date: '2026-12-07', weight: 90 }], REF)! // -10 %
    expect(fast).toBe(slow)
    expect(slow).toBe(50 + Math.round((3.75 / 5) * 50))
  })
  it('une prise de poids ne retire rien au suivi', () => {
    expect(computeWeightScore(p, [{ date: '2026-12-10', weight: 104 }], REF)).toBe(50)
  })
  it('le suivi baisse si la dernière pesée est ancienne', () => {
    expect(computeWeightScore(p, [{ date: addDays(REF, -20), weight: 100 }], REF)).toBe(25)
    expect(computeWeightScore(p, [{ date: addDays(REF, -60), weight: 100 }], REF)).toBe(0)
  })
  it('le poids pèse au plus 20 % du score global', () => {
    const r0 = computeScore(p, [], [{ date: REF, weight: 100 }], REF)
    const base = (r0.gauges.endurance + r0.gauges.force + r0.gauges.regularite + r0.gauges.forme) / 4
    expect(r0.global).toBe(Math.round(0.8 * base + 0.2 * r0.weightScore!))
    // même avec un score de poids maximal, l'écart avec la moyenne des jauges reste ≤ 20 points
    const best = computeScore(p, [], [{ date: '2026-12-10', weight: 80 }], REF)
    expect(Math.abs(best.global - base)).toBeLessThanOrEqual(20)
  })
})

describe('paliers', () => {
  it('5 paliers ordonnés', () => {
    expect(TIERS).toHaveLength(5)
    expect(TIERS.map((t) => t.name)).toEqual(['Recrue', 'En route', 'Solide', 'Athlète', 'Machine'])
  })
  it('tierFor respecte les seuils', () => {
    expect(tierFor(0).name).toBe('Recrue')
    expect(tierFor(19).name).toBe('Recrue')
    expect(tierFor(20).name).toBe('En route')
    expect(tierFor(40).name).toBe('Solide')
    expect(tierFor(79).name).toBe('Athlète')
    expect(tierFor(80).name).toBe('Machine')
    expect(tierFor(100).name).toBe('Machine')
  })
  it('nextTier', () => {
    expect(nextTier(25)?.name).toBe('Solide')
    expect(nextTier(85)).toBeNull()
  })
  it('le palier ne dépend pas du poids seul', () => {
    const p = profile({ startWeight: 100, baseline: { pushups: 0, squats: 0, walkMinutes: 0 } })
    const r = computeScore(p, [], [{ date: '2026-12-10', weight: 70 }], REF)
    expect(tierFor(r.global).name).toBe('Recrue')
  })
})

describe('historique', () => {
  it('un point par fin de semaine depuis le début, plus aujourd’hui', () => {
    const h = scoreHistory(profile(), [session('2026-11-10'), session('2026-12-09')], [], REF)
    // profil créé le 2026-11-02 → dimanches 8, 15, 22, 29 nov., 6 déc. + aujourd'hui
    expect(h.map((x) => x.date)).toEqual(['2026-11-08', '2026-11-15', '2026-11-22', '2026-11-29', '2026-12-06', REF])
  })
  it('limité à maxWeeks semaines', () => {
    const h = scoreHistory(profile({ createdAt: '2025-01-01' }), [], [], REF, 12)
    expect(h).toHaveLength(13)
  })
})
