import { useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { ArrowDown, ArrowUp, FileText, GripVertical, Merge, Trash2 } from 'lucide-react'
import { FileDrop, Note, Spinner } from '../components/ui'
import { DragItem, useReorder } from '../components/Sortable'
import { openPdfJs, pdfBlob, renderThumb } from '../lib/pdf'
import { downloadBlob, formatBytes, uid } from '../lib/utils'

interface Item {
  id: string
  file: File
  data: ArrayBuffer
  pages: number
  thumb?: string
  error?: string
}

export default function GabungPdf() {
  const [items, setItems] = useState<Item[]>([])
  const [busy, setBusy] = useState(false)
  const [name, setName] = useState('gabungan')
  const [msg, setMsg] = useState('')
  const reorder = useReorder(items, setItems)

  const add = async (files: File[]) => {
    for (const file of files) {
      const data = await file.arrayBuffer()
      const id = uid()
      try {
        const doc = await openPdfJs(data)
        const thumb = await renderThumb(doc, 1, 160)
        setItems((p) => [...p, { id, file, data, pages: doc.numPages, thumb }])
        void doc.loadingTask.destroy()
      } catch {
        setItems((p) => [...p, { id, file, data, pages: 0, error: 'PDF rusak atau terkunci password' }])
      }
    }
  }

  const merge = async () => {
    setBusy(true)
    setMsg('')
    try {
      const out = await PDFDocument.create()
      for (const it of items) {
        if (it.error) continue
        const src = await PDFDocument.load(it.data, { ignoreEncryption: true })
        const pages = await out.copyPages(src, src.getPageIndices())
        pages.forEach((p) => out.addPage(p))
      }
      out.setCreator('Kotak Serbaguna')
      const blob = pdfBlob(await out.save())
      downloadBlob(blob, `${name || 'gabungan'}.pdf`)
      setMsg(`✓ Berhasil! ${out.getPageCount()} halaman · ${formatBytes(blob.size)}`)
    } catch (e) {
      setMsg('Gagal menggabungkan: ' + (e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const valid = items.filter((i) => !i.error)
  const totalPages = valid.reduce((s, i) => s + i.pages, 0)

  if (!items.length) return <FileDrop accept="application/pdf,.pdf" multiple onFiles={add} title="Pilih file PDF yang mau digabung" hint="Pilih 2 file atau lebih · urutan bisa diatur" />

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="space-y-3">
        {items.map((it, i) => (
          <DragItem key={it.id} index={i} reorder={reorder} className="rounded-2xl">
            <div className="card flex items-center gap-3 p-3">
              <GripVertical className="size-5 shrink-0 cursor-grab text-stone-300 dark:text-stone-600" />
              <div className="grid h-16 w-12 shrink-0 place-items-center overflow-hidden rounded-lg border border-stone-200 bg-white dark:border-stone-700">
                {it.thumb ? <img src={it.thumb} alt="" className="size-full object-cover" /> : <FileText className="size-5 text-stone-400" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                  <span className="mr-1.5 text-brand-600">{i + 1}.</span>
                  {it.file.name}
                </p>
                <p className="text-xs text-stone-500">{it.error ? <span className="text-red-600">{it.error}</span> : `${it.pages} halaman · ${formatBytes(it.file.size)}`}</p>
              </div>
              <div className="flex">
                <button className="rounded-lg p-2 text-stone-400 hover:bg-stone-100 disabled:opacity-30 dark:hover:bg-stone-800" disabled={i === 0} onClick={() => reorder.move(i, i - 1)} aria-label="Naik">
                  <ArrowUp className="size-4" />
                </button>
                <button className="rounded-lg p-2 text-stone-400 hover:bg-stone-100 disabled:opacity-30 dark:hover:bg-stone-800" disabled={i === items.length - 1} onClick={() => reorder.move(i, i + 1)} aria-label="Turun">
                  <ArrowDown className="size-4" />
                </button>
                <button className="rounded-lg p-2 text-stone-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10" onClick={() => setItems((p) => p.filter((x) => x.id !== it.id))} aria-label="Hapus">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          </DragItem>
        ))}
        <FileDrop accept="application/pdf,.pdf" multiple compact onFiles={add} title="+ Tambah PDF lagi" />
      </div>
      <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="card space-y-4 p-5">
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl bg-stone-50 p-3 dark:bg-stone-800/60">
              <div className="text-2xl font-extrabold">{valid.length}</div>
              <div className="text-xs text-stone-500">file</div>
            </div>
            <div className="rounded-xl bg-brand-50 p-3 dark:bg-brand-500/10">
              <div className="text-2xl font-extrabold text-brand-700 dark:text-brand-300">{totalPages}</div>
              <div className="text-xs text-stone-500">halaman total</div>
            </div>
          </div>
          <label className="block">
            <span className="label">Nama file hasil</span>
            <div className="flex items-center gap-2">
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
              <span className="text-sm text-stone-400">.pdf</span>
            </div>
          </label>
          <button className="btn-primary w-full py-3" disabled={valid.length < 2 || busy} onClick={merge}>
            {busy ? <Spinner /> : <Merge className="size-4" />} {busy ? 'Menggabungkan…' : 'Gabungkan & unduh'}
          </button>
          {valid.length < 2 && <Note>Tambahkan minimal 2 PDF.</Note>}
          {msg && <Note tone={msg.startsWith('✓') ? 'ok' : 'warn'}>{msg}</Note>}
        </div>
      </div>
    </div>
  )
}
