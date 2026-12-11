import { describe, expect, it } from 'vitest'
import { addDays, daysBetween, inLastDays, weekStart } from './dates'

describe('dates', () => {
  it('weekStart renvoie le lundi', () => {
    expect(weekStart('2026-12-11')).toBe('2026-12-07') // vendredi → lundi
    expect(weekStart('2026-12-07')).toBe('2026-12-07')
    expect(weekStart('2026-12-13')).toBe('2026-12-07') // dimanche
  })
  it('addDays et daysBetween traversent les mois et le changement d’heure', () => {
    expect(addDays('2026-10-24', 3)).toBe('2026-10-27')
    expect(daysBetween('2026-03-27', '2026-03-31')).toBe(4)
    expect(daysBetween('2026-12-11', '2026-12-01')).toBe(-10)
  })
  it('inLastDays inclut la référence et exclut le futur', () => {
    expect(inLastDays('2026-12-11', '2026-12-11', 7)).toBe(true)
    expect(inLastDays('2026-12-05', '2026-12-11', 7)).toBe(true)
    expect(inLastDays('2026-12-04', '2026-12-11', 7)).toBe(false)
    expect(inLastDays('2026-12-12', '2026-12-11', 7)).toBe(false)
  })
})
