import { useEffect, useRef, useState } from 'react'
import { openPdfJs, renderThumb, type PdfJsDoc } from './pdf'

export function useSinglePdf() {
  const [file, setFile] = useState<File | null>(null)
  const [data, setData] = useState<ArrayBuffer | null>(null)
  const [doc, setDoc] = useState<PdfJsDoc | null>(null)
  const [pages, setPages] = useState(0)
  const [thumbs, setThumbs] = useState<Record<number, string>>({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const gen = useRef(0)

  const open = async (files: File[]) => {
    const f = files[0]
    if (!f) return
    const my = ++gen.current
    setLoading(true)
    setError('')
    setThumbs({})
    try {
      const buf = await f.arrayBuffer()
      const d = await openPdfJs(buf)
      if (my !== gen.current) return
      setFile(f)
      setData(buf)
      setDoc(d)
      setPages(d.numPages)
    } catch {
      setError('File PDF tidak bisa dibuka. Mungkin rusak atau dikunci password.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!doc) return
    const my = gen.current
    let cancelled = false
    ;(async () => {
      for (let i = 1; i <= doc.numPages; i++) {
        if (cancelled || my !== gen.current) return
        try {
          const t = await renderThumb(doc, i, 200)
          if (cancelled) return
          setThumbs((p) => ({ ...p, [i]: t }))
        } catch {
          /* skip */
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [doc])

  const reset = () => {
    gen.current++
    void doc?.loadingTask.destroy()
    setFile(null)
    setData(null)
    setDoc(null)
    setPages(0)
    setThumbs({})
  }

  return { file, data, doc, pages, thumbs, error, loading, open, reset }
}
