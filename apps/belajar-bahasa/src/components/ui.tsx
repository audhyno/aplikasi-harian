import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import type { LangId } from '../data/types'

export function cx(...c: (string | number | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

export const ACCENT: Record<LangId, { grad: string; soft: string; text: string; ring: string; solid: string; bar: string }> = {
  en: {
    grad: 'from-sky-400 to-blue-600',
    soft: 'bg-sky-50 dark:bg-sky-500/10',
    text: 'text-sky-700 dark:text-sky-300',
    ring: 'ring-sky-400',
    solid: 'bg-sky-500',
    bar: 'bg-sky-500',
  },
  ja: {
    grad: 'from-rose-400 to-red-600',
    soft: 'bg-rose-50 dark:bg-rose-500/10',
    text: 'text-rose-700 dark:text-rose-300',
    ring: 'ring-rose-400',
    solid: 'bg-rose-500',
    bar: 'bg-rose-500',
  },
  ko: {
    grad: 'from-violet-400 to-indigo-600',
    soft: 'bg-violet-50 dark:bg-violet-500/10',
    text: 'text-violet-700 dark:text-violet-300',
    ring: 'ring-violet-400',
    solid: 'bg-violet-500',
    bar: 'bg-violet-500',
  },
}

export function Segmented<T extends string | number>({
  value,
  onChange,
  options,
  full,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: ReactNode }[]
  full?: boolean
}) {
  return (
    <div className={cx('inline-flex gap-1 rounded-2xl bg-teal-900/[0.06] p-1 dark:bg-white/5', full && 'flex w-full')}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          onClick={() => onChange(o.value)}
          className={cx(
            'rounded-xl px-3 py-1.5 text-[13px] font-bold transition',
            full && 'flex-1',
            value === o.value ? 'bg-white text-ink shadow-sm dark:bg-[#0b1513] dark:text-white' : 'text-stone-500 hover:text-stone-800 dark:text-teal-100/60',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Ring({ value, max, size = 64, stroke = 7, className, children }: { value: number; max: number; size?: number; stroke?: number; className?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const pct = Math.min(1, max ? value / max : 0)
  return (
    <div className={cx('relative grid place-items-center', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-teal-900/10 dark:stroke-white/10" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          className={cx('transition-[stroke-dashoffset] duration-700', pct >= 1 ? 'stroke-amber-400' : 'stroke-teal-500')}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  )
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div className="max-h-[90dvh] w-full max-w-lg animate-pop overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl dark:bg-[#12201d]" onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-extrabold">{title}</h2>
          <button onClick={onClose} className="rounded-xl p-2 text-stone-400 hover:bg-teal-900/5 dark:hover:bg-white/5">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Toggle({ checked, onChange, label, desc }: { checked: boolean; onChange: (v: boolean) => void; label: string; desc?: string }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-4 text-left">
      <span>
        <span className="block text-sm font-bold">{label}</span>
        {desc && <span className="block text-xs text-stone-500 dark:text-teal-100/60">{desc}</span>}
      </span>
      <span className={cx('relative h-7 w-12 shrink-0 rounded-full transition', checked ? 'bg-teal-500' : 'bg-stone-300 dark:bg-white/15')}>
        <span className={cx('absolute top-1 size-5 rounded-full bg-white shadow transition-all', checked ? 'left-6' : 'left-1')} />
      </span>
    </button>
  )
}

const COLORS = ['#14b8a6', '#f59e0b', '#ef4444', '#3b82f6', '#a855f7', '#22c55e', '#ec4899']
export function Confetti() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {Array.from({ length: 70 }, (_, i) => {
        const left = Math.random() * 100
        const style = {
          left: `${left}%`,
          top: '-20px',
          background: COLORS[i % COLORS.length],
          animation: `confetti ${1.6 + Math.random() * 1.6}s ${Math.random() * 0.4}s cubic-bezier(.2,.6,.4,1) forwards`,
          '--dx': `${(Math.random() - 0.5) * 300}px`,
          '--rot': `${Math.random() * 900}deg`,
        } as React.CSSProperties
        return <span key={i} className={cx('absolute block', i % 3 ? 'h-3 w-2 rounded-sm' : 'size-2.5 rounded-full')} style={style} />
      })}
    </div>
  )
}

export function ProgressBar({ value, max, className }: { value: number; max: number; className?: string }) {
  return (
    <div className={cx('h-3 overflow-hidden rounded-full bg-teal-900/[0.07] dark:bg-white/10', className)}>
      <div className="h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-500 transition-all duration-500" style={{ width: `${Math.min(100, (value / Math.max(1, max)) * 100)}%` }} />
    </div>
  )
}
