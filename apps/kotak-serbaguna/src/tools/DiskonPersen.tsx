import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { cx, Panel, Segmented, Stat } from '../components/ui'
import { formatNumber } from '../lib/utils'

const rp = (n: number) => (Number.isFinite(n) ? 'Rp' + new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Math.round(n)) : '—')
const pct = (n: number) => (Number.isFinite(n) ? `${formatNumber(n, 2)}%` : '—')

function NumInput({ value, onChange, prefix, suffix, placeholder }: { value: number; onChange: (v: number) => void; prefix?: string; suffix?: string; placeholder?: string }) {
  const [txt, setTxt] = useState(value ? formatNumber(value, 2) : '')
  return (
    <div className="relative">
      {prefix && <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-semibold text-stone-400">{prefix}</span>}
      <input
        inputMode="decimal"
        className={cx('input tabular-nums', prefix && 'pl-10', suffix && 'pr-10')}
        value={txt}
        placeholder={placeholder}
        onChange={(e) => {
          const raw = e.target.value.replace(/[^\d,]/g, '')
          const [int, dec] = raw.split(',')
          const intFmt = int ? new Intl.NumberFormat('id-ID').format(Number(int)) : ''
          setTxt(dec !== undefined ? `${intFmt},${dec.slice(0, 2)}` : intFmt)
          onChange(Number(`${int || 0}.${dec || 0}`))
        }}
      />
      {suffix && <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm font-semibold text-stone-400">{suffix}</span>}
    </div>
  )
}

type Tab = 'diskon' | 'persen-dari' | 'berapa-persen' | 'perubahan' | 'harga-asli'

export default function DiskonPersen() {
  const [tab, setTab] = useState<Tab>('diskon')
  return (
    <div className="space-y-5">
      <div className="overflow-x-auto [scrollbar-width:none]">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'diskon', label: 'Harga diskon' },
            { value: 'harga-asli', label: 'Harga sebelum diskon' },
            { value: 'persen-dari', label: 'X% dari Y' },
            { value: 'berapa-persen', label: 'Berapa persen?' },
            { value: 'perubahan', label: 'Naik / turun' },
          ]}
        />
      </div>
      {tab === 'diskon' && <Diskon />}
      {tab === 'harga-asli' && <HargaAsli />}
      {tab === 'persen-dari' && <PersenDari />}
      {tab === 'berapa-persen' && <BerapaPersen />}
      {tab === 'perubahan' && <Perubahan />}
    </div>
  )
}

function Diskon() {
  const [price, setPrice] = useState(250000)
  const [discs, setDiscs] = useState<number[]>([50, 20])
  const [tax, setTax] = useState(0)
  const [qty, setQty] = useState(1)
  const [extra, setExtra] = useState(0)
  let cur = price
  const steps = discs.map((d) => {
    const cut = (cur * d) / 100
    cur -= cut
    return { d, cut, after: cur }
  })
  const afterCash = Math.max(0, cur - extra)
  const taxed = afterCash * (1 + tax / 100)
  const total = taxed * qty
  const saved = price * qty - afterCash * qty
  const effective = price ? (1 - afterCash / price) * 100 : 0

  return (
    <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
      <Panel title="Data harga">
        <div className="space-y-4">
          <label className="block">
            <span className="label">Harga awal</span>
            <NumInput value={price} onChange={setPrice} prefix="Rp" />
          </label>
          <div>
            <span className="label">Diskon (bisa bertingkat, mis. 50% + 20%)</span>
            <div className="space-y-2">
              {discs.map((d, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="flex-1">
                    <NumInput value={d} onChange={(v) => setDiscs((x) => x.map((y, j) => (j === i ? Math.min(100, v) : y)))} suffix="%" />
                  </div>
                  {discs.length > 1 && (
                    <button className="rounded-lg p-2 text-stone-400 hover:bg-stone-100 hover:text-red-600 dark:hover:bg-stone-800" onClick={() => setDiscs((x) => x.filter((_, j) => j !== i))}>
                      <X className="size-4" />
                    </button>
                  )}
                </div>
              ))}
              {discs.length < 4 && (
                <button className="btn-soft w-full text-xs" onClick={() => setDiscs((x) => [...x, 10])}>
                  <Plus className="size-3.5" /> Tambah diskon lanjutan
                </button>
              )}
            </div>
          </div>
          <label className="block">
            <span className="label">Potongan tunai / voucher (opsional)</span>
            <NumInput value={extra} onChange={setExtra} prefix="Rp" placeholder="0" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="label">Pajak / PPN</span>
              <select className="input" value={tax} onChange={(e) => setTax(Number(e.target.value))}>
                <option value={0}>Tidak ada</option>
                <option value={10}>10%</option>
                <option value={11}>11%</option>
                <option value={12}>12%</option>
              </select>
            </label>
            <label className="block">
              <span className="label">Jumlah barang</span>
              <input className="input" type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value)))} />
            </label>
          </div>
        </div>
      </Panel>
      <div className="space-y-4">
        <div className="card relative overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-10 -bottom-10 size-48 rounded-full bg-violet-200/60 blur-3xl dark:bg-violet-500/20" />
          <p className="text-sm font-semibold text-violet-700 dark:text-violet-300">Yang dibayar{qty > 1 ? ` (${qty} barang)` : ''}</p>
          <p className="mt-1 text-5xl font-extrabold tracking-tight tabular-nums">{rp(total)}</p>
          {price > 0 && (
            <p className="mt-2 text-stone-500">
              <span className="line-through">{rp(price * qty)}</span> · hemat <b className="text-emerald-600">{rp(saved)}</b>
            </p>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <Stat label="Diskon efektif" value={pct(effective)} accent sub={discs.length > 1 ? `bukan ${discs.reduce((a, b) => a + b, 0)}%` : undefined} />
          <Stat label="Harga per barang" value={rp(taxed)} />
          {tax > 0 && <Stat label={`PPN ${tax}%`} value={rp((afterCash * tax) / 100)} />}
        </div>
        <Panel title="Rincian">
          <div className="divide-y divide-stone-100 text-sm dark:divide-stone-800">
            <Row l="Harga awal" r={rp(price)} />
            {steps.map((s, i) => (
              <Row key={i} l={`Diskon ${i + 1}: ${pct(s.d)}`} r={`− ${rp(s.cut)}`} sub={`jadi ${rp(s.after)}`} />
            ))}
            {extra > 0 && <Row l="Potongan tunai" r={`− ${rp(extra)}`} />}
            {tax > 0 && <Row l={`PPN ${tax}%`} r={`+ ${rp((afterCash * tax) / 100)}`} />}
            <Row l="Harga akhir / barang" r={rp(taxed)} bold />
          </div>
        </Panel>
      </div>
    </div>
  )
}

function Row({ l, r, sub, bold }: { l: string; r: string; sub?: string; bold?: boolean }) {
  return (
    <div className={cx('flex items-center justify-between py-2.5', bold && 'font-bold')}>
      <span>
        {l}
        {sub && <span className="block text-xs text-stone-400">{sub}</span>}
      </span>
      <span className="tabular-nums">{r}</span>
    </div>
  )
}

function Calc({ children, result, label }: { children: React.ReactNode; result: string; label: string }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
      <Panel>
        <div className="space-y-4">{children}</div>
      </Panel>
      <div className="card flex flex-col justify-center p-6 sm:p-8">
        <p className="text-sm font-semibold text-violet-700 dark:text-violet-300">{label}</p>
        <p className="mt-1 text-5xl font-extrabold tracking-tight break-all tabular-nums">{result}</p>
      </div>
    </div>
  )
}

function HargaAsli() {
  const [after, setAfter] = useState(150000)
  const [d, setD] = useState(25)
  return (
    <Calc label="Harga sebelum diskon" result={rp(d >= 100 ? NaN : after / (1 - d / 100))}>
      <label className="block">
        <span className="label">Harga setelah diskon</span>
        <NumInput value={after} onChange={setAfter} prefix="Rp" />
      </label>
      <label className="block">
        <span className="label">Besar diskon</span>
        <NumInput value={d} onChange={setD} suffix="%" />
      </label>
    </Calc>
  )
}

function PersenDari() {
  const [p, setP] = useState(15)
  const [y, setY] = useState(200000)
  return (
    <Calc label={`${formatNumber(p)}% dari ${formatNumber(y)}`} result={formatNumber((p / 100) * y, 2)}>
      <label className="block">
        <span className="label">Persen</span>
        <NumInput value={p} onChange={setP} suffix="%" />
      </label>
      <label className="block">
        <span className="label">Dari angka</span>
        <NumInput value={y} onChange={setY} />
      </label>
    </Calc>
  )
}

function BerapaPersen() {
  const [a, setA] = useState(30)
  const [b, setB] = useState(120)
  return (
    <Calc label={`${formatNumber(a)} adalah … dari ${formatNumber(b)}`} result={b ? pct((a / b) * 100) : '—'}>
      <label className="block">
        <span className="label">Angka</span>
        <NumInput value={a} onChange={setA} />
      </label>
      <label className="block">
        <span className="label">Dari total</span>
        <NumInput value={b} onChange={setB} />
      </label>
    </Calc>
  )
}

function Perubahan() {
  const [a, setA] = useState(10000)
  const [b, setB] = useState(12500)
  const ch = a ? ((b - a) / a) * 100 : NaN
  return (
    <Calc label={ch >= 0 ? 'Naik sebesar' : 'Turun sebesar'} result={Number.isFinite(ch) ? `${ch >= 0 ? '▲' : '▼'} ${pct(Math.abs(ch))}` : '—'}>
      <label className="block">
        <span className="label">Nilai awal</span>
        <NumInput value={a} onChange={setA} />
      </label>
      <label className="block">
        <span className="label">Nilai baru</span>
        <NumInput value={b} onChange={setB} />
      </label>
      <p className="text-sm text-stone-500">Selisih: {formatNumber(b - a, 2)}</p>
    </Calc>
  )
}
