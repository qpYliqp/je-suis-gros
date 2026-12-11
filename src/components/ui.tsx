import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from 'react'
import { Minus, Plus } from 'lucide-react'

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
const variants: Record<BtnVariant, string> = {
  primary: 'bg-primary text-on-primary',
  secondary: 'bg-card-2 text-fg',
  ghost: 'bg-transparent text-fg',
  danger: 'bg-danger text-on-primary',
}

export function Button({ variant = 'primary', className, children, ...rest }: ComponentProps<'button'> & { variant?: BtnVariant }) {
  return (
    <button
      type="button"
      {...rest}
      className={cx(
        'inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-xl px-4 font-display text-[22px] font-bold uppercase tracking-wide',
        'transition-transform duration-150 active:scale-[0.98] disabled:opacity-50',
        variants[variant],
        className,
      )}
    >
      {children}
    </button>
  )
}

export function IconButton({ label, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...rest}
      className={cx('inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-card-2 text-fg transition-transform duration-150 active:scale-95', className)}
    >
      {children}
    </button>
  )
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx('rounded-xl bg-card p-4', className)}>{children}</div>
}

export function SectionTitle({ children, as: As = 'h2' }: { children: ReactNode; as?: 'h2' | 'h3' }) {
  return <As className="font-display text-lg font-bold uppercase tracking-wider text-muted">{children}</As>
}

export function ScreenTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h1 className="font-display text-[32px] font-bold leading-tight">{children}</h1>
      {right}
    </div>
  )
}

export function ProgressBar({ value, tone = 'primary', label, size = 'md' }: { value: number; tone?: 'primary' | 'success'; label: string; size?: 'sm' | 'md' }) {
  const v = Math.max(0, Math.min(100, value))
  const done = v >= 100
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={v}
      className={cx('w-full overflow-hidden bg-track', size === 'sm' ? 'h-3' : 'h-3.5')}
    >
      <div className={cx('bar-fill h-full', done || tone === 'success' ? 'bg-success' : 'bg-primary')} style={{ width: `${v}%` }} />
    </div>
  )
}

export function NumberStepper({
  label,
  value,
  onChange,
  step = 1,
  min = 0,
  max = 999,
  unit,
  id,
}: {
  label: string
  value: number
  onChange: (v: number) => void
  step?: number
  min?: number
  max?: number
  unit?: string
  id: string
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v))
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-muted">
        {label}
      </label>
      <div className="flex items-center justify-between gap-2 rounded-xl bg-card p-2">
        <IconButton label={`Moins ${label}`} className="size-12" onClick={() => onChange(clamp(value - step))}>
          <Minus aria-hidden size={24} />
        </IconButton>
        <div className="flex min-w-0 items-baseline justify-center gap-1">
          <input
            id={id}
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            value={Number.isFinite(value) ? value : ''}
            onChange={(e) => onChange(clamp(Number(e.target.value) || 0))}
            onFocus={(e) => e.target.select()}
            className="w-20 rounded-md bg-transparent text-center font-display text-[40px] font-extrabold leading-none text-fg"
          />
          {unit && <span className="text-muted">{unit}</span>}
        </div>
        <IconButton label={`Plus ${label}`} className="size-12" onClick={() => onChange(clamp(value + step))}>
          <Plus aria-hidden size={24} />
        </IconButton>
      </div>
    </div>
  )
}

export function TextField({ label, id, hint, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; id: string; hint?: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-muted">
        {label}
      </label>
      <input
        id={id}
        {...rest}
        className="min-h-14 w-full rounded-xl border-2 border-card-2 bg-card px-4 text-lg text-fg placeholder:text-muted/70 focus:border-primary"
      />
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
    </div>
  )
}
