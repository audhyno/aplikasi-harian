import { useEffect, useState } from 'react'
import Cropper, { type Area } from 'react-easy-crop'
import { Download, FlipHorizontal2, FlipVertical2, RefreshCw, RotateCcw, RotateCw, Upload } from 'lucide-react'
import { cx, FileDrop, Panel, Segmented, Slider, Spinner } from '../components/ui'
import { baseName, canvasToBlob, downloadBlob, formatBytes, FORMAT_EXT, loadImage, type ImageFormat } from '../lib/utils'

const RATIOS: { label: string; value: number | 'asli' }[] = [
  { label: 'Asli', value: 'asli' },
  { label: '1:1', value: 1 },
  { label: '4:5', value: 4 / 5 },
  { label: '3:4', value: 3 / 4 },
  { label: '2:3', value: 2 / 3 },
  { label: '9:16', value: 9 / 16 },
  { label: '4:3', value: 4 / 3 },
  { label: '3:2', value: 3 / 2 },
  { label: '16:9', value: 16 / 9 },
]

function norm(d: number) {
  return ((((d + 180) % 360) + 360) % 360) - 180
}

function rad(d: number) {
  return (d * Math.PI) / 180
}

async function cropImage(src: string, area: Area, rotation: number, flipH: boolean, flipV: boolean, format: ImageFormat, quality: number) {
  const image = await loadImage(src)
  const r = rad(rotation)
  const bw = Math.abs(Math.cos(r) * image.width) + Math.abs(Math.sin(r) * image.height)
  const bh = Math.abs(Math.sin(r) * image.width) + Math.abs(Math.cos(r) * image.height)
  const c = document.createElement('canvas')
  c.width = Math.round(bw)
  c.height = Math.round(bh)
  const ctx = c.getContext('2d')!
  ctx.translate(bw / 2, bh / 2)
  ctx.rotate(r)
  ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1)
  ctx.translate(-image.width / 2, -image.height / 2)
  ctx.drawImage(image, 0, 0)
  const out = document.createElement('canvas')
  out.width = Math.round(area.width)
  out.height = Math.round(area.height)
  const octx = out.getContext('2d')!
  if (format === 'image/jpeg') {
    octx.fillStyle = '#fff'
    octx.fillRect(0, 0, out.width, out.height)
  }
  octx.drawImage(c, area.x, area.y, area.width, area.height, 0, 0, out.width, out.height)
  return canvasToBlob(out, format, format === 'image/png' ? undefined : quality)
}

export default function PotongFoto() {
  const [file, setFile] = useState<File | null>(null)
  const [src, setSrc] = useState('')
  const [natural, setNatural] = useState({ w: 1, h: 1 })
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [flipH, setFlipH] = useState(false)
  const [flipV, setFlipV] = useState(false)
  const [ratio, setRatio] = useState<number | 'asli'>('asli')
  const [area, setArea] = useState<Area | null>(null)
  const [format, setFormat] = useState<ImageFormat>('image/jpeg')
  const [preview, setPreview] = useState<{ url: string; blob: Blob } | null>(null)
  const [busy, setBusy] = useState(false)

  const open = async (files: File[]) => {
    const f = files[0]
    if (!f) return
    if (src) URL.revokeObjectURL(src)
    const url = URL.createObjectURL(f)
    const img = await loadImage(url)
    setNatural({ w: img.naturalWidth, h: img.naturalHeight })
    setFile(f)
    setSrc(url)
    setFormat(f.type === 'image/png' ? 'image/png' : f.type === 'image/webp' ? 'image/webp' : 'image/jpeg')
    reset()
  }
  const reset = () => {
    setCrop({ x: 0, y: 0 })
    setZoom(1)
    setRotation(0)
    setFlipH(false)
    setFlipV(false)
  }

  // live preview of the result (debounced)
  useEffect(() => {
    if (!src || !area) return
    let cancelled = false
    const t = setTimeout(async () => {
      setBusy(true)
      const blob = await cropImage(src, area, rotation, flipH, flipV, format, 0.92)
      if (cancelled) return
      setPreview((p) => {
        if (p) URL.revokeObjectURL(p.url)
        return { url: URL.createObjectURL(blob), blob }
      })
      setBusy(false)
    }, 350)
    return () => {
      cancelled = true
      clearTimeout(t)
    }
  }, [src, area, rotation, flipH, flipV, format])

  const aspect = ratio === 'asli' ? (rotation % 180 === 0 ? natural.w / natural.h : natural.h / natural.w) : ratio

  if (!src)
    return <FileDrop accept="image/*" allowPaste onFiles={open} title="Pilih foto yang mau dipotong" hint="Atau tempel gambar dengan Ctrl+V" />

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-4">
        <div className="relative h-[52vh] min-h-[340px] overflow-hidden rounded-3xl bg-[conic-gradient(#e7e5e4_25%,#f5f5f4_0_50%,#e7e5e4_0_75%,#f5f5f4_0)] bg-[length:20px_20px] dark:bg-[conic-gradient(#292524_25%,#1c1917_0_50%,#292524_0_75%,#1c1917_0)]">
          <Cropper
            image={src}
            crop={crop}
            zoom={zoom}
            rotation={rotation}
            aspect={aspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onRotationChange={setRotation}
            onCropComplete={(_, px) => setArea(px)}
            minZoom={1}
            maxZoom={5}
            transform={[`translate(${crop.x}px, ${crop.y}px)`, `rotateZ(${rotation}deg)`, `rotateY(${flipH ? 180 : 0}deg)`, `rotateX(${flipV ? 180 : 0}deg)`, `scale(${zoom})`].join(' ')}
          />
        </div>
        <div className="card flex flex-wrap items-center gap-2 p-3">
          <button className="btn-soft" onClick={() => setRotation((r) => norm(r - 90))}>
            <RotateCcw className="size-4" /> 90°
          </button>
          <button className="btn-soft" onClick={() => setRotation((r) => norm(r + 90))}>
            <RotateCw className="size-4" /> 90°
          </button>
          <button className={cx('btn-soft', flipH && 'ring-2 ring-brand-500')} onClick={() => setFlipH((v) => !v)}>
            <FlipHorizontal2 className="size-4" /> Cermin
          </button>
          <button className={cx('btn-soft', flipV && 'ring-2 ring-brand-500')} onClick={() => setFlipV((v) => !v)}>
            <FlipVertical2 className="size-4" /> Balik
          </button>
          <button className="btn-ghost ml-auto" onClick={reset}>
            <RefreshCw className="size-4" /> Reset
          </button>
          <label className="btn-ghost cursor-pointer">
            <Upload className="size-4" /> Ganti foto
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files && open(Array.from(e.target.files))} />
          </label>
        </div>
      </div>
      <div className="space-y-5">
        <Panel title="Rasio">
          <div className="grid grid-cols-3 gap-1.5">
            {RATIOS.map((r) => (
              <button
                key={r.label}
                onClick={() => setRatio(r.value)}
                className={cx(
                  'rounded-xl border py-2 text-sm font-bold transition',
                  ratio === r.value ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200' : 'border-stone-200 hover:border-stone-300 dark:border-stone-700',
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
          <div className="mt-5 space-y-4">
            <Slider label="Zoom" value={zoom} onChange={setZoom} min={1} max={5} step={0.01} format={(v) => `${v.toFixed(1)}×`} />
            <Slider label="Putar halus" value={rotation} onChange={setRotation} min={-180} max={180} step={1} suffix="°" />
          </div>
        </Panel>
        <Panel title="Hasil">
          <div className="mb-4 grid aspect-video place-items-center overflow-hidden rounded-xl bg-stone-100 dark:bg-stone-800">
            {preview ? <img src={preview.url} alt="Hasil" className="size-full object-contain" /> : <Spinner />}
          </div>
          <div className="mb-4 flex items-center justify-between text-xs text-stone-500">
            <span className="tabular-nums">{area ? `${Math.round(area.width)} × ${Math.round(area.height)} px` : '—'}</span>
            <span className="flex items-center gap-1.5 tabular-nums">
              {busy && <Spinner className="size-3" />}
              {preview && formatBytes(preview.blob.size)}
            </span>
          </div>
          <Segmented
            full
            size="sm"
            value={format}
            onChange={setFormat}
            options={[
              { value: 'image/jpeg', label: 'JPG' },
              { value: 'image/png', label: 'PNG' },
              { value: 'image/webp', label: 'WebP' },
            ]}
          />
          <button
            className="btn-primary mt-4 w-full"
            disabled={!preview || busy}
            onClick={() => preview && file && downloadBlob(preview.blob, `${baseName(file.name)}-potong.${FORMAT_EXT[format]}`)}
          >
            <Download className="size-4" /> Unduh hasil
          </button>
        </Panel>
      </div>
    </div>
  )
}
