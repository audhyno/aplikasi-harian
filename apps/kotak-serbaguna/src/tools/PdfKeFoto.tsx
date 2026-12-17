import { useEffect, useState } from 'react'
import { Download, FileText, ImageDown, X } from 'lucide-react'
import { cx, FileDrop, Note, Panel, Segmented, Spinner } from '../components/ui'
import { renderPage } from '../lib/pdf'
import { useSinglePdf } from '../lib/useSinglePdf'
import { baseName, canvasToBlob, downloadBlob, downloadZip, formatBytes, parsePageRanges } from '../lib/utils'

interface Out {
  page: number
  blob: Blob
  url: string
  w: number
  h: number
}

export default function PdfKeFoto() {
  const pdf = useSinglePdf()
  const [format, setFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg')
  const [dpi, setDpi] = useState(150)
  const [range, setRange] = useState('')
  const [outs, setOuts] = useState<Out[]>([])
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)

  useEffect(() => {
    setOuts((o) => {
      o.forEach((x) => URL.revokeObjectURL(x.url))
      return []
    })
    setRange('')
  }, [pdf.file])

  const pagesToDo = range.trim() ? parsePageRanges(range, pdf.pages) : Array.from({ length: pdf.pages }, (_, i) => i + 1)

  const run = async () => {
    if (!pdf.doc || !pagesToDo) return
    outs.forEach((x) => URL.revokeObjectURL(x.url))
    setOuts([])
    const list = [...new Set(pagesToDo)]
    setProgress({ done: 0, total: list.length })
    const res: Out[] = []
    for (const n of list) {
      const canvas = await renderPage(pdf.doc, n, dpi / 72)
      const blob = await canvasToBlob(canvas, format, 0.92)
      const o = { page: n, blob, url: URL.createObjectURL(blob), w: canvas.width, h: canvas.height }
      res.push(o)
      setOuts([...res])
      setProgress({ done: res.length, total: list.length })
      canvas.width = canvas.height = 0
    }
    setProgress(null)
  }

  const ext = format === 'image/png' ? 'png' : 'jpg'
  const base = pdf.file ? baseName(pdf.file.name) : 'halaman'
  const downloadAll = () =>
    outs.length === 1
      ? downloadBlob(outs[0].blob, `${base}-hal-${outs[0].page}.${ext}`)
      : downloadZip(
          outs.map((o) => ({ name: `${base}-hal-${String(o.page).padStart(3, '0')}.${ext}`, blob: o.blob })),
          `${base}-gambar.zip`,
        )

  if (!pdf.file)
    return (
      <div className="space-y-3">
        <FileDrop accept="application/pdf,.pdf" onFiles={pdf.open} title={pdf.loading ? 'Membuka PDF…' : 'Pilih file PDF'} hint="Setiap halaman akan diubah jadi gambar" />
        {pdf.error && <Note tone="warn">{pdf.error}</Note>}
      </div>
    )

  return (
    <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
      <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="card flex items-center gap-3 p-3 pl-4">
          <FileText className="size-5 text-orange-600" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{pdf.file.name}</p>
            <p className="text-xs text-stone-500">{pdf.pages} halaman</p>
          </div>
          <button className="rounded-lg p-2 text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800" onClick={pdf.reset} aria-label="Ganti file">
            <X className="size-4" />
          </button>
        </div>
        <Panel title="Pengaturan">
          <div className="space-y-5">
            <div>
              <span className="label">Format</span>
              <Segmented
                full
                value={format}
                onChange={setFormat}
                options={[
                  { value: 'image/jpeg', label: 'JPG' },
                  { value: 'image/png', label: 'PNG' },
                ]}
              />
            </div>
            <div>
              <span className="label">Resolusi</span>
              <Segmented
                full
                size="sm"
                value={dpi}
                onChange={setDpi}
                options={[
                  { value: 72, label: 'Layar' },
                  { value: 150, label: 'Standar' },
                  { value: 220, label: 'Tajam' },
                  { value: 300, label: 'Cetak' },
                ]}
              />
              <p className="mt-1.5 text-xs text-stone-500">{dpi} DPI</p>
            </div>
            <label className="block">
              <span className="label">Halaman (kosongkan = semua)</span>
              <input className={cx('input', !pagesToDo && 'border-red-400')} placeholder={`mis. 1-3, 5 (dari ${pdf.pages})`} value={range} onChange={(e) => setRange(e.target.value)} />
            </label>
            <button className="btn-primary w-full py-3" disabled={!pagesToDo || !!progress} onClick={run}>
              {progress ? <Spinner /> : <ImageDown className="size-4" />}
              {progress ? `Mengubah ${progress.done}/${progress.total}…` : `Ubah ${pagesToDo?.length ?? 0} halaman`}
            </button>
          </div>
        </Panel>
      </div>
      <div className="space-y-4">
        {outs.length > 0 && (
          <div className="card flex items-center justify-between gap-3 p-3 pl-4">
            <span className="text-sm font-semibold">
              {outs.length} gambar · {formatBytes(outs.reduce((s, o) => s + o.blob.size, 0))}
            </span>
            <button className="btn-primary" disabled={!!progress} onClick={downloadAll}>
              <Download className="size-4" /> {outs.length > 1 ? 'Unduh semua (ZIP)' : 'Unduh'}
            </button>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {(outs.length ? outs : []).map((o) => (
            <div key={o.page} className="card animate-fade-up p-2">
              <div className="grid aspect-[3/4] place-items-center overflow-hidden rounded-xl bg-stone-100 dark:bg-stone-800">
                <img src={o.url} alt={`Halaman ${o.page}`} className="max-h-full max-w-full object-contain" />
              </div>
              <div className="flex items-center justify-between px-1 pt-2">
                <span className="text-xs">
                  <b>Hal. {o.page}</b> <span className="text-stone-400">{formatBytes(o.blob.size)}</span>
                </span>
                <button className="rounded-md p-1.5 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800" onClick={() => downloadBlob(o.blob, `${base}-hal-${o.page}.${ext}`)} aria-label="Unduh">
                  <Download className="size-4" />
                </button>
              </div>
            </div>
          ))}
          {!outs.length &&
            Array.from({ length: Math.min(pdf.pages, 8) }, (_, i) => i + 1).map((n) => (
              <div key={n} className="card p-2 opacity-70">
                <div className="grid aspect-[3/4] place-items-center overflow-hidden rounded-xl bg-stone-100 dark:bg-stone-800">
                  {pdf.thumbs[n] ? <img src={pdf.thumbs[n]} alt="" className="max-h-full max-w-full object-contain" /> : <Spinner className="text-stone-400" />}
                </div>
                <div className="px-1 pt-2 text-xs text-stone-500">Hal. {n}</div>
              </div>
            ))}
        </div>
      </div>
    </div>
  )
}
