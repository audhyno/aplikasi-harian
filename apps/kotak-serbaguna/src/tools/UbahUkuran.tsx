import { useCallback } from 'react'
import { Download, Link2, Link2Off, Trash2 } from 'lucide-react'
import { cx, FileDrop, Panel, Segmented, Slider, Spinner, useLocalState } from '../components/ui'
import { ImageRow } from '../components/ImageList'
import { useImageBatch, type Processor } from '../lib/useImageBatch'
import { baseName, canvasToBlob, FORMAT_EXT, type ImageFormat } from '../lib/utils'

type Mode = 'px' | 'persen'
type Fit = 'isi' | 'muat' | 'regang'
interface Settings {
  mode: Mode
  width: number
  height: number
  lock: boolean
  percent: number
  fit: Fit
  bg: string
  format: 'asli' | ImageFormat
  quality: number
}

const PRESETS: { name: string; w: number; h: number; group: string }[] = [
  { group: 'Media sosial', name: 'Post persegi 1:1', w: 1080, h: 1080 },
  { group: 'Media sosial', name: 'Post potret 4:5', w: 1080, h: 1350 },
  { group: 'Media sosial', name: 'Story / Reels 9:16', w: 1080, h: 1920 },
  { group: 'Media sosial', name: 'Thumbnail video 16:9', w: 1280, h: 720 },
  { group: 'Media sosial', name: 'Foto profil', w: 500, h: 500 },
  { group: 'Layar', name: 'HD 720p', w: 1280, h: 720 },
  { group: 'Layar', name: 'Full HD 1080p', w: 1920, h: 1080 },
  { group: 'Layar', name: 'Wallpaper HP', w: 1080, h: 2400 },
  { group: 'Cetak 300 dpi', name: 'Pas foto 2×3', w: 236, h: 354 },
  { group: 'Cetak 300 dpi', name: 'Pas foto 3×4', w: 354, h: 472 },
  { group: 'Cetak 300 dpi', name: 'Pas foto 4×6', w: 472, h: 709 },
]

export default function UbahUkuran() {
  const [s, setS] = useLocalState<Settings>('ks-resize', {
    mode: 'px',
    width: 1080,
    height: 1080,
    lock: true,
    percent: 50,
    fit: 'isi',
    bg: '#ffffff',
    format: 'asli',
    quality: 90,
  })
  const set = (p: Partial<Settings>) => setS((o) => ({ ...o, ...p }))

  const processor: Processor = useCallback(
    async (img, item) => {
      const iw = img.naturalWidth
      const ih = img.naturalHeight
      const inType = item.file.type as ImageFormat
      const fmt: ImageFormat = s.format === 'asli' ? (inType in FORMAT_EXT ? inType : 'image/jpeg') : s.format
      let W: number
      let H: number
      let fit: Fit = s.fit
      if (s.mode === 'persen') {
        W = Math.round((iw * s.percent) / 100)
        H = Math.round((ih * s.percent) / 100)
        fit = 'regang'
      } else if (s.lock) {
        // width drives, keep the photo's own ratio
        W = s.width
        H = Math.round((s.width / iw) * ih)
        fit = 'regang'
      } else {
        W = s.width
        H = s.height
      }
      W = Math.max(1, Math.min(12000, W || 1))
      H = Math.max(1, Math.min(12000, H || 1))
      const c = document.createElement('canvas')
      c.width = W
      c.height = H
      const ctx = c.getContext('2d')!
      ctx.imageSmoothingQuality = 'high'
      if (fmt === 'image/jpeg' || fit === 'muat') {
        ctx.fillStyle = fit === 'muat' ? s.bg : '#ffffff'
        ctx.fillRect(0, 0, W, H)
      }
      if (fit === 'regang') ctx.drawImage(img, 0, 0, W, H)
      else {
        const scale = fit === 'isi' ? Math.max(W / iw, H / ih) : Math.min(W / iw, H / ih)
        const dw = iw * scale
        const dh = ih * scale
        ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh)
      }
      const blob = await canvasToBlob(c, fmt, fmt === 'image/png' ? undefined : s.quality / 100)
      return { blob, width: W, height: H, name: `${baseName(item.file.name)}-${W}x${H}.${FORMAT_EXT[fmt]}` }
    },
    [s],
  )
  const b = useImageBatch(processor, s)

  return (
    <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
      <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <Panel title="Ukuran baru">
          <div className="space-y-5">
            <Segmented
              full
              value={s.mode}
              onChange={(v) => set({ mode: v })}
              options={[
                { value: 'px', label: 'Piksel' },
                { value: 'persen', label: 'Persen' },
              ]}
            />
            {s.mode === 'persen' ? (
              <Slider label="Skala" value={s.percent} onChange={(v) => set({ percent: v })} min={5} max={200} step={5} suffix="%" />
            ) : (
              <>
                <div className="flex items-end gap-2">
                  <label className="flex-1">
                    <span className="label">Lebar (px)</span>
                    <input className="input" type="number" min={1} value={s.width} onChange={(e) => set({ width: Number(e.target.value) })} />
                  </label>
                  <button
                    type="button"
                    onClick={() => set({ lock: !s.lock })}
                    title={s.lock ? 'Rasio asli dikunci' : 'Rasio bebas'}
                    className={cx('mb-0.5 grid size-11 place-items-center rounded-xl border transition', s.lock ? 'border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-500/40 dark:bg-brand-500/10 dark:text-brand-300' : 'border-stone-200 text-stone-400 dark:border-stone-700')}
                  >
                    {s.lock ? <Link2 className="size-4" /> : <Link2Off className="size-4" />}
                  </button>
                  <label className="flex-1">
                    <span className="label">Tinggi (px)</span>
                    <input
                      className="input disabled:opacity-50"
                      type="number"
                      min={1}
                      disabled={s.lock}
                      placeholder="otomatis"
                      value={s.lock ? '' : s.height}
                      onChange={(e) => set({ height: Number(e.target.value) })}
                    />
                  </label>
                </div>
                <p className="-mt-2 text-xs text-stone-500">{s.lock ? 'Rasio dikunci: tinggi menyesuaikan foto masing-masing.' : 'Rasio bebas: pilih cara menyesuaikan foto di bawah.'}</p>
                {!s.lock && (
                  <div>
                    <span className="label">Cara menyesuaikan</span>
                    <Segmented
                      full
                      size="sm"
                      value={s.fit}
                      onChange={(v) => set({ fit: v })}
                      options={[
                        { value: 'isi', label: 'Isi (potong)' },
                        { value: 'muat', label: 'Muat (latar)' },
                        { value: 'regang', label: 'Regangkan' },
                      ]}
                    />
                    {s.fit === 'muat' && (
                      <label className="mt-3 flex items-center gap-3 text-sm font-semibold">
                        <input type="color" value={s.bg} onChange={(e) => set({ bg: e.target.value })} className="size-9 cursor-pointer rounded-lg border-0 bg-transparent" />
                        Warna latar
                      </label>
                    )}
                  </div>
                )}
              </>
            )}
            <div className="grid grid-cols-2 gap-3">
              <label>
                <span className="label">Format</span>
                <select className="input" value={s.format} onChange={(e) => set({ format: e.target.value as Settings['format'] })}>
                  <option value="asli">Asli</option>
                  <option value="image/jpeg">JPG</option>
                  <option value="image/webp">WebP</option>
                  <option value="image/png">PNG</option>
                </select>
              </label>
              <label>
                <span className="label">Kualitas</span>
                <select className="input" value={s.quality} onChange={(e) => set({ quality: Number(e.target.value) })}>
                  {[100, 95, 90, 80, 70, 60].map((q) => (
                    <option key={q} value={q}>
                      {q}%
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </Panel>
        {s.mode === 'px' && (
          <Panel title="Preset cepat">
            <div className="space-y-3">
              {[...new Set(PRESETS.map((p) => p.group))].map((g) => (
                <div key={g}>
                  <div className="mb-1.5 text-[11px] font-bold tracking-wide text-stone-400 uppercase">{g}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESETS.filter((p) => p.group === g).map((p) => {
                      const active = !s.lock && s.width === p.w && s.height === p.h
                      return (
                        <button
                          key={p.name}
                          onClick={() => set({ width: p.w, height: p.h, lock: false, fit: s.fit === 'regang' ? 'isi' : s.fit })}
                          className={cx(
                            'rounded-lg border px-2.5 py-1.5 text-left text-xs font-semibold transition',
                            active ? 'border-brand-400 bg-brand-50 text-brand-800 dark:bg-brand-500/15 dark:text-brand-200' : 'border-stone-200 hover:border-stone-300 dark:border-stone-700',
                          )}
                        >
                          {p.name}
                          <span className="ml-1 font-normal text-stone-400 tabular-nums">
                            {p.w}×{p.h}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        )}
      </div>

      <div className="space-y-4">
        {b.items.length === 0 ? (
          <FileDrop accept="image/*" multiple allowPaste onFiles={b.addFiles} title="Pilih atau seret foto ke sini" hint="Bisa banyak foto sekaligus, semua diubah ke ukuran yang sama" />
        ) : (
          <>
            <div className="card flex flex-wrap items-center gap-3 p-3 pl-4">
              <div className="mr-auto text-sm font-semibold">
                {b.busy ? (
                  <span className="flex items-center gap-2 text-brand-600">
                    <Spinner /> Memproses…
                  </span>
                ) : (
                  `${b.done.length} foto siap`
                )}
              </div>
              <button className="btn-ghost" onClick={b.clear}>
                <Trash2 className="size-4" /> Hapus semua
              </button>
              <button className="btn-primary" disabled={b.busy || !b.done.length} onClick={() => b.downloadAll('foto-ukuran-baru.zip')}>
                <Download className="size-4" /> {b.done.length > 1 ? 'Unduh semua (ZIP)' : 'Unduh'}
              </button>
            </div>
            <div className="space-y-2.5">
              {b.items.map((it) => (
                <ImageRow key={it.id} item={it} onRemove={() => b.remove(it.id)} onDownload={() => b.download(it.id)} />
              ))}
            </div>
            <FileDrop accept="image/*" multiple compact allowPaste onFiles={b.addFiles} title="+ Tambah foto lagi" />
          </>
        )}
      </div>
    </div>
  )
}
