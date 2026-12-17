import { useEffect, useMemo, useState } from 'react'
import { Cake, PartyPopper } from 'lucide-react'
import { Panel, Stat, useLocalState } from '../components/ui'
import { formatNumber } from '../lib/utils'
import { BULAN, dayNum, formatLong, fromDayNum, generasi, shio, todayIso, weton, ymd, zodiak } from '../lib/dates'

export default function HitungUmur() {
  const [birth, setBirth] = useLocalState('ks-birth', '2000-01-01')
  const [at, setAt] = useState(todayIso())
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  const r = useMemo(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birth) || !/^\d{4}-\d{2}-\d{2}$/.test(at)) return null
    const b = dayNum(birth)
    const t = dayNum(at)
    if (t < b) return { error: 'Tanggal lahir harus sebelum tanggal hitung.' as const }
    const B = fromDayNum(b)
    const T = fromDayNum(t)
    const age = ymd(b, t)
    // next birthday (handle 29 Feb → 28 Feb in non-leap years)
    const mk = (y: number) => {
      const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
      const d = B.m === 1 && B.d === 29 && !leap ? 28 : B.d
      return Math.floor(Date.UTC(y, B.m, d) / 86400000)
    }
    let next = mk(T.y)
    if (next < t) next = mk(T.y + 1)
    const isToday = next === t
    const nextAge = fromDayNum(next).y - B.y
    const totalDays = t - b
    const w = weton(b)
    const z = zodiak(B.m, B.d)
    const milestones = [
      { label: '10.000 hari', n: b + 10000 },
      { label: '20.000 hari', n: b + 20000 },
      { label: '1 miliar detik', n: b + Math.floor(1e9 / 86400) },
      { label: '2 miliar detik', n: b + Math.floor(2e9 / 86400) },
    ]
    return { b, t, age, next, isToday, nextAge, totalDays, w, z, B, milestones, untilNext: next - t }
  }, [birth, at])

  const secondsLived = r && !('error' in r) ? Math.max(0, Math.floor((now - new Date(r.B.y, r.B.m, r.B.d).getTime()) / 1000)) : 0

  return (
    <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
      <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <Panel title="Data">
          <div className="space-y-4">
            <label className="block">
              <span className="label">Tanggal lahir</span>
              <input className="input" type="date" value={birth} max={at} onChange={(e) => setBirth(e.target.value)} />
            </label>
            <label className="block">
              <span className="label">Dihitung pada tanggal</span>
              <input className="input" type="date" value={at} onChange={(e) => setAt(e.target.value)} />
            </label>
            {at !== todayIso() && (
              <button className="btn-soft w-full" onClick={() => setAt(todayIso())}>
                Pakai hari ini
              </button>
            )}
          </div>
        </Panel>
      </div>
      {!r ? (
        <div className="card p-10 text-center text-stone-500">Masukkan tanggal lahir.</div>
      ) : 'error' in r ? (
        <div className="card p-10 text-center text-red-600">{r.error}</div>
      ) : (
        <div className="space-y-4">
          <div className="card relative overflow-hidden p-6 sm:p-8">
            <div className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-violet-200/50 blur-3xl dark:bg-violet-500/20" />
            <div className="relative">
              <p className="text-sm font-semibold text-violet-700 dark:text-violet-300">Umur kamu</p>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <Big n={r.age.years} unit="tahun" />
                <Big n={r.age.months} unit="bulan" />
                <Big n={r.age.days} unit="hari" />
              </div>
              <p className="mt-4 text-sm text-stone-500">
                Lahir {formatLong(r.b)} · sudah hidup <b className="text-ink tabular-nums dark:text-white">{formatNumber(secondsLived)}</b> detik
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="card flex items-center gap-4 bg-gradient-to-br from-violet-600 to-fuchsia-600 p-6 text-white">
              <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/15">{r.isToday ? <PartyPopper className="size-7" /> : <Cake className="size-7" />}</div>
              <div>
                {r.isToday ? (
                  <>
                    <p className="text-2xl font-extrabold">Selamat ulang tahun! 🎉</p>
                    <p className="text-sm text-white/80">Hari ini kamu genap {r.nextAge} tahun.</p>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-white/80">Ulang tahun ke-{r.nextAge}</p>
                    <p className="text-2xl font-extrabold">{r.untilNext} hari lagi</p>
                    <p className="text-sm text-white/80">{formatLong(r.next)}</p>
                  </>
                )}
              </div>
            </div>
            <div className="card p-6">
              <p className="text-sm font-semibold text-stone-500">Weton lahir</p>
              <p className="mt-1 text-2xl font-extrabold tracking-tight">
                {r.w.hari} {r.w.pasaran}
              </p>
              <p className="mt-1 text-sm text-stone-500">
                Neptu <b className="text-ink dark:text-white">{r.w.neptu}</b> · kalender Jawa
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label="Total bulan" value={formatNumber(r.age.years * 12 + r.age.months)} />
            <Stat label="Total minggu" value={formatNumber(Math.floor(r.totalDays / 7))} />
            <Stat label="Total hari" value={formatNumber(r.totalDays)} accent />
            <Stat label="Total jam" value={formatNumber(r.totalDays * 24)} />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Info label="Zodiak" value={`${r.z.sym} ${r.z.name}`} />
            <Info label="Shio" value={shio(r.B.y)} sub="berdasarkan tahun, Imlek bisa menggeser" />
            <Info label="Generasi" value={generasi(r.B.y)} />
          </div>

          <Panel title="Momen unik">
            <div className="grid gap-2 sm:grid-cols-2">
              {r.milestones.map((m) => {
                const past = m.n <= r.t
                const x = fromDayNum(m.n)
                return (
                  <div key={m.label} className="flex items-center justify-between rounded-xl bg-stone-50 px-4 py-3 dark:bg-stone-800/60">
                    <span className="text-sm font-bold">{m.label}</span>
                    <span className="text-right text-xs text-stone-500">
                      {x.d} {BULAN[x.m]} {x.y}
                      <br />
                      <span className={past ? 'text-stone-400' : 'font-semibold text-violet-600 dark:text-violet-300'}>{past ? 'sudah lewat' : `${formatNumber(m.n - r.t)} hari lagi`}</span>
                    </span>
                  </div>
                )
              })}
            </div>
          </Panel>
        </div>
      )}
    </div>
  )
}

function Big({ n, unit }: { n: number; unit: string }) {
  return (
    <span className="flex items-baseline gap-1.5">
      <span className="text-5xl font-extrabold tracking-tight tabular-nums sm:text-6xl">{n}</span>
      <span className="text-lg font-semibold text-stone-500">{unit}</span>
    </span>
  )
}

function Info({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-semibold text-stone-500">{label}</p>
      <p className="mt-1 text-xl font-extrabold">{value}</p>
      {sub && <p className="mt-0.5 text-[11px] text-stone-400">{sub}</p>}
    </div>
  )
}
