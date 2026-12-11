import { useState } from 'react'
import { db } from '../db'
import { today } from '../lib/dates'
import { useToast } from '../hooks/useToast'
import { Dialog } from './Dialog'
import { Button, TextField } from './ui'

export function WeighInDialog({ open, onClose, lastWeight }: { open: boolean; onClose: () => void; lastWeight?: number }) {
  const notify = useToast()
  const [weight, setWeight] = useState(lastWeight ? String(lastWeight).replace('.', ',') : '')
  const [waist, setWaist] = useState('')
  const [date, setDate] = useState(today())
  const w = Number(weight.replace(',', '.'))
  const valid = w >= 30 && w <= 400
  const save = async () => {
    if (!valid) return
    const waistN = Number(waist.replace(',', '.'))
    await db.weights.add({ date, weight: Math.round(w * 10) / 10, ...(waistN > 0 ? { waist: waistN } : {}) })
    notify('Pesée enregistrée')
    setWaist('')
    onClose()
  }
  return (
    <Dialog open={open} onClose={onClose} title="Pesée">
      <p className="mb-4 text-muted">Facultatif. Le poids compte pour 20 % du score au maximum, et une perte rapide ne rapporte rien de plus.</p>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          void save()
        }}
      >
        <TextField id="w-weight" label="Poids (kg)" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="ex. 98,5" autoFocus />
        <TextField id="w-waist" label="Tour de taille (cm, facultatif)" inputMode="decimal" value={waist} onChange={(e) => setWaist(e.target.value)} />
        <TextField id="w-date" label="Date" type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value || today())} />
        <div className="flex gap-3">
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" disabled={!valid}>
            Enregistrer
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
