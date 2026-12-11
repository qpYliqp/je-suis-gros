import { Capacitor } from '@capacitor/core'
import { db, exportBackup, setMeta } from './db'
import { today } from './lib/dates'
import type { LastBackup } from './lib/backupReminder'

export type SaveResult = 'shared' | 'downloaded' | 'cancelled'

export const isNativeApp = () => Capacitor.isNativePlatform()

async function markSaved() {
  const items = (await db.sessions.count()) + (await db.weights.count())
  const last: LastBackup = { day: today(), items }
  await setMeta('lastBackup', last)
}

const isAbort = (e: unknown) => e instanceof Error && (e.name === 'AbortError' || /cancel/i.test(e.message))

/**
 * Enregistre la sauvegarde JSON :
 * - dans l'APK : fichier temporaire + feuille de partage Android (Drive, Gmail, WhatsApp…) ;
 * - dans Chrome : feuille de partage si le navigateur sait partager un fichier, sinon téléchargement.
 * `mode: 'download'` force le téléchargement (navigateur uniquement).
 */
export async function saveBackupFile(mode: 'share' | 'download' = 'share'): Promise<SaveResult> {
  const json = JSON.stringify(await exportBackup(), null, 2)
  const name = `je-suis-gros-sauvegarde-${today()}.json`

  if (isNativeApp()) {
    const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')])
    const { uri } = await Filesystem.writeFile({ path: name, data: json, directory: Directory.Cache, encoding: Encoding.UTF8 })
    try {
      await Share.share({ title: 'Sauvegarde Je suis gros', files: [uri], dialogTitle: 'Où ranger la sauvegarde ?' })
    } catch (e) {
      if (isAbort(e)) return 'cancelled'
      throw e
    }
    await markSaved()
    return 'shared'
  }

  const file = new File([json], name, { type: 'application/json' })
  if (mode === 'share' && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Sauvegarde Je suis gros' })
      await markSaved()
      return 'shared'
    } catch (e) {
      if (isAbort(e)) return 'cancelled'
      // Partage impossible (permission, type refusé…) : on retombe sur le téléchargement
    }
  }
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  await markSaved()
  return 'downloaded'
}
