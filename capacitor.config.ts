import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'io.github.qpyliqp.jesuisgros',
  appName: 'Je suis gros',
  webDir: 'dist-android',
  backgroundColor: '#1F2937',
  android: {
    backgroundColor: '#1F2937',
  },
  plugins: {
    // Fond sombre : icônes de la barre d'état et de navigation en clair
    SystemBars: { style: 'DARK' },
  },
}

export default config
