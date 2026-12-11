import { useMemo } from 'react'

/** Lit un jeton de couleur CSS (ex. "--color-primary") pour les librairies qui veulent une valeur brute (Recharts). */
export function useThemeColors<K extends string>(names: readonly K[]): Record<K, string> {
  return useMemo(() => {
    const style = getComputedStyle(document.documentElement)
    return Object.fromEntries(names.map((n) => [n, style.getPropertyValue(`--color-${n}`).trim()])) as Record<K, string>
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [names.join()])
}
