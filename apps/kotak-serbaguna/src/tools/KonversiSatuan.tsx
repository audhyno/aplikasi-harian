import { useMemo, useState } from 'react'
import { ArrowRightLeft } from 'lucide-react'
import { cx, Panel } from '../components/ui'

interface Unit {
  id: string
  name: string
  f: number // factor to base
}
interface Cat {
  id: string
  name: string
  units: Unit[]
  def: [string, string]
  temp?: boolean
}

const CATS: Cat[] = [
  {
    id: 'panjang',
    name: 'Panjang',
    def: ['cm', 'inci'],
    units: [
      { id: 'mm', name: 'Milimeter (mm)', f: 0.001 },
      { id: 'cm', name: 'Sentimeter (cm)', f: 0.01 },
      { id: 'm', name: 'Meter (m)', f: 1 },
      { id: 'km', name: 'Kilometer (km)', f: 1000 },
      { id: 'inci', name: 'Inci (in)', f: 0.0254 },
      { id: 'kaki', name: 'Kaki (ft)', f: 0.3048 },
      { id: 'yard', name: 'Yard (yd)', f: 0.9144 },
      { id: 'mil', name: 'Mil (mi)', f: 1609.344 },
      { id: 'mil-laut', name: 'Mil laut (nmi)', f: 1852 },
    ],
  },
  {
    id: 'berat',
    name: 'Berat',
    def: ['kg', 'ons'],
    units: [
      { id: 'mg', name: 'Miligram (mg)', f: 0.001 },
      { id: 'g', name: 'Gram (g)', f: 1 },
      { id: 'ons', name: 'Ons (100 g)', f: 100 },
      { id: 'kg', name: 'Kilogram (kg)', f: 1000 },
      { id: 'kuintal', name: 'Kuintal (100 kg)', f: 100000 },
      { id: 'ton', name: 'Ton (1.000 kg)', f: 1000000 },
      { id: 'lb', name: 'Pon (lb)', f: 453.59237 },
      { id: 'oz', name: 'Ounce (oz)', f: 28.349523125 },
    ],
  },
  {
    id: 'suhu',
    name: 'Suhu',
    temp: true,
    def: ['c', 'f'],
    units: [
      { id: 'c', name: 'Celsius (°C)', f: 1 },
      { id: 'f', name: 'Fahrenheit (°F)', f: 1 },
      { id: 'k', name: 'Kelvin (K)', f: 1 },
      { id: 'r', name: 'Reamur (°R)', f: 1 },
    ],
  },
  {
    id: 'luas',
    name: 'Luas',
    def: ['m2', 'tumbak'],
    units: [
      { id: 'cm2', name: 'Sentimeter persegi (cm²)', f: 0.0001 },
      { id: 'm2', name: 'Meter persegi (m²)', f: 1 },
      { id: 'tumbak', name: 'Tumbak / bata / ru (14 m²)', f: 14 },
      { id: 'are', name: 'Are (100 m²)', f: 100 },
      { id: 'ha', name: 'Hektar (ha)', f: 10000 },
      { id: 'km2', name: 'Kilometer persegi (km²)', f: 1000000 },
      { id: 'ft2', name: 'Kaki persegi (ft²)', f: 0.09290304 },
      { id: 'acre', name: 'Acre', f: 4046.8564224 },
    ],
  },
  {
    id: 'volume',
    name: 'Volume',
    def: ['l', 'gelas'],
    units: [
      { id: 'ml', name: 'Mililiter (ml)', f: 0.001 },
      { id: 'sdt', name: 'Sendok teh (5 ml)', f: 0.005 },
      { id: 'sdm', name: 'Sendok makan (15 ml)', f: 0.015 },
      { id: 'gelas', name: 'Gelas (250 ml)', f: 0.25 },
      { id: 'l', name: 'Liter (L)', f: 1 },
      { id: 'galon', name: 'Galon air minum (19 L)', f: 19 },
      { id: 'gal-us', name: 'Galon AS (gal)', f: 3.785411784 },
      { id: 'm3', name: 'Meter kubik (m³)', f: 1000 },
    ],
  },
  {
    id: 'kecepatan',
    name: 'Kecepatan',
    def: ['kmh', 'ms'],
    units: [
      { id: 'ms', name: 'Meter/detik (m/s)', f: 1 },
      { id: 'kmh', name: 'Km/jam', f: 1 / 3.6 },
      { id: 'mph', name: 'Mil/jam (mph)', f: 0.44704 },
      { id: 'knot', name: 'Knot', f: 1852 / 3600 },
    ],
  },
  {
    id: 'waktu',
    name: 'Waktu',
    def: ['jam', 'menit'],
    units: [
      { id: 'detik', name: 'Detik', f: 1 },
      { id: 'menit', name: 'Menit', f: 60 },
      { id: 'jam', name: 'Jam', f: 3600 },
      { id: 'hari', name: 'Hari', f: 86400 },
      { id: 'minggu', name: 'Minggu', f: 604800 },
      { id: 'bulan', name: 'Bulan (rata-rata)', f: 2629746 },
      { id: 'tahun', name: 'Tahun (365,25 hari)', f: 31557600 },
    ],
  },
  {
    id: 'data',
    name: 'Data',
    def: ['gb', 'mb'],
    units: [
      { id: 'bit', name: 'Bit', f: 1 / 8 },
      { id: 'b', name: 'Byte (B)', f: 1 },
      { id: 'kb', name: 'Kilobyte (KB)', f: 1024 },
      { id: 'mb', name: 'Megabyte (MB)', f: 1024 ** 2 },
      { id: 'gb', name: 'Gigabyte (GB)', f: 1024 ** 3 },
      { id: 'tb', name: 'Terabyte (TB)', f: 1024 ** 4 },
    ],
  },
]

function toC(v: number, u: string) {
  if (u === 'f') return ((v - 32) * 5) / 9
  if (u === 'k') return v - 273.15
  if (u === 'r') return (v * 5) / 4
  return v
}
function fromC(c: number, u: string) {
  if (u === 'f') return (c * 9) / 5 + 32
  if (u === 'k') return c + 273.15
  if (u === 'r') return (c * 4) / 5
  return c
}

function fmt(n: number) {
  if (!Number.isFinite(n)) return '—'
  const abs = Math.abs(n)
  if (abs !== 0 && (abs < 1e-6 || abs >= 1e15)) return n.toExponential(4).replace('.', ',')
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: abs < 1 ? 8 : abs < 1000 ? 4 : 2 }).format(n)
}

export default function KonversiSatuan() {
  const [catId, setCatId] = useState('panjang')
  const cat = CATS.find((c) => c.id === catId)!
  const [sel, setSel] = useState<Record<string, [string, string]>>({})
  const [from, to] = sel[catId] ?? cat.def
  const [val, setVal] = useState('1')
  const v = parseFloat(val.includes(',') ? val.replace(/\./g, '').replace(',', '.') : val)

  const convert = useMemo(
    () => (target: string) => {
      if (!Number.isFinite(v)) return NaN
      if (cat.temp) return fromC(toC(v, from), target)
      const fu = cat.units.find((u) => u.id === from)!
      const tu = cat.units.find((u) => u.id === target)!
      return (v * fu.f) / tu.f
    },
    [v, from, cat],
  )

  const setPair = (p: [string, string]) => setSel((s) => ({ ...s, [catId]: p }))
  const unitName = (id: string) => cat.units.find((u) => u.id === id)?.name ?? id

  return (
    <div className="space-y-5">
      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {CATS.map((c) => (
          <button
            key={c.id}
            onClick={() => setCatId(c.id)}
            className={cx('chip shrink-0 border', catId === c.id ? 'border-violet-500 bg-violet-600 text-white' : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300')}
          >
            {c.name}
          </button>
        ))}
      </div>
      <div className="card p-5 sm:p-7">
        <div className="grid items-end gap-4 md:grid-cols-[1fr_auto_1fr]">
          <div className="space-y-2">
            <select className="input font-semibold" value={from} onChange={(e) => setPair([e.target.value, to])}>
              {cat.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
            <input className="input h-16 text-3xl font-extrabold tabular-nums" inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value)} />
          </div>
          <button onClick={() => setPair([to, from])} className="mx-auto mb-3 grid size-12 place-items-center rounded-2xl bg-violet-50 text-violet-700 transition hover:rotate-180 dark:bg-violet-500/15 dark:text-violet-300" aria-label="Tukar">
            <ArrowRightLeft className="size-5" />
          </button>
          <div className="space-y-2">
            <select className="input font-semibold" value={to} onChange={(e) => setPair([from, e.target.value])}>
              {cat.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
            <div className="flex h-16 items-center overflow-x-auto rounded-xl bg-violet-50 px-3.5 text-3xl font-extrabold text-violet-800 tabular-nums dark:bg-violet-500/10 dark:text-violet-200">{fmt(convert(to))}</div>
          </div>
        </div>
        <p className="mt-4 text-center text-sm text-stone-500">
          {fmt(v)} {unitName(from)} = <b className="text-ink dark:text-white">{fmt(convert(to))}</b> {unitName(to)}
        </p>
      </div>
      <Panel title={`${fmt(v)} ${unitName(from)} dalam semua satuan`}>
        <div className="grid gap-2 sm:grid-cols-2">
          {cat.units
            .filter((u) => u.id !== from)
            .map((u) => (
              <button
                key={u.id}
                onClick={() => setPair([from, u.id])}
                className={cx('flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-left transition', u.id === to ? 'bg-violet-50 ring-1 ring-violet-300 dark:bg-violet-500/10 dark:ring-violet-500/40' : 'bg-stone-50 hover:bg-stone-100 dark:bg-stone-800/60 dark:hover:bg-stone-800')}
              >
                <span className="text-sm text-stone-600 dark:text-stone-300">{u.name}</span>
                <span className="font-bold tabular-nums">{fmt(convert(u.id))}</span>
              </button>
            ))}
        </div>
      </Panel>
    </div>
  )
}
