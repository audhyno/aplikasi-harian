import { useCallback, useEffect, useRef, useState } from 'react'
import type { ImgItem } from '../components/ImageList'
import { readImageMeta } from '../components/ImageList'
import { downloadBlob, downloadZip, loadImage, uid } from './utils'

type Item = ImgItem & { key?: string }

export type Processor = (img: HTMLImageElement, item: ImgItem) => Promise<{ blob: Blob; width: number; height: number; name: string }>

const BAD = '__err'

export function useImageBatch(processor: Processor, settings: unknown) {
  const [items, setItems] = useState<Item[]>([])
  const [tick, setTick] = useState(0)
  const key = JSON.stringify(settings)
  const keyRef = useRef(key)
  const procRef = useRef(processor)
  const itemsRef = useRef(items)
  const doneKeys = useRef(new Map<string, string>())
  const running = useRef(false)
  procRef.current = processor
  keyRef.current = key
  itemsRef.current = items

  const addFiles = useCallback(async (files: File[]) => {
    for (const file of files) {
      try {
        const meta = await readImageMeta(file)
        setItems((prev) => [...prev, { id: uid(), file, ...meta, status: 'idle' }])
      } catch {
        const id = uid()
        doneKeys.current.set(id, BAD)
        setItems((prev) => [...prev, { id, file, url: '', width: 0, height: 0, status: 'error', error: 'Format tidak didukung', key: BAD }])
      }
    }
  }, [])

  useEffect(() => {
    const pending = () => itemsRef.current.find((i) => doneKeys.current.get(i.id) !== keyRef.current && doneKeys.current.get(i.id) !== BAD)
    const t = setTimeout(async () => {
      if (running.current) return
      running.current = true
      try {
        for (let target = pending(); target; target = pending()) {
          const current = keyRef.current
          const id = target.id
          setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'working' } : i)))
          try {
            const img = await loadImage(target.url)
            const res = await procRef.current(img, target)
            const outUrl = URL.createObjectURL(res.blob)
            doneKeys.current.set(id, current)
            setItems((prev) =>
              prev.map((i) => {
                if (i.id !== id) return i
                if (i.outUrl) URL.revokeObjectURL(i.outUrl)
                return { ...i, status: 'done', out: res.blob, outUrl, outName: res.name, outW: res.width, outH: res.height, key: current, error: undefined }
              }),
            )
          } catch (e) {
            doneKeys.current.set(id, current)
            setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'error', error: (e as Error).message || 'Gagal', key: current } : i)))
          }
          // let React commit so itemsRef reflects removals/additions
          await new Promise((r) => setTimeout(r, 0))
        }
      } finally {
        running.current = false
        if (pending()) setTick((x) => x + 1)
      }
    }, 280)
    return () => clearTimeout(t)
  }, [key, items.length, tick])

  const remove = (id: string) =>
    setItems((prev) => {
      const it = prev.find((i) => i.id === id)
      if (it?.url) URL.revokeObjectURL(it.url)
      if (it?.outUrl) URL.revokeObjectURL(it.outUrl)
      doneKeys.current.delete(id)
      return prev.filter((i) => i.id !== id)
    })
  const clear = () =>
    setItems((prev) => {
      prev.forEach((i) => {
        if (i.url) URL.revokeObjectURL(i.url)
        if (i.outUrl) URL.revokeObjectURL(i.outUrl)
      })
      doneKeys.current.clear()
      return []
    })
  const download = (id: string) => {
    const it = items.find((i) => i.id === id)
    if (it?.out && it.outName) downloadBlob(it.out, it.outName)
  }
  const done = items.filter((i) => i.status === 'done' && i.out)
  const downloadAll = async (zipName: string) => {
    if (done.length === 1) return downloadBlob(done[0].out!, done[0].outName!)
    await downloadZip(
      done.map((i) => ({ name: i.outName!, blob: i.out! })),
      zipName,
    )
  }
  const busy = items.some((i) => i.key !== BAD && (i.status === 'working' || i.key !== key))
  const totalIn = done.reduce((s, i) => s + i.file.size, 0)
  const totalOut = done.reduce((s, i) => s + (i.out?.size ?? 0), 0)

  return { items, addFiles, remove, clear, download, downloadAll, busy, done, totalIn, totalOut }
}
