import { useCallback } from 'react'
import { Download, Plus, Trash2 } from 'lucide-react'
import { FileDrop, Note, Panel, Segmented, Slider, Spinner, Stat, useLocalState } from '../components/ui'
import { ImageRow } from '../components/ImageList'
import { useImageBatch, type Processor } from '../lib/useImageBatch'
import { baseName, encodeImage, fitWithin, formatBytes, FORMAT_EXT, type ImageFormat } from '../lib/utils'

type Fmt = 'auto' | ImageFormat
interface Settings {
  format: Fmt
  quality: number
  maxDim: number
  targetKb: number
}

const WEBP_OK = (() => {
  try {
    const c = document.createElement('canvas')
    c.width = c.height = 1
    return c.toDataURL('image/webp').startsWith('data:image/webp')
  } catch {
    return false
  }
})()

function hasAlpha(img: HTMLImageElement) {
  const c = document.createElement('canvas')
  const sc = Math.min(1, 256 / Math.max(img.naturalWidth, img.naturalHeight))
  c.width = Math.max(1, Math.round(img.naturalWidth * sc))
  c.height = Math.max(1, Math.round(img.naturalHeight * sc))
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0, c.width, c.height)
  const d = ctx.getImageData(0, 0, c.width, c.height).data
  for (let i = 3; i < d.length; i += 4) if (d[i] < 250) return true
  return false
}

const DIMS = [0, 3840, 2560, 1920, 1280, 1080, 800]
const TARGETS = [0, 100, 200, 300, 500, 1000, 2000]

export default function KompresFoto() {
  const [s, setS] = useLocalState<Settings>('ks-kompres2', { format: 'auto', quality: 75, maxDim: 0, targetKb: 0 })
  const set = (p: Partial<Settings>) => setS((o) => ({ ...o, ...p }))

  const processor: Processor = useCallback(
    async (img, item) => {
      const inType = item.file.type
      let fmt: ImageFormat
      if (s.format === 'auto') {
        const alpha = inType !== 'image/jpeg' && hasAlpha(img)
        fmt = alpha ? (WEBP_OK ? 'image/webp' : 'image/png') : 'image/jpeg'
      } else fmt = s.format
      let { width, height } = s.maxDim ? fitWithin(img.naturalWidth, img.naturalHeight, s.maxDim, s.maxDim) : { width: img.naturalWidth, height: img.naturalHeight }
      let blob: Blob
      if (s.targetKb > 0) {
        const target = s.targetKb * 1024
        let best: Blob | null = null
        let smallest: Blob | null = null
        for (let attempt = 0; attempt < 8 && !best; attempt++) {
          if (fmt === 'image/png') {
            const b = await encodeImage(img, { format: fmt, quality: 1, width, height })
            if (!smallest || b.size < smallest.size) smallest = b
            if (b.size <= target) best = b
          } else {
            let lo = 0.08
            let hi = 0.95
            for (let i = 0; i < 7; i++) {
              const q = (lo + hi) / 2
              const b = await encodeImage(img, { format: fmt, quality: q, width, height })
              if (!smallest || b.size < smallest.size) smallest = b
              if (b.size <= target) {
                best = b
                lo = q
              } else hi = q
            }
          }
          if (!best) {
            width = Math.max(1, Math.round(width * 0.82))
            height = Math.max(1, Math.round(height * 0.82))
          }
        }
        blob = best ?? smallest!
      } else {
        blob = await encodeImage(img, { format: fmt, quality: s.quality / 100, width, height })
      }
      // never hand back something bigger than the original when nothing else changed
      if (blob.size >= item.file.size && width === img.naturalWidth && height === img.naturalHeight && inType === fmt && s.targetKb === 0) {
        return { blob: item.file, width, height, name: item.file.name }
      }
      return { blob, width, height, name: `${baseName(item.file.name)}-kecil.${FORMAT_EXT[fmt]}` }
    },
    [s],
  )

  const b = useImageBatch(processor, s)
  const saved = b.totalIn ? 1 - b.totalOut / b.totalIn : 0

  return (
    <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
      <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <Panel title="Pengaturan">
          <div className="space-y-5">
            <div>
              <span className="label">Format hasil</span>
              <Segmented
                full
                value={s.format}
                onChange={(v) => set({ format: v })}
                options={[
                  { value: 'auto', label: 'Otomatis' },
                  { value: 'image/jpeg', label: 'JPG' },
                  { value: 'image/webp', label: 'WebP' },
                  { value: 'image/png', label: 'PNG' },
                ]}
              />
            </div>
            <div>
              <span className="label">Target ukuran file maksimal</span>
              <select className="input" value={s.targetKb} onChange={(e) => set({ targetKb: Number(e.target.value) })}>
                {TARGETS.map((t) => (
                  <option key={t} value={t}>
                    {t === 0 ? 'Tidak dibatasi (pakai kualitas)' : t >= 1000 ? `≤ ${t / 1000} MB` : `≤ ${t} KB`}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-stone-500">Cocok buat upload berkas yang minta "maks 200 KB" atau "maks 1 MB".</p>
            </div>
            {s.targetKb === 0 && (
              <Slider
                label="Kualitas"
                value={s.quality}
                onChange={(v) => set({ quality: v })}
                min={10}
                max={100}
                suffix="%"
              />
            )}
            {s.targetKb === 0 && s.format === 'image/png' && <Note tone="warn">PNG tidak punya pengaturan kualitas. Perkecil dimensi untuk menghemat ukuran.</Note>}
            {s.format === 'auto' && <p className="-mt-2 text-xs text-stone-500">Otomatis: foto biasa jadi JPG, gambar transparan jadi WebP/PNG supaya latarnya tetap bening.</p>}
            <div>
              <span className="label">Batasi sisi terpanjang</span>
              <select className="input" value={s.maxDim} onChange={(e) => set({ maxDim: Number(e.target.value) })}>
                {DIMS.map((d) => (
                  <option key={d} value={d}>
                    {d === 0 ? 'Ukuran asli' : `${d} px${d === 1920 ? ' (Full HD)' : d === 3840 ? ' (4K)' : d === 1080 ? ' (Instagram)' : ''}`}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Panel>
        {b.items.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Total awal" value={formatBytes(b.totalIn)} sub={`${b.done.length} foto`} />
            <Stat label="Hemat" value={`${Math.max(0, Math.round(saved * 100))}%`} sub={formatBytes(b.totalOut)} accent />
          </div>
        )}
      </div>

      <div className="space-y-4">
        {b.items.length === 0 ? (
          <FileDrop accept="image/*" multiple allowPaste onFiles={b.addFiles} title="Pilih atau seret foto ke sini" hint="JPG, PNG, WebP, GIF · bisa banyak sekaligus · bisa juga tempel (Ctrl+V)" />
        ) : (
          <>
            <div className="card flex flex-wrap items-center gap-3 p-3 pl-4">
              <div className="mr-auto text-sm font-semibold">
                {b.busy ? (
                  <span className="flex items-center gap-2 text-brand-600">
                    <Spinner /> Memproses {b.done.length}/{b.items.length}…
                  </span>
                ) : (
                  <span>
                    {b.items.length} foto · {formatBytes(b.totalIn)} → <span className="text-emerald-600">{formatBytes(b.totalOut)}</span>
                  </span>
                )}
              </div>
              <button className="btn-ghost" onClick={b.clear}>
                <Trash2 className="size-4" /> Hapus semua
              </button>
              <button className="btn-primary" disabled={b.busy || !b.done.length} onClick={() => b.downloadAll('foto-kompres.zip')}>
                <Download className="size-4" /> {b.done.length > 1 ? 'Unduh semua (ZIP)' : 'Unduh'}
              </button>
            </div>
            <div className="space-y-2.5">
              {b.items.map((it) => (
                <ImageRow key={it.id} item={it} onRemove={() => b.remove(it.id)} onDownload={() => b.download(it.id)} />
              ))}
            </div>
            <FileDrop accept="image/*" multiple compact allowPaste onFiles={b.addFiles} title="+ Tambah foto lagi" />
            <p className="flex items-center gap-1.5 text-xs text-stone-500">
              <Plus className="size-3" /> Klik gambar kecil untuk membandingkan sebelum & sesudah.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
