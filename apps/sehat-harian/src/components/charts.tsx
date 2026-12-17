import { useLayoutEffect, useRef, useState } from 'react'
import { cx } from './ui'

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    setW(el.clientWidth)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

function niceStep(raw: number) {
  if (raw <= 0) return 1
  const p = Math.pow(10, Math.floor(Math.log10(raw)))
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= raw) return m * p
  return 10 * p
}
/** evenly spaced round ticks covering [lo, hi] */
function niceTicks(lo: number, hi: number, count = 3) {
  const step = niceStep((hi - lo) / count)
  const a = Math.floor(lo / step) * step
  const b = Math.ceil(hi / step) * step
  const out: number[] = []
  for (let v = a; v <= b + step / 2; v += step) out.push(+v.toFixed(6))
  return out
}
const fmtAxis = (t: number) => (t >= 1000 ? `${fmtN(t / 1000)}rb` : fmtN(t))

const fmtN = (n: number) => n.toLocaleString('id-ID', { maximumFractionDigits: 1 })

export interface BarDatum {
  key: string
  label: string // axis label
  title: string // tooltip title
  value: number
}

/** Single-series bar chart with optional target line and per-bar hover tooltip */
export function BarChart({
  data,
  target,
  unit,
  height = 180,
  barClass = 'fill-rose-500 dark:fill-rose-400',
  targetLabel = 'Target',
  highlight,
}: {
  data: BarDatum[]
  target?: number
  unit: string
  height?: number
  barClass?: string
  targetLabel?: string
  highlight?: string
}) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const padL = 40
  const padB = 24
  const padT = 10
  const W = Math.max(0, width)
  const H = height
  const innerW = Math.max(1, W - padL - 4)
  const innerH = H - padB - padT
  const ticks = niceTicks(0, Math.max(1, target ?? 0, ...data.map((d) => d.value)) * 1.02)
  const max = ticks[ticks.length - 1]
  const y = (v: number) => padT + innerH - (v / max) * innerH
  const slot = innerW / Math.max(1, data.length)
  const bw = Math.max(3, Math.min(28, slot - 2 - slot * 0.35))
  const labelEvery = Math.ceil(data.length / Math.max(1, Math.floor(innerW / 34)))

  return (
    <div ref={ref} className="relative w-full select-none" style={{ height: H }}>
      {W > 0 && (
        <svg width={W} height={H} className="overflow-visible" role="img" aria-label={`Grafik batang ${unit}`}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={padL} x2={W} y1={y(t)} y2={y(t)} className="stroke-rose-950/[0.07] dark:stroke-white/[0.07]" strokeWidth={1} />
              <text x={padL - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-stone-400 text-[10px] font-semibold tabular-nums">
                {fmtAxis(t)}
              </text>
            </g>
          ))}
          {data.map((d, i) => {
            const cx0 = padL + slot * i + slot / 2
            const h = Math.max(0, padT + innerH - y(d.value))
            const r = Math.min(4, bw / 2, h)
            const x0 = cx0 - bw / 2
            const top = padT + innerH - h
            const path = h > 0 ? `M${x0},${padT + innerH} V${top + r} Q${x0},${top} ${x0 + r},${top} H${x0 + bw - r} Q${x0 + bw},${top} ${x0 + bw},${top + r} V${padT + innerH} Z` : ''
            const dim = hover !== null && hover !== i
            return (
              <g key={d.key}>
                {path && <path d={path} className={cx(barClass, 'transition-opacity', dim && 'opacity-40', highlight && highlight !== d.key && hover === null && 'opacity-60')} />}
                {(i % labelEvery === 0 || i === data.length - 1) && (
                  <text x={cx0} y={H - 6} textAnchor="middle" className={cx('text-[10px] font-semibold', highlight === d.key ? 'fill-ink font-extrabold dark:fill-white' : 'fill-stone-400')}>
                    {d.label}
                  </text>
                )}
                <rect x={padL + slot * i} y={padT} width={slot} height={innerH} fill="transparent" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onClick={() => setHover(hover === i ? null : i)} />
              </g>
            )
          })}
          {target ? (
            <g pointerEvents="none">
              <line x1={padL} x2={W} y1={y(target)} y2={y(target)} strokeDasharray="4 4" strokeWidth={1.5} className="stroke-stone-500 dark:stroke-rose-100/60" />
              <text x={W} y={y(target) - 5} textAnchor="end" className="fill-stone-500 text-[10px] font-bold dark:fill-rose-100/70">
                {targetLabel} {fmtN(target)}
              </text>
            </g>
          ) : null}
        </svg>
      )}
      {hover !== null && data[hover] && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-xl bg-ink px-3 py-2 text-xs whitespace-nowrap text-white shadow-lift dark:bg-white dark:text-ink"
          style={{ left: Math.min(Math.max(padL + slot * hover + slot / 2, 60), W - 60), top: Math.max(y(data[hover].value) - 8, 40) }}
        >
          <div className="font-semibold opacity-70">{data[hover].title}</div>
          <div className="text-sm font-extrabold tabular-nums">
            {fmtN(data[hover].value)} {unit}
          </div>
          {target ? <div className="opacity-70">{data[hover].value >= target ? `+${fmtN(data[hover].value - target)}` : `−${fmtN(target - data[hover].value)}`} dari target</div> : null}
        </div>
      )}
    </div>
  )
}

export interface LinePoint {
  x: number // ordinal (e.g. day number)
  value: number
  title: string
  label: string
}

/** Single-series line with crosshair tooltip and optional target line */
export function LineChart({ points, target, unit, height = 220, xLabels }: { points: LinePoint[]; target?: number; unit: string; height?: number; xLabels?: { x: number; label: string }[] }) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const padL = 40
  const padR = 12
  const padB = 24
  const padT = 14
  const W = width
  const H = height
  const innerW = Math.max(1, W - padL - padR)
  const innerH = H - padB - padT
  const vals = points.map((p) => p.value).concat(target ? [target] : [])
  let lo = Math.min(...vals)
  let hi = Math.max(...vals)
  if (hi - lo < 2) {
    lo -= 1
    hi += 1
  }
  const pad = (hi - lo) * 0.1
  const ticks = niceTicks(lo - pad, hi + pad)
  lo = ticks[0]
  hi = ticks[ticks.length - 1]
  const x0 = points.length ? points[0].x : 0
  const x1 = points.length > 1 ? points[points.length - 1].x : x0 + 1
  const sx = (x: number) => padL + ((x - x0) / Math.max(1, x1 - x0)) * innerW
  const sy = (v: number) => padT + innerH - ((v - lo) / (hi - lo)) * innerH
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(1)},${sy(p.value).toFixed(1)}`).join(' ')
  const area = points.length > 1 ? `${d} L${sx(points[points.length - 1].x)},${padT + innerH} L${sx(points[0].x)},${padT + innerH} Z` : ''

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const r = (e.currentTarget as SVGRectElement).getBoundingClientRect()
    const px = e.clientX - r.left + padL
    let best = 0
    let bd = Infinity
    points.forEach((p, i) => {
      const dd = Math.abs(sx(p.x) - px)
      if (dd < bd) {
        bd = dd
        best = i
      }
    })
    setHover(best)
  }

  const hp = hover !== null ? points[hover] : null
  return (
    <div ref={ref} className="relative w-full select-none" style={{ height: H }}>
      {W > 0 && points.length > 0 && (
        <svg width={W} height={H} className="overflow-visible" role="img" aria-label={`Grafik garis ${unit}`}>
          <defs>
            <linearGradient id="lc-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f43f5e" stopOpacity="0.22" />
              <stop offset="1" stopColor="#f43f5e" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={padL} x2={W - padR} y1={sy(t)} y2={sy(t)} className="stroke-rose-950/[0.07] dark:stroke-white/[0.07]" />
              <text x={padL - 8} y={sy(t)} dy="0.32em" textAnchor="end" className="fill-stone-400 text-[10px] font-semibold tabular-nums">
                {fmtN(t)}
              </text>
            </g>
          ))}
          {xLabels?.map((l) => (
            <text key={l.x} x={sx(l.x)} y={H - 6} textAnchor="middle" className="fill-stone-400 text-[10px] font-semibold">
              {l.label}
            </text>
          ))}
          {target ? (
            <g>
              <line x1={padL} x2={W - padR} y1={sy(target)} y2={sy(target)} strokeDasharray="4 4" strokeWidth={1.5} className="stroke-emerald-600 dark:stroke-emerald-400" />
              <text x={W - padR} y={sy(target) - 5} textAnchor="end" className="fill-stone-500 text-[10px] font-bold dark:fill-rose-100/70">
                Target {fmtN(target)} {unit}
              </text>
            </g>
          ) : null}
          {area && <path d={area} fill="url(#lc-area)" />}
          <path d={d} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className="stroke-rose-500 dark:stroke-rose-400" />
          {points.length <= 40 &&
            points.map((p, i) => <circle key={i} cx={sx(p.x)} cy={sy(p.value)} r={4} strokeWidth={2} className="fill-rose-500 stroke-white dark:fill-rose-400 dark:stroke-panel" />)}
          {hp && (
            <g pointerEvents="none">
              <line x1={sx(hp.x)} x2={sx(hp.x)} y1={padT} y2={padT + innerH} className="stroke-stone-400/60" strokeWidth={1} />
              <circle cx={sx(hp.x)} cy={sy(hp.value)} r={6} strokeWidth={2.5} className="fill-rose-500 stroke-white dark:stroke-panel" />
            </g>
          )}
          <rect x={padL} y={0} width={innerW} height={H} fill="transparent" onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)} />
        </svg>
      )}
      {hp && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-xl bg-ink px-3 py-2 text-xs whitespace-nowrap text-white shadow-lift dark:bg-white dark:text-ink"
          style={{ left: Math.min(Math.max(sx(hp.x), 60), W - 60), top: Math.max(sy(hp.value) - 12, 44) }}
        >
          <div className="font-semibold opacity-70">{hp.title}</div>
          <div className="text-sm font-extrabold tabular-nums">
            {fmtN(hp.value)} {unit}
          </div>
        </div>
      )}
    </div>
  )
}
