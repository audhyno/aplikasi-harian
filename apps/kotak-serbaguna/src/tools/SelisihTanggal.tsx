import { useMemo, useState } from 'react'
import { ArrowRightLeft, CalendarCheck } from 'lucide-react'
import { Note, Panel, Segmented, Stat, Toggle, useLocalState } from '../components/ui'
import { formatNumber } from '../lib/utils'
import { addMonths, addWorkdays, dayNum, formatLong, isoFromDayNum, todayIso, weton, workdays, ymd } from '../lib/dates'

type Mode = 'selisih' | 'tambah'
type Unit = 'hari' | 'hari-kerja' | 'minggu' | 'bulan' | 'tahun'

export default function SelisihTanggal() {
  const [mode, setMode] = useState<Mode>('selisih')
  const [a, setA] = useLocalState('ks-date-a', todayIso())
  const [b, setB] = useLocalState('ks-date-b', isoFromDayNum(dayNum(todayIso()) + 30))
  const [inclusive, setInclusive] = useState(false)
  const [base, setBase] = useState(todayIso())
  const [amount, setAmount] = useState(30)
  const [unit, setUnit] = useState<Unit>('hari')
  const [dir, setDir] = useState<1 | -1>(1)

  const diff = useMemo(() => {
    if (!a || !b) return null
    let x = dayNum(a)
    let y = dayNum(b)
    const swapped = y < x
    if (swapped) [x, y] = [y, x]
    const days = y - x + (inclusive ? 1 : 0)
    const parts = ymd(x, inclusive ? y + 1 : y)
    const wd = days > 0 ? workdays(x, x + days - 1) : 0
    return { days, parts, wd, weekend: days - wd, swapped, x, y }
  }, [a, b, inclusive])

  const added = useMemo(() => {
    if (!base) return null
    const n = dayNum(base)
    const k = amount * dir
    switch (unit) {
      case 'hari':
        return n + k
      case 'hari-kerja':
        return addWorkdays(n, k)
      case 'minggu':
        return n + k * 7
      case 'bulan':
        return addMonths(n, k)
      case 'tahun':
        return addMonths(n, k * 12)
    }
  }, [base, amount, unit, dir])

  return (
    <div className="space-y-5">
      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { value: 'selisih', label: 'Selisih dua tanggal' },
          { value: 'tambah', label: 'Tambah / kurang tanggal' },
        ]}
      />
      {mode === 'selisih' ? (
        <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
          <Panel title="Tanggal">
            <div className="space-y-4">
              <label className="block">
                <span className="label">Dari</span>
                <input type="date" className="input" value={a} onChange={(e) => setA(e.target.value)} />
              </label>
              <div className="flex justify-center">
                <button className="btn-soft px-3 py-1.5 text-xs" onClick={() => (setA(b), setB(a))}>
                  <ArrowRightLeft className="size-3.5 rotate-90" /> Tukar
                </button>
              </div>
              <label className="block">
                <span className="label">Sampai</span>
                <input type="date" className="input" value={b} onChange={(e) => setB(e.target.value)} />
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[7, 30, 90, 100, 365].map((d) => (
                  <button key={d} className="btn-soft px-2.5 py-1 text-xs" onClick={() => (setA(todayIso()), setB(isoFromDayNum(dayNum(todayIso()) + d)))}>
                    +{d} hari
                  </button>
                ))}
              </div>
              <Toggle label="Hitung hari terakhir juga" desc="mis. cuti 1–3 Jan = 3 hari" checked={inclusive} onChange={setInclusive} />
            </div>
          </Panel>
          {diff && (
            <div className="space-y-4">
              <div className="card p-6 sm:p-8">
                <p className="text-sm font-semibold text-violet-700 dark:text-violet-300">Jaraknya</p>
                <p className="mt-1 text-5xl font-extrabold tracking-tight tabular-nums sm:text-6xl">
                  {formatNumber(diff.days)} <span className="text-2xl text-stone-500">hari</span>
                </p>
                <p className="mt-3 text-stone-600 dark:text-stone-300">
                  = {diff.parts.years > 0 && `${diff.parts.years} tahun `}
                  {diff.parts.months > 0 && `${diff.parts.months} bulan `}
                  {diff.parts.days} hari
                </p>
                <p className="mt-1 text-sm text-stone-500">
                  {formatLong(diff.x)} → {formatLong(diff.y)}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <Stat label="Minggu" value={`${Math.floor(diff.days / 7)}`} sub={`+ ${diff.days % 7} hari`} />
                <Stat label="Hari kerja" value={formatNumber(diff.wd)} sub="Senin–Jumat" accent />
                <Stat label="Akhir pekan" value={formatNumber(diff.weekend)} sub="Sabtu & Minggu" />
                <Stat label="Jam" value={formatNumber(diff.days * 24)} />
              </div>
              <Note>Hari kerja belum dikurangi libur nasional & cuti bersama.</Note>
            </div>
          )}
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
          <Panel title="Hitung">
            <div className="space-y-4">
              <label className="block">
                <span className="label">Mulai dari tanggal</span>
                <input type="date" className="input" value={base} onChange={(e) => setBase(e.target.value)} />
              </label>
              <Segmented
                full
                value={dir}
                onChange={setDir}
                options={[
                  { value: 1, label: '+ Tambah' },
                  { value: -1, label: '− Kurang' },
                ]}
              />
              <div className="grid grid-cols-[110px_1fr] gap-2">
                <input type="number" className="input" min={0} value={amount} onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))} />
                <select className="input" value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
                  <option value="hari">hari</option>
                  <option value="hari-kerja">hari kerja</option>
                  <option value="minggu">minggu</option>
                  <option value="bulan">bulan</option>
                  <option value="tahun">tahun</option>
                </select>
              </div>
            </div>
          </Panel>
          {added !== null && added !== undefined && (
            <div className="card flex flex-col justify-center gap-2 p-6 sm:p-8">
              <p className="flex items-center gap-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
                <CalendarCheck className="size-4" /> Hasilnya
              </p>
              <p className="text-3xl font-extrabold tracking-tight sm:text-4xl">{formatLong(added)}</p>
              <p className="text-stone-500">
                Weton: {weton(added).hari} {weton(added).pasaran} ·{' '}
                {added - dayNum(todayIso()) === 0 ? 'hari ini' : added > dayNum(todayIso()) ? `${formatNumber(added - dayNum(todayIso()))} hari dari sekarang` : `${formatNumber(dayNum(todayIso()) - added)} hari yang lalu`}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
