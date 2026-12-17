import { useEffect, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { Check, FileText, Scissors, X } from 'lucide-react'
import { cx, FileDrop, Note, Panel, Segmented, Spinner } from '../components/ui'
import { pdfBlob } from '../lib/pdf'
import { useSinglePdf } from '../lib/useSinglePdf'
import { baseName, downloadBlob, downloadZip, formatBytes, parsePageRanges } from '../lib/utils'

type Mode = 'pilih' | 'semua' | 'per'

function toRangeText(sel: number[]) {
  const s = [...sel].sort((a, b) => a - b)
  const out: string[] = []
  for (let i = 0; i < s.length; i++) {
    let j = i
    while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++
    out.push(j > i ? `${s[i]}-${s[j]}` : `${s[i]}`)
    i = j
  }
  return out.join(', ')
}

export default function PecahPdf() {
  const pdf = useSinglePdf()
  const [mode, setMode] = useState<Mode>('pilih')
  const [selected, setSelected] = useState<number[]>([])
  const [rangeText, setRangeText] = useState('')
  const [every, setEvery] = useState(2)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    setSelected([])
    setRangeText('')
    setMsg('')
  }, [pdf.file])

  const toggle = (n: number) => {
    const next = selected.includes(n) ? selected.filter((x) => x !== n) : [...selected, n].sort((a, b) => a - b)
    setSelected(next)
    setRangeText(toRangeText(next))
  }

  const onRange = (v: string) => {
    setRangeText(v)
    const parsed = parsePageRanges(v, pdf.pages)
    if (parsed) setSelected([...new Set(parsed)])
  }
  const rangeValid = !rangeText || parsePageRanges(rangeText, pdf.pages) !== null

  const extract = async (src: PDFDocument, pageNums: number[]) => {
    const out = await PDFDocument.create()
    const pages = await out.copyPages(src, pageNums.map((n) => n - 1))
    pages.forEach((p) => out.addPage(p))
    return pdfBlob(await out.save())
  }

  const run = async () => {
    if (!pdf.data || !pdf.file) return
    setBusy(true)
    setMsg('')
    try {
      const src = await PDFDocument.load(pdf.data, { ignoreEncryption: true })
      const base = baseName(pdf.file.name)
      if (mode === 'pilih') {
        const order = parsePageRanges(rangeText, pdf.pages) ?? selected
        const blob = await extract(src, order)
        downloadBlob(blob, `${base}-hal-${toRangeText(selected).replace(/\s/g, '')}.pdf`)
        setMsg(`✓ ${order.length} halaman diambil · ${formatBytes(blob.size)}`)
      } else {
        const groups: number[][] = []
        const size = mode === 'semua' ? 1 : Math.max(1, every)
        for (let i = 1; i <= pdf.pages; i += size) groups.push(Array.from({ length: Math.min(size, pdf.pages - i + 1) }, (_, k) => i + k))
        const files: { name: string; blob: Blob }[] = []
        for (const g of groups) {
          const label = g.length === 1 ? `${g[0]}` : `${g[0]}-${g[g.length - 1]}`
          files.push({ name: `${base}-hal-${label}.pdf`, blob: await extract(src, g) })
        }
        await downloadZip(files, `${base}-terpisah.zip`)
        setMsg(`✓ Dipisah jadi ${files.length} file (ZIP)`)
      }
    } catch (e) {
      setMsg('Gagal: ' + (e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (!pdf.file)
    return (
      <div className="space-y-3">
        <FileDrop accept="application/pdf,.pdf" onFiles={pdf.open} title={pdf.loading ? 'Membuka PDF…' : 'Pilih file PDF'} hint="Kamu bisa pilih halaman dengan klik pratinjaunya" />
        {pdf.error && <Note tone="warn">{pdf.error}</Note>}
      </div>
    )

  const canRun = mode === 'pilih' ? selected.length > 0 && rangeValid : true

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-4">
        <div className="card flex items-center gap-3 p-3 pl-4">
          <FileText className="size-5 text-orange-600" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{pdf.file.name}</p>
            <p className="text-xs text-stone-500">
              {pdf.pages} halaman · {formatBytes(pdf.file.size)}
            </p>
          </div>
          <button className="btn-ghost" onClick={pdf.reset}>
            <X className="size-4" /> Ganti
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: pdf.pages }, (_, i) => i + 1).map((n) => {
            const on = mode === 'pilih' && selected.includes(n)
            return (
              <button
                key={n}
                onClick={() => mode === 'pilih' && toggle(n)}
                className={cx(
                  'group relative overflow-hidden rounded-2xl border-2 bg-white p-1.5 text-left transition dark:bg-stone-900',
                  on ? 'border-brand-500 shadow-lift' : 'border-transparent shadow-soft hover:border-stone-300 dark:hover:border-stone-600',
                  mode !== 'pilih' && 'cursor-default',
                )}
              >
                <div className="grid aspect-[3/4] place-items-center overflow-hidden rounded-xl bg-stone-100 dark:bg-stone-800">
                  {pdf.thumbs[n] ? <img src={pdf.thumbs[n]} alt={`Halaman ${n}`} className="size-full object-contain" /> : <Spinner className="text-stone-400" />}
                </div>
                <div className="flex items-center justify-between px-1 pt-1.5 text-xs font-bold text-stone-500">
                  Hal. {n}
                  {mode === 'pilih' && (
                    <span className={cx('grid size-5 place-items-center rounded-full border-2 transition', on ? 'border-brand-600 bg-brand-600 text-white' : 'border-stone-300 dark:border-stone-600')}>
                      {on && <Check className="size-3" strokeWidth={3} />}
                    </span>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>
      <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <Panel title="Cara memecah">
          <div className="space-y-4">
            <Segmented
              full
              size="sm"
              value={mode}
              onChange={setMode}
              options={[
                { value: 'pilih', label: 'Ambil halaman' },
                { value: 'semua', label: 'Per halaman' },
                { value: 'per', label: 'Per N hal.' },
              ]}
            />
            {mode === 'pilih' && (
              <>
                <label className="block">
                  <span className="label">Halaman yang diambil</span>
                  <input className={cx('input', !rangeValid && 'border-red-400 focus:border-red-500')} placeholder="mis. 1-3, 5, 8-akhir" value={rangeText} onChange={(e) => onRange(e.target.value)} />
                  <span className="mt-1.5 block text-xs text-stone-500">Klik pratinjau atau ketik rentang. {selected.length} halaman dipilih.</span>
                </label>
                <div className="flex gap-2">
                  <button className="btn-soft flex-1 text-xs" onClick={() => onRange(`1-${pdf.pages}`)}>
                    Pilih semua
                  </button>
                  <button className="btn-soft flex-1 text-xs" onClick={() => onRange(Array.from({ length: pdf.pages }, (_, i) => i + 1).filter((n) => n % 2 === 1).join(','))}>
                    Ganjil
                  </button>
                  <button className="btn-soft flex-1 text-xs" onClick={() => onRange(Array.from({ length: pdf.pages }, (_, i) => i + 1).filter((n) => n % 2 === 0).join(','))}>
                    Genap
                  </button>
                  <button className="btn-soft flex-1 text-xs" onClick={() => onRange('')}>
                    Reset
                  </button>
                </div>
              </>
            )}
            {mode === 'semua' && <Note>Setiap halaman jadi file PDF sendiri ({pdf.pages} file, dikemas dalam ZIP).</Note>}
            {mode === 'per' && (
              <label className="block">
                <span className="label">Setiap berapa halaman?</span>
                <input className="input" type="number" min={1} max={pdf.pages} value={every} onChange={(e) => setEvery(Number(e.target.value))} />
                <span className="mt-1.5 block text-xs text-stone-500">Hasilnya {Math.ceil(pdf.pages / Math.max(1, every))} file.</span>
              </label>
            )}
            <button className="btn-primary w-full py-3" disabled={!canRun || busy} onClick={run}>
              {busy ? <Spinner /> : <Scissors className="size-4" />} {busy ? 'Memproses…' : 'Pecah & unduh'}
            </button>
            {msg && <Note tone={msg.startsWith('✓') ? 'ok' : 'warn'}>{msg}</Note>}
          </div>
        </Panel>
      </div>
    </div>
  )
}
