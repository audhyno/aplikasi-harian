import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, Copy, UploadCloud } from 'lucide-react'
import { copyText } from '../lib/utils'

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

/* ---------- File drop zone ---------- */
export function FileDrop({
  accept,
  multiple,
  onFiles,
  title,
  hint,
  compact,
  allowPaste,
}: {
  accept: string
  multiple?: boolean
  onFiles: (files: File[]) => void
  title?: string
  hint?: string
  compact?: boolean
  allowPaste?: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)

  const filter = useCallback(
    (list: FileList | File[]) => {
      const pats = accept.split(',').map((s) => s.trim().toLowerCase())
      return Array.from(list).filter((f) =>
        pats.some((p) =>
          p.startsWith('.') ? f.name.toLowerCase().endsWith(p) : p.endsWith('/*') ? f.type.startsWith(p.slice(0, -1)) : f.type === p,
        ),
      )
    },
    [accept],
  )

  useEffect(() => {
    if (!allowPaste) return
    const onPaste = (e: ClipboardEvent) => {
      const files = e.clipboardData?.files
      if (files && files.length) {
        const ok = filter(files)
        if (ok.length) onFiles(multiple ? ok : ok.slice(0, 1))
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [allowPaste, filter, multiple, onFiles])

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        const ok = filter(e.dataTransfer.files)
        if (ok.length) onFiles(multiple ? ok : ok.slice(0, 1))
      }}
      className={cx(
        'group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition outline-none focus-visible:ring-4 focus-visible:ring-brand-500/20',
        compact ? 'gap-1 px-4 py-5' : 'gap-3 px-6 py-12 sm:py-16',
        over
          ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10'
          : 'border-stone-300 bg-stone-50/60 hover:border-brand-400 hover:bg-brand-50/50 dark:border-stone-700 dark:bg-stone-900/40 dark:hover:border-brand-500/60 dark:hover:bg-brand-500/5',
      )}
    >
      {!compact && (
        <div className="grid size-14 place-items-center rounded-2xl bg-white text-brand-600 shadow-soft transition group-hover:-translate-y-0.5 dark:bg-stone-800">
          <UploadCloud className="size-7" strokeWidth={1.8} />
        </div>
      )}
      <div>
        <p className={cx('font-bold text-stone-800 dark:text-stone-100', compact ? 'text-sm' : 'text-base')}>
          {title ?? (multiple ? 'Pilih atau seret file ke sini' : 'Pilih atau seret file ke sini')}
        </p>
        {hint && <p className="mt-1 text-[13px] text-stone-500 dark:text-stone-400">{hint}</p>}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) onFiles(filter(e.target.files))
          e.target.value = ''
        }}
      />
    </div>
  )
}

/* ---------- Segmented control ---------- */
export function Segmented<T extends string | number>({
  value,
  onChange,
  options,
  size = 'md',
  full,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: ReactNode }[]
  size?: 'sm' | 'md'
  full?: boolean
}) {
  return (
    <div
      className={cx(
        'inline-flex gap-1 rounded-xl bg-stone-100 p-1 dark:bg-stone-800/80',
        full && 'flex w-full',
      )}
    >
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          onClick={() => onChange(o.value)}
          className={cx(
            'rounded-lg font-semibold transition',
            size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-[13px]',
            full && 'flex-1',
            value === o.value
              ? 'bg-white text-ink shadow-sm dark:bg-stone-950 dark:text-white'
              : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-100',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/* ---------- Slider ---------- */
export function Slider({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  suffix,
  format,
}: {
  label: string
  value: number
  onChange: (v: number) => void
  min: number
  max: number
  step?: number
  suffix?: string
  format?: (v: number) => string
}) {
  return (
    <label className="block">
      <div className="mb-2 flex items-center justify-between">
        <span className="label mb-0">{label}</span>
        <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-bold tabular-nums text-stone-700 dark:bg-stone-800 dark:text-stone-200">
          {format ? format(value) : value}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
    </label>
  )
}

/* ---------- Toggle ---------- */
export function Toggle({ checked, onChange, label, desc }: { checked: boolean; onChange: (v: boolean) => void; label: string; desc?: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-xl py-1 text-left"
    >
      <span>
        <span className="block text-sm font-semibold text-stone-700 dark:text-stone-200">{label}</span>
        {desc && <span className="block text-xs text-stone-500 dark:text-stone-400">{desc}</span>}
      </span>
      <span
        className={cx(
          'relative h-6 w-11 shrink-0 rounded-full transition',
          checked ? 'bg-brand-600' : 'bg-stone-300 dark:bg-stone-700',
        )}
      >
        <span
          className={cx(
            'absolute top-0.5 size-5 rounded-full bg-white shadow transition-all',
            checked ? 'left-[22px]' : 'left-0.5',
          )}
        />
      </span>
    </button>
  )
}

/* ---------- Copy button ---------- */
export function CopyButton({ text, label = 'Salin', className }: { text: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className={cx('btn-ghost', className)}
      disabled={!text}
      onClick={async () => {
        if (await copyText(text)) {
          setDone(true)
          setTimeout(() => setDone(false), 1500)
        }
      }}
    >
      {done ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
      {done ? 'Tersalin!' : label}
    </button>
  )
}

/* ---------- Stat ---------- */
export function Stat({ label, value, sub, accent }: { label: string; value: ReactNode; sub?: ReactNode; accent?: boolean }) {
  return (
    <div
      className={cx(
        'rounded-2xl border p-4',
        accent
          ? 'border-brand-200 bg-brand-50 dark:border-brand-500/30 dark:bg-brand-500/10'
          : 'border-stone-200 bg-stone-50/70 dark:border-stone-800 dark:bg-stone-900',
      )}
    >
      <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">{label}</div>
      <div
        className={cx(
          'mt-1 text-2xl font-extrabold tracking-tight tabular-nums',
          accent ? 'text-brand-700 dark:text-brand-300' : 'text-ink dark:text-white',
        )}
      >
        {value}
      </div>
      {sub && <div className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">{sub}</div>}
    </div>
  )
}

/* ---------- Panel section ---------- */
export function Panel({ title, children, actions, className }: { title?: ReactNode; children: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <section className={cx('card p-5 sm:p-6', className)}>
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h3 className="text-[15px] font-bold text-stone-800 dark:text-stone-100">{title}</h3>}
          {actions}
        </div>
      )}
      {children}
    </section>
  )
}

/* ---------- Note ---------- */
export function Note({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'warn' | 'ok' }) {
  return (
    <div
      className={cx(
        'rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed',
        tone === 'info' && 'bg-sky-50 text-sky-800 dark:bg-sky-500/10 dark:text-sky-200',
        tone === 'warn' && 'bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200',
        tone === 'ok' && 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200',
      )}
    >
      {children}
    </div>
  )
}

/* ---------- Spinner ---------- */
export function Spinner({ className }: { className?: string }) {
  return (
    <svg className={cx('size-4 animate-spin', className)} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

/* ---------- Persistent state ---------- */
export function useLocalState<T>(key: string, initial: T) {
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v))
    } catch {
      /* ignore */
    }
  }, [key, v])
  return [v, setV] as const
}
