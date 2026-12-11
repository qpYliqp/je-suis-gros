// Copie les maquettes statiques dans dist/ pour qu'elles soient publiées sur /je-suis-gros/mockups/
import { cpSync, existsSync } from 'node:fs'
if (existsSync('mockups')) {
  cpSync('mockups', 'dist/mockups', { recursive: true })
  console.log('Maquettes copiées dans dist/mockups')
}
