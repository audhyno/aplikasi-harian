import { useEffect, useState } from 'react'
import { degrees, PDFDocument } from 'pdf-lib'
import { ArrowDownUp, Copy, FileDown, FileText, RotateCcw, RotateCw, Trash2, Undo2, X } from 'lucide-react'
import { cx, FileDrop, Note, Spinner } from '../components/ui'
import { DragItem, useReorder } from '../components/Sortable'
import { pdfBlob } from '../lib/pdf'
import { useSinglePdf } from '../lib/useSinglePdf'
import { baseName, downloadBlob, formatBytes, uid } from '../lib/utils'

interface P {
  key: string
  orig: number
  rot: number
  deleted: boolean
}

const fresh = (n: number): P[] => Array.from({ length: n }, (_, i) => ({ key: uid(), orig: i + 1, rot: 0, deleted: false }))

export default function AturHalamanPdf() {
  const pdf = useSinglePdf()
  const [pages, setPages] = useState<P[]>([])
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const reorder = useReorder(pages, setPages)

  useEffect(() => {
    setPages(fresh(pdf.pages))
    setMsg('')
  }, [pdf.pages, pdf.file])

  const upd = (key: string, f: (p: P) => Partial<P>) => setPages((ps) => ps.map((p) => (p.key === key ? { ...p, ...f(p) } : p)))
  const kept = pages.filter((p) => !p.deleted)
  const changed = pages.some((p, i) => p.orig !== i + 1 || p.rot || p.deleted) || pages.length !== pdf.pages

  const save = async () => {
    if (!pdf.data || !pdf.file) return
    setBusy(true)
    try {
      const src = await PDFDocument.load(pdf.data, { ignoreEncryption: true })
      const out = await PDFDocument.create()
      const copied = await out.copyPages(
        src,
        kept.map((p) => p.orig - 1),
      )
      copied.forEach((pg, i) => {
        const r = kept[i].rot
        if (r) pg.setRotation(degrees((((pg.getRotation().angle + r) % 360) + 360) % 360))
        out.addPage(pg)
      })
      const blob = pdfBlob(await out.save())
      downloadBlob(blob, `${baseName(pdf.file.name)}-diatur.pdf`)
      setMsg(`✓ Tersimpan · ${kept.length} halaman · ${formatBytes(blob.size)}`)
    } catch (e) {
      setMsg('Gagal: ' + (e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (!pdf.file)
    return (
      <div className="space-y-3">
        <FileDrop accept="application/pdf,.pdf" onFiles={pdf.open} title={pdf.loading ? 'Membuka PDF…' : 'Pilih file PDF'} hint="Urutkan, putar, gandakan, atau hapus halaman" />
        {pdf.error && <Note tone="warn">{pdf.error}</Note>}
      </div>
    )

  return (
    <div className="space-y-4">
      <div className="card sticky top-[72px] z-10 flex flex-wrap items-center gap-2 p-3 pl-4">
        <FileText className="size-5 text-orange-600" />
        <div className="mr-auto min-w-0">
          <p className="max-w-[40ch] truncate text-sm font-semibold">{pdf.file.name}</p>
          <p className="text-xs text-stone-500">
            {kept.length} dari {pages.length} halaman dipakai
          </p>
        </div>
        <button className="btn-soft text-xs" onClick={() => setPages((ps) => ps.map((p) => ({ ...p, rot: (p.rot + 90) % 360 })))}>
          <RotateCw className="size-4" /> Putar semua
        </button>
        <button className="btn-soft text-xs" onClick={() => setPages((ps) => ps.slice().reverse())}>
          <ArrowDownUp className="size-4" /> Balik urutan
        </button>
        <button className="btn-soft text-xs" disabled={!changed} onClick={() => setPages(fresh(pdf.pages))}>
          <Undo2 className="size-4" /> Reset
        </button>
        <button className="btn-ghost text-xs" onClick={pdf.reset}>
          <X className="size-4" /> Ganti file
        </button>
        <button className="btn-primary" disabled={!kept.length || busy} onClick={save}>
          {busy ? <Spinner /> : <FileDown className="size-4" />} Simpan PDF
        </button>
      </div>
      {msg && <Note tone={msg.startsWith('✓') ? 'ok' : 'warn'}>{msg}</Note>}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
        {pages.map((p, i) => (
          <DragItem key={p.key} index={i} reorder={reorder} className="rounded-2xl">
            <div className={cx('card group cursor-grab p-2 active:cursor-grabbing', p.deleted && 'opacity-50')}>
              <div className="relative grid aspect-[3/4] place-items-center overflow-hidden rounded-xl bg-stone-100 dark:bg-stone-800">
                {pdf.thumbs[p.orig] ? (
                  <img
                    src={pdf.thumbs[p.orig]}
                    alt=""
                    draggable={false}
                    className="max-h-full max-w-full object-contain shadow transition-transform duration-300"
                    style={{ transform: `rotate(${p.rot}deg) scale(${p.rot % 180 ? 0.75 : 1})` }}
                  />
                ) : (
                  <Spinner className="text-stone-400" />
                )}
                {p.deleted && (
                  <div className="absolute inset-0 grid place-items-center bg-red-500/15">
                    <span className="rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold text-white">Dihapus</span>
                  </div>
                )}
                <span className="absolute top-2 left-2 rounded-md bg-ink/80 px-1.5 py-0.5 text-[11px] font-bold text-white">{i + 1}</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="pl-1 text-[11px] text-stone-400">asli hal. {p.orig}</span>
                <div className="flex">
                  <IconBtn label="Putar kiri" onClick={() => upd(p.key, (x) => ({ rot: (x.rot + 270) % 360 }))}>
                    <RotateCcw className="size-3.5" />
                  </IconBtn>
                  <IconBtn label="Putar kanan" onClick={() => upd(p.key, (x) => ({ rot: (x.rot + 90) % 360 }))}>
                    <RotateCw className="size-3.5" />
                  </IconBtn>
                  <IconBtn label="Gandakan" onClick={() => setPages((ps) => [...ps.slice(0, i + 1), { ...p, key: uid() }, ...ps.slice(i + 1)])}>
                    <Copy className="size-3.5" />
                  </IconBtn>
                  <IconBtn label={p.deleted ? 'Kembalikan' : 'Hapus'} danger={!p.deleted} onClick={() => upd(p.key, (x) => ({ deleted: !x.deleted }))}>
                    {p.deleted ? <Undo2 className="size-3.5" /> : <Trash2 className="size-3.5" />}
                  </IconBtn>
                </div>
              </div>
            </div>
          </DragItem>
        ))}
      </div>
      <p className="text-center text-xs text-stone-500">Seret halaman untuk mengubah urutan.</p>
    </div>
  )
}

function IconBtn({ children, onClick, label, danger }: { children: React.ReactNode; onClick: () => void; label: string; danger?: boolean }) {
  return (
    <button
      title={label}
      aria-label={label}
      onClick={onClick}
      className={cx('rounded-md p-1.5 text-stone-400 transition hover:bg-stone-100 dark:hover:bg-stone-800', danger ? 'hover:text-red-600' : 'hover:text-stone-700 dark:hover:text-stone-200')}
    >
      {children}
    </button>
  )
}
