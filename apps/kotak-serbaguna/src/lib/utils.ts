export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)))
  const v = bytes / 1024 ** i
  return `${v.toFixed(v >= 100 || i === 0 ? 0 : v >= 10 ? 1 : 2).replace('.', ',')} ${units[i]}`
}

export function formatNumber(n: number, maxFrac = 2): string {
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: maxFrac }).format(n)
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export async function downloadZip(files: { name: string; blob: Blob }[], zipName: string) {
  const { default: JSZip } = await import('jszip')
  const zip = new JSZip()
  const used = new Set<string>()
  for (const f of files) {
    let name = f.name
    let n = 1
    while (used.has(name)) {
      const dot = f.name.lastIndexOf('.')
      name = dot > 0 ? `${f.name.slice(0, dot)} (${n})${f.name.slice(dot)}` : `${f.name} (${n})`
      n++
    }
    used.add(name)
    zip.file(name, f.blob)
  }
  const blob = await zip.generateAsync({ type: 'blob' })
  downloadBlob(blob, zipName)
}

export function baseName(filename: string): string {
  const dot = filename.lastIndexOf('.')
  return dot > 0 ? filename.slice(0, dot) : filename
}

export function loadImage(src: Blob | string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = typeof src === 'string' ? src : URL.createObjectURL(src)
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Gambar tidak bisa dibuka'))
    img.src = url
  })
}

export type ImageFormat = 'image/jpeg' | 'image/png' | 'image/webp'

export const FORMAT_EXT: Record<ImageFormat, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: ImageFormat, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Gagal membuat gambar'))), type, quality)
  })
}

export interface EncodeOptions {
  format: ImageFormat
  quality: number // 0..1
  width: number
  height: number
  background?: string
}

export async function encodeImage(img: HTMLImageElement | HTMLCanvasElement, opts: EncodeOptions): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(opts.width))
  canvas.height = Math.max(1, Math.round(opts.height))
  const ctx = canvas.getContext('2d')!
  if (opts.format === 'image/jpeg' || opts.background) {
    ctx.fillStyle = opts.background || '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  return canvasToBlob(canvas, opts.format, opts.format === 'image/png' ? undefined : opts.quality)
}

export function fitWithin(w: number, h: number, maxW: number, maxH: number) {
  const scale = Math.min(1, maxW > 0 ? maxW / w : 1, maxH > 0 ? maxH / h : 1)
  return { width: Math.round(w * scale), height: Math.round(h * scale) }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

export function uid() {
  return Math.random().toString(36).slice(2, 10)
}

export function parsePageRanges(input: string, max: number): number[] | null {
  const out: number[] = []
  const parts = input.split(/[,;\s]+/).filter(Boolean)
  if (!parts.length) return null
  for (const p of parts) {
    const m = p.match(/^(\d+)(?:-(\d+|akhir|end))?$/i)
    if (!m) return null
    const a = parseInt(m[1], 10)
    const b = m[2] ? (/^\d+$/.test(m[2]) ? parseInt(m[2], 10) : max) : a
    if (a < 1 || b < 1 || a > max || b > max) return null
    const [lo, hi] = a <= b ? [a, b] : [b, a]
    const seq: number[] = []
    for (let i = lo; i <= hi; i++) seq.push(i)
    if (a > b) seq.reverse()
    out.push(...seq)
  }
  return out
}
