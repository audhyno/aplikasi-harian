import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Minus, Plus, X } from 'lucide-react'

export function cx(...c: (string | number | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

/** Who made this. At the bottom of every page and of the welcome. */
export function MadeBy({ className }: { className?: string }) {
  return (
    <p className={cx('muted text-center text-xs', className)}>
      Dibuat oleh{' '}
      <a href="https://audhyno.vercel.app" className="underline underline-offset-2" target="_blank" rel="noopener">
        Dude Audhyno Danarto
      </a>
    </p>
  )
}

export function Segmented<T extends string | number>({
  value,
  onChange,
  options,
  full,
  size = 'md',
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: ReactNode }[]
  full?: boolean
  size?: 'sm' | 'md'
}) {
  return (
    <div className={cx('inline-flex gap-1 rounded-2xl bg-rose-950/[0.05] p-1 dark:bg-white/5', full && 'flex w-full')}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          onClick={() => onChange(o.value)}
          className={cx(
            'rounded-xl leading-tight font-bold transition', !full && 'whitespace-nowrap',
            size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-[13px]',
            full && 'flex-1',
            value === o.value ? 'bg-white text-ink shadow-sm dark:bg-night dark:text-white' : 'text-stone-500 hover:text-stone-800 dark:text-rose-100/60',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Ring({
  value,
  max,
  size = 64,
  stroke = 7,
  color = 'stroke-rose-500',
  track = 'stroke-rose-950/[0.07] dark:stroke-white/10',
  className,
  children,
}: {
  value: number
  max: number
  size?: number
  stroke?: number
  color?: string
  track?: string
  className?: string
  children?: ReactNode
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const pct = Math.max(0, Math.min(1, max ? value / max : 0))
  return (
    <div className={cx('relative grid shrink-0 place-items-center', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className={track} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          className={cx('transition-[stroke-dashoffset] duration-700 ease-out', color)}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  )
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', k)
      document.body.style.overflow = ''
    }
  }, [open, onClose])
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        className={cx('flex max-h-[92dvh] w-full animate-pop flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl dark:bg-panel', wide ? 'max-w-2xl' : 'max-w-lg')}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-3">
          <h2 className="text-lg font-extrabold">{title}</h2>
          <button onClick={onClose} className="-mr-2 rounded-xl p-2 text-stone-400 hover:bg-rose-950/5 dark:hover:bg-white/5" aria-label="Tutup">
            <X className="size-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 pb-6">{children}</div>
      </div>
    </div>,
    document.body,
  )
}

export function Toggle({ checked, onChange, label, desc }: { checked: boolean; onChange: (v: boolean) => void; label: string; desc?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-4 text-left">
      <span>
        <span className="block text-sm font-bold">{label}</span>
        {desc && <span className="muted block text-xs">{desc}</span>}
      </span>
      <span className={cx('relative h-7 w-12 shrink-0 rounded-full transition', checked ? 'bg-rose-500' : 'bg-stone-300 dark:bg-white/15')}>
        <span className={cx('absolute top-1 size-5 rounded-full bg-white shadow transition-all', checked ? 'left-6' : 'left-1')} />
      </span>
    </button>
  )
}

export function Stepper({ value, onChange, step = 1, min = 0, max = 9999, suffix, digits = 0 }: { value: number; onChange: (v: number) => void; step?: number; min?: number; max?: number; suffix?: string; digits?: number }) {
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v / step) * step))
  return (
    <div className="flex items-center gap-1 rounded-2xl border border-rose-950/10 bg-white p-1 dark:border-white/10 dark:bg-night">
      <button type="button" onClick={() => onChange(clamp(value - step))} className="grid size-9 place-items-center rounded-xl hover:bg-rose-50 dark:hover:bg-white/5" aria-label="Kurangi">
        <Minus className="size-4" />
      </button>
      <input
        type="number"
        inputMode="decimal"
        value={Number.isFinite(value) ? +value.toFixed(digits) : ''}
        onChange={(e) => onChange(Number(e.target.value))}
        onBlur={() => onChange(clamp(value || min))}
        className="w-full min-w-0 bg-transparent text-center text-base font-extrabold tabular-nums outline-none"
      />
      {suffix && <span className="pr-1 text-xs font-bold text-stone-400">{suffix}</span>}
      <button type="button" onClick={() => onChange(clamp(value + step))} className="grid size-9 place-items-center rounded-xl hover:bg-rose-50 dark:hover:bg-white/5" aria-label="Tambah">
        <Plus className="size-4" />
      </button>
    </div>
  )
}

export function Bar({ value, max, color = 'bg-rose-500', className }: { value: number; max: number; color?: string; className?: string }) {
  return (
    <div className={cx('h-2 overflow-hidden rounded-full bg-rose-950/[0.07] dark:bg-white/10', className)}>
      <div className={cx('h-full rounded-full transition-all duration-700', color)} style={{ width: `${Math.min(100, (value / Math.max(1, max)) * 100)}%` }} />
    </div>
  )
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 className="text-[17px] font-extrabold tracking-tight">{children}</h2>
      {action}
    </div>
  )
}
