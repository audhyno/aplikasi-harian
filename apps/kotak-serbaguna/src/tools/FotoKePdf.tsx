import { useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { ArrowDown, ArrowUp, FileDown, Trash2, X } from 'lucide-react'
import { FileDrop, Panel, Segmented, Spinner, useLocalState } from '../components/ui'
import { DragItem, useReorder } from '../components/Sortable'
import { pdfBlob } from '../lib/pdf'
import { downloadBlob, encodeImage, fitWithin, formatBytes, loadImage, uid } from '../lib/utils'

const MM = 72 / 25.4
const SIZES: Record<string, { name: string; w: number; h: number } | null> = {
  a4: { name: 'A4', w: 210 * MM, h: 297 * MM },
  f4: { name: 'F4 / Folio', w: 215 * MM, h: 330 * MM },
  letter: { name: 'Letter', w: 612, h: 792 },
  legal: { name: 'Legal', w: 612, h: 1008 },
  a5: { name: 'A5', w: 148 * MM, h: 210 * MM },
  foto: null,
}

interface Img {
  id: string
  file: File
  url: string
}

interface Settings {
  size: keyof typeof SIZES
  orient: 'auto' | 'potret' | 'lanskap'
  margin: number
  quality: 'tinggi' | 'sedang' | 'hemat'
}

export default function FotoKePdf() {
  const [imgs, setImgs] = useState<Img[]>([])
  const [s, setS] = useLocalState<Settings>('ks-img2pdf', { size: 'a4', orient: 'auto', margin: 10, quality: 'tinggi' })
  const [busy, setBusy] = useState(false)
  const [name, setName] = useState('dokumen')
  const [result, setResult] = useState<Blob | null>(null)
  const set = (p: Partial<Settings>) => {
    setS((o) => ({ ...o, ...p }))
    setResult(null)
  }
  const reorder = useReorder(imgs, (v) => {
    setImgs(v)
    setResult(null)
  })

  const add = (files: File[]) => {
    setImgs((p) => [...p, ...files.map((file) => ({ id: uid(), file, url: URL.createObjectURL(file) }))])
    setResult(null)
  }
  const remove = (id: string) => {
    setImgs((p) => p.filter((i) => i.id !== id))
    setResult(null)
  }

  const build = async () => {
    setBusy(true)
    try {
      const doc = await PDFDocument.create()
      const q = s.quality === 'tinggi' ? { q: 0.92, max: 3000 } : s.quality === 'sedang' ? { q: 0.8, max: 2000 } : { q: 0.65, max: 1400 }
      for (const it of imgs) {
        const img = await loadImage(it.url)
        const dim = fitWithin(img.naturalWidth, img.naturalHeight, q.max, q.max)
        const jpg = await encodeImage(img, { format: 'image/jpeg', quality: q.q, ...dim })
        const embedded = await doc.embedJpg(await jpg.arrayBuffer())
        const preset = SIZES[s.size]
        let pw: number
        let ph: number
        if (!preset) {
          // page follows photo ratio, longest side ~ A4 height
          const scale = (297 * MM) / Math.max(dim.width, dim.height)
          pw = dim.width * scale + s.margin * MM * 2
          ph = dim.height * scale + s.margin * MM * 2
        } else {
          const landscape = s.orient === 'lanskap' || (s.orient === 'auto' && dim.width > dim.height)
          pw = landscape ? preset.h : preset.w
          ph = landscape ? preset.w : preset.h
        }
        const page = doc.addPage([pw, ph])
        const m = s.margin * MM
        const aw = pw - m * 2
        const ah = ph - m * 2
        const sc = Math.min(aw / dim.width, ah / dim.height)
        const w = dim.width * sc
        const h = dim.height * sc
        page.drawImage(embedded, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h })
      }
      doc.setTitle(name)
      doc.setCreator('Kotak Serbaguna')
      const bytes = await doc.save()
      const blob = pdfBlob(bytes)
      setResult(blob)
      downloadBlob(blob, `${name || 'dokumen'}.pdf`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-4">
        {imgs.length === 0 ? (
          <FileDrop accept="image/*" multiple allowPaste onFiles={add} title="Pilih foto atau hasil scan" hint="Urutan bisa diatur setelahnya · tempel juga bisa (Ctrl+V)" />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {imgs.map((it, i) => (
                <DragItem key={it.id} index={i} reorder={reorder} className="group relative cursor-grab rounded-2xl active:cursor-grabbing">
                  <div className="card overflow-hidden p-2">
                    <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-stone-100 dark:bg-stone-800">
                      <img src={it.url} alt="" className="size-full object-contain" draggable={false} />
                      <span className="absolute top-2 left-2 grid size-7 place-items-center rounded-full bg-ink/80 text-xs font-bold text-white">{i + 1}</span>
                      <button onClick={() => remove(it.id)} className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-white/90 text-stone-600 opacity-0 shadow transition group-hover:opacity-100 hover:text-red-600 max-sm:opacity-100">
                        <X className="size-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1 px-1 pt-2">
                      <span className="min-w-0 flex-1 truncate text-xs text-stone-500">{it.file.name}</span>
                      <button className="rounded p-1 text-stone-400 hover:bg-stone-100 disabled:opacity-30 dark:hover:bg-stone-800" disabled={i === 0} onClick={() => reorder.move(i, i - 1)} aria-label="Naik">
                        <ArrowUp className="size-3.5" />
                      </button>
                      <button className="rounded p-1 text-stone-400 hover:bg-stone-100 disabled:opacity-30 dark:hover:bg-stone-800" disabled={i === imgs.length - 1} onClick={() => reorder.move(i, i + 1)} aria-label="Turun">
                        <ArrowDown className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </DragItem>
              ))}
            </div>
            <FileDrop accept="image/*" multiple compact allowPaste onFiles={add} title="+ Tambah foto" />
            <p className="text-xs text-stone-500">Seret kartu untuk mengubah urutan halaman (di HP pakai tombol panah).</p>
          </>
        )}
      </div>
      <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
        <Panel title="Pengaturan halaman">
          <div className="space-y-5">
            <label className="block">
              <span className="label">Ukuran kertas</span>
              <select className="input" value={s.size} onChange={(e) => set({ size: e.target.value as Settings['size'] })}>
                {Object.entries(SIZES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v ? v.name : 'Sesuai ukuran foto'}
                  </option>
                ))}
              </select>
            </label>
            {s.size !== 'foto' && (
              <div>
                <span className="label">Orientasi</span>
                <Segmented
                  full
                  size="sm"
                  value={s.orient}
                  onChange={(v) => set({ orient: v })}
                  options={[
                    { value: 'auto', label: 'Otomatis' },
                    { value: 'potret', label: 'Potret' },
                    { value: 'lanskap', label: 'Lanskap' },
                  ]}
                />
              </div>
            )}
            <div>
              <span className="label">Margin</span>
              <Segmented
                full
                size="sm"
                value={s.margin}
                onChange={(v) => set({ margin: v })}
                options={[
                  { value: 0, label: 'Tanpa' },
                  { value: 10, label: 'Kecil' },
                  { value: 20, label: 'Sedang' },
                  { value: 30, label: 'Lebar' },
                ]}
              />
            </div>
            <div>
              <span className="label">Kualitas gambar</span>
              <Segmented
                full
                size="sm"
                value={s.quality}
                onChange={(v) => set({ quality: v })}
                options={[
                  { value: 'tinggi', label: 'Tinggi' },
                  { value: 'sedang', label: 'Sedang' },
                  { value: 'hemat', label: 'Hemat' },
                ]}
              />
            </div>
            <label className="block">
              <span className="label">Nama file</span>
              <div className="flex items-center gap-2">
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
                <span className="text-sm text-stone-400">.pdf</span>
              </div>
            </label>
          </div>
        </Panel>
        <div className="card space-y-3 p-4">
          <button className="btn-primary w-full py-3" disabled={!imgs.length || busy} onClick={build}>
            {busy ? <Spinner /> : <FileDown className="size-4" />} {busy ? 'Membuat PDF…' : `Buat PDF (${imgs.length} halaman)`}
          </button>
          {result && <p className="text-center text-xs text-emerald-600">✓ PDF siap · {formatBytes(result.size)} · sudah diunduh</p>}
          {imgs.length > 0 && (
            <button className="btn-ghost w-full" onClick={() => setImgs([])}>
              <Trash2 className="size-4" /> Kosongkan
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
