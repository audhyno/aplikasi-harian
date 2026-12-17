import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Download, Eye, Trash2, X } from 'lucide-react'
import { cx, Spinner } from './ui'
import { formatBytes } from '../lib/utils'

export interface ImgItem {
  id: string
  file: File
  url: string
  width: number
  height: number
  status: 'idle' | 'working' | 'done' | 'error'
  out?: Blob
  outUrl?: string
  outName?: string
  outW?: number
  outH?: number
  error?: string
}

export function ImageRow({ item, onRemove, onDownload }: { item: ImgItem; onRemove: () => void; onDownload: () => void }) {
  const [compare, setCompare] = useState(false)
  const saved = item.out ? 1 - item.out.size / item.file.size : 0
  return (
    <div className="flex animate-fade-up items-center gap-3 rounded-2xl border border-stone-200 bg-white p-2.5 pr-3 dark:border-stone-800 dark:bg-stone-900">
      <button
        onClick={() => item.outUrl && setCompare(true)}
        className="group relative size-16 shrink-0 overflow-hidden rounded-xl bg-stone-100 dark:bg-stone-800"
        title="Bandingkan sebelum & sesudah"
      >
        <img src={item.outUrl || item.url} alt="" className="size-full object-cover" />
        {item.outUrl && (
          <span className="absolute inset-0 grid place-items-center bg-black/40 text-white opacity-0 transition group-hover:opacity-100">
            <Eye className="size-5" />
          </span>
        )}
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{item.outName || item.file.name}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
          <span className="tabular-nums">{formatBytes(item.file.size)}</span>
          {item.status === 'working' && (
            <span className="flex items-center gap-1 text-brand-600">
              <Spinner className="size-3" /> memproses
            </span>
          )}
          {item.status === 'done' && item.out && (
            <>
              <ArrowRight className="size-3" />
              <span className="font-bold text-ink tabular-nums dark:text-white">{formatBytes(item.out.size)}</span>
              <span
                className={cx(
                  'rounded-full px-1.5 py-0.5 text-[11px] font-bold',
                  saved >= 0 ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
                )}
              >
                {saved >= 0 ? `−${Math.round(saved * 100)}%` : `+${Math.round(-saved * 100)}%`}
              </span>
            </>
          )}
          {item.status === 'error' && <span className="text-red-600">{item.error}</span>}
          <span className="hidden tabular-nums sm:inline">
            · {item.width}×{item.height}
            {item.outW && (item.outW !== item.width || item.outH !== item.height) ? ` → ${item.outW}×${item.outH}` : ''}
          </span>
        </div>
      </div>
      <button onClick={onDownload} disabled={item.status !== 'done'} className="btn-soft px-3" aria-label="Unduh">
        <Download className="size-4" />
      </button>
      <button onClick={onRemove} className="rounded-lg p-2 text-stone-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10" aria-label="Hapus">
        <Trash2 className="size-4" />
      </button>
      {compare && item.outUrl && <CompareModal before={item.url} after={item.outUrl} onClose={() => setCompare(false)} info={item} />}
    </div>
  )
}

function CompareModal({ before, after, onClose, info }: { before: string; after: string; onClose: () => void; info: ImgItem }) {
  const [pos, setPos] = useState(50)
  const box = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  const move = (clientX: number) => {
    const r = box.current?.getBoundingClientRect()
    if (r) setPos(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)))
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 p-4 backdrop-blur" onClick={onClose}>
      <div className="w-full max-w-4xl animate-pop" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between text-white">
          <div className="text-sm">
            <span className="font-bold">Sebelum</span> {formatBytes(info.file.size)} · <span className="font-bold">Sesudah</span>{' '}
            {info.out && formatBytes(info.out.size)}
          </div>
          <button onClick={onClose} className="rounded-lg bg-white/10 p-2 hover:bg-white/20">
            <X className="size-4" />
          </button>
        </div>
        <div
          ref={box}
          className="relative max-h-[75vh] cursor-ew-resize touch-none overflow-hidden rounded-2xl bg-stone-900 select-none"
          onPointerDown={(e) => {
            dragging.current = true
            ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
            move(e.clientX)
          }}
          onPointerMove={(e) => dragging.current && move(e.clientX)}
          onPointerUp={() => (dragging.current = false)}
        >
          <img src={after} alt="Sesudah" className="block max-h-[75vh] w-full object-contain" draggable={false} />
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
            <img src={before} alt="Sebelum" className="block max-h-[75vh] w-full object-contain" draggable={false} />
          </div>
          <div className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.2)]" style={{ left: `${pos}%` }}>
            <div className="absolute top-1/2 left-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-xs font-bold text-ink shadow-lg">⇆</div>
          </div>
          <span className="absolute top-3 left-3 rounded-md bg-black/60 px-2 py-1 text-xs font-bold text-white">Sebelum</span>
          <span className="absolute top-3 right-3 rounded-md bg-black/60 px-2 py-1 text-xs font-bold text-white">Sesudah</span>
        </div>
      </div>
    </div>
  )
}

export async function readImageMeta(file: File): Promise<{ url: string; width: number; height: number }> {
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.src = url
  await img.decode()
  return { url, width: img.naturalWidth, height: img.naturalHeight }
}
