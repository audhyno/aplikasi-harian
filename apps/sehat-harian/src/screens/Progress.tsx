import { useMemo, useState } from 'react'
import { Plus, Table2, Target, Trash2, TrendingDown, TrendingUp } from 'lucide-react'
import { BarChart, LineChart } from '../components/charts'
import { cx, Segmented, SectionTitle, Stepper } from '../components/ui'
import { addDays, bmi, bmiCat, fmt, idealRange, iso, kcalTarget, lastDays, latestWeight, parseIso, setState, shortDate, shortDay, totals, useStore, waterTarget } from '../lib/store'

const dayNum = (d: string) => Math.round(parseIso(d).getTime() / 86400000)

const BMI_BANDS = [
  { to: 18.5, name: 'Kurus', c: 'bg-sky-400' },
  { to: 23, name: 'Normal', c: 'bg-emerald-500' },
  { to: 25, name: 'Berlebih', c: 'bg-amber-400' },
  { to: 30, name: 'Obesitas I', c: 'bg-orange-500' },
  { to: 40, name: 'Obesitas II', c: 'bg-red-500' },
]

function BmiGauge({ v }: { v: number }) {
  const min = 15
  const max = 40
  const pos = ((Math.min(max, Math.max(min, v)) - min) / (max - min)) * 100
  let from = min
  return (
    <div>
      <div className="relative mt-6 flex h-3 gap-0.5">
        {BMI_BANDS.map((b) => {
          const w = ((b.to - from) / (max - min)) * 100
          from = b.to
          return <div key={b.name} className={cx('h-full first:rounded-l-full last:rounded-r-full', b.c)} style={{ width: `${w}%` }} />
        })}
        <div className="absolute -top-7 -translate-x-1/2 transition-all duration-700" style={{ left: `${pos}%` }}>
          <div className="rounded-lg bg-ink px-2 py-0.5 text-xs font-extrabold text-white tabular-nums dark:bg-white dark:text-ink">{fmt(v, 1)}</div>
          <div className="mx-auto size-0 border-x-[5px] border-t-[5px] border-x-transparent border-t-ink dark:border-t-white" />
        </div>
      </div>
      <div className="mt-1.5 flex text-[10px] font-bold text-stone-400">
        <div className="relative h-3 w-full">
          {[18.5, 23, 25, 30].map((x) => (
            <span key={x} className="absolute -translate-x-1/2 tabular-nums" style={{ left: `${((x - min) / (max - min)) * 100}%` }}>
              {String(x).replace('.', ',')}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Progress() {
  const s = useStore((x) => x)
  const p = s.profile!
  const weights = useMemo(() => [...s.weights].sort((a, b) => a.d.localeCompare(b.d)), [s.weights])
  const kg = latestWeight(s)
  const b = bmi(kg, p.height)
  const cat = bmiCat(b)
  const [lo, hi] = idealRange(p.height)
  const [range, setRange] = useState<30 | 90 | 365 | 0>(90)
  const [d, setD] = useState(iso())
  const [w, setW] = useState(kg)
  const [waist, setWaist] = useState<number>(() => [...weights].reverse().find((x) => x.waist)?.waist ?? 0)
  const [statsRange, setStatsRange] = useState<7 | 30>(7)
  const [table, setTable] = useState(false)

  const shown = range ? weights.filter((x) => x.d >= addDays(iso(), -range)) : weights
  const first = weights[0]
  const target = p.goal !== 'jaga' ? (p.targetWeight ?? (p.goal === 'turun' ? Math.round(p.weight - 5) : Math.round(p.weight + 3))) : undefined
  const delta = (days: number) => {
    const base = [...weights].reverse().find((x) => x.d <= addDays(iso(), -days))
    return base ? kg - base.kg : null
  }
  const d7 = delta(7)
  const d30 = delta(30)
  const toGo = target !== undefined ? target - kg : 0
  const weeks = target !== undefined && p.pace ? Math.abs(toGo) / p.pace : 0
  const eta = weeks > 0 ? addDays(iso(), Math.round(weeks * 7)) : null
  const progressPct = target !== undefined && first ? Math.max(0, Math.min(1, (first.kg - kg) / (first.kg - target || 1))) : 0

  const save = () => {
    if (!w || w < 20) return
    setState((x) => ({
      ...x,
      weights: [...x.weights.filter((y) => y.d !== d), { d, kg: +w.toFixed(1), ...(waist ? { waist } : {}) }],
      profile: d >= (x.weights.map((y) => y.d).sort().pop() ?? '') ? { ...x.profile!, weight: +w.toFixed(1) } : x.profile,
    }))
  }

  const days = lastDays(statsRange)
  const kTarget = kcalTarget(p, kg)
  const wTarget = waterTarget(p, kg)
  const tot = days.map((x) => ({ d: x, ...totals(s.days[x]) }))
  const logged = tot.filter((x) => x.kcal > 0)
  const avg = (arr: number[]) => (arr.length ? arr.reduce((a, c) => a + c, 0) / arr.length : 0)

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="muted text-xs font-bold">Berat sekarang</div>
              <div className="flex items-end gap-2">
                <span className="text-5xl font-extrabold tracking-tight tabular-nums">{fmt(kg, 1)}</span>
                <span className="pb-1.5 font-bold text-stone-400">kg</span>
              </div>
              <div className="mt-1 flex flex-wrap gap-2 text-xs font-bold">
                {d7 !== null && <Delta v={d7} label="7 hari" goal={p.goal} />}
                {d30 !== null && <Delta v={d30} label="30 hari" goal={p.goal} />}
                {first && <Delta v={kg - first.kg} label="sejak awal" goal={p.goal} />}
              </div>
            </div>
            <Segmented
              size="sm"
              value={range}
              onChange={setRange}
              options={[
                { value: 30, label: '30 hr' },
                { value: 90, label: '90 hr' },
                { value: 365, label: '1 thn' },
                { value: 0, label: 'Semua' },
              ]}
            />
          </div>
          <div className="mt-4">
            {shown.length >= 2 ? (
              <LineChart
                points={shown.map((x) => ({ x: dayNum(x.d), value: x.kg, title: shortDate(x.d), label: shortDate(x.d) }))}
                target={target}
                unit="kg"
                xLabels={(() => {
                  const pts = shown.length > 6 ? [shown[0], shown[Math.floor(shown.length / 3)], shown[Math.floor((shown.length * 2) / 3)], shown[shown.length - 1]] : shown
                  return pts.map((x) => ({ x: dayNum(x.d), label: shortDate(x.d) }))
                })()}
              />
            ) : (
              <div className="grid h-[220px] place-items-center rounded-2xl bg-rose-950/[0.03] text-center dark:bg-white/[0.03]">
                <div>
                  <div className="text-4xl">📈</div>
                  <p className="mt-2 font-bold">Grafik muncul setelah 2 catatan</p>
                  <p className="muted text-sm">Timbang di jam yang sama (pagi, setelah ke toilet) agar akurat.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card p-5">
          <SectionTitle>Catat berat</SectionTitle>
          <div className="grid gap-3">
            <div>
              <label className="label">Tanggal</label>
              <input type="date" className="input" value={d} max={iso()} onChange={(e) => setD(e.target.value || iso())} />
            </div>
            <div>
              <label className="label">Berat badan</label>
              <Stepper value={w} onChange={setW} step={0.1} digits={1} min={20} max={300} suffix="kg" />
            </div>
            <div>
              <label className="label">Lingkar pinggang (opsional)</label>
              <Stepper value={waist} onChange={setWaist} step={0.5} digits={1} min={0} max={250} suffix="cm" />
            </div>
            <button className="btn-primary py-3" onClick={save}>
              <Plus className="size-4" /> {weights.some((x) => x.d === d) ? 'Perbarui catatan' : 'Simpan'}
            </button>
            {waist > 0 && (
              <p className={cx('text-xs font-bold', waist >= (p.sex === 'L' ? 90 : 80) ? 'text-amber-600 dark:text-amber-300' : 'text-emerald-600 dark:text-emerald-300')}>
                {waist >= (p.sex === 'L' ? 90 : 80) ? `⚠️ Di atas batas sehat (${p.sex === 'L' ? 90 : 80} cm) — risiko obesitas sentral.` : '✓ Lingkar pinggang dalam batas sehat.'}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="muted text-xs font-bold">Indeks Massa Tubuh</div>
              <div className="text-2xl font-extrabold">
                {fmt(b, 1)} <span className={cx('text-base', cat.tone)}>· {cat.name}</span>
              </div>
            </div>
            <div className="text-right text-xs">
              <div className="muted font-bold">Berat ideal untuk {p.height} cm</div>
              <div className="text-base font-extrabold tabular-nums">
                {fmt(lo, 1)} – {fmt(hi, 1)} kg
              </div>
            </div>
          </div>
          <BmiGauge v={b} />
          <p className="muted mt-3 text-[11px]">Kategori IMT Asia-Pasifik (dipakai Kemenkes). IMT tidak membedakan otot & lemak — gunakan sebagai gambaran umum.</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-2 font-extrabold">
            <Target className="size-4 text-rose-500" /> Target
          </div>
          {target === undefined ? (
            <p className="muted mt-2 text-sm">Tujuanmu menjaga berat badan. Pertahankan di kisaran {fmt(lo, 1)}–{fmt(hi, 1)} kg. Ubah tujuan di menu profil.</p>
          ) : (
            <>
              <div className="mt-2 text-3xl font-extrabold tabular-nums">{fmt(target, 1)} kg</div>
              <p className="muted text-sm">{Math.abs(toGo) < 0.1 ? 'Target tercapai! 🎉' : `${toGo < 0 ? 'Turun' : 'Naik'} ${fmt(Math.abs(toGo), 1)} kg lagi`}</p>
              {first && (
                <div className="mt-3">
                  <div className="h-2.5 overflow-hidden rounded-full bg-rose-950/[0.07] dark:bg-white/10">
                    <div className="h-full rounded-full bg-gradient-to-r from-rose-400 to-emerald-500 transition-all duration-700" style={{ width: `${progressPct * 100}%` }} />
                  </div>
                  <div className="mt-1 flex justify-between text-[11px] font-bold text-stone-400">
                    <span>Awal {fmt(first.kg, 1)}</span>
                    <span>{Math.round(progressPct * 100)}%</span>
                  </div>
                </div>
              )}
              {eta && Math.abs(toGo) >= 0.1 && (
                <p className="mt-3 rounded-xl bg-rose-950/[0.04] px-3 py-2 text-xs font-bold dark:bg-white/5">
                  Perkiraan tercapai ±{shortDate(eta)} {parseIso(eta).getFullYear()} dengan laju {String(p.pace).replace('.', ',')} kg/minggu
                </p>
              )}
            </>
          )}
        </div>
      </div>

      <div className="card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[17px] font-extrabold">Ringkasan {statsRange} hari</h2>
          <div className="flex gap-2">
            <Segmented
              size="sm"
              value={statsRange}
              onChange={setStatsRange}
              options={[
                { value: 7, label: '7 hari' },
                { value: 30, label: '30 hari' },
              ]}
            />
            <button onClick={() => setTable(!table)} className={cx('btn-soft px-3 py-1.5 text-xs', table && 'bg-rose-600 text-white hover:bg-rose-500 dark:bg-rose-600')}>
              <Table2 className="size-4" /> Tabel
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Mini l="Rata-rata kalori" v={`${fmt(avg(logged.map((x) => x.kcal)))} kkal`} sub={`dari ${logged.length} hari tercatat`} />
          <Mini l="Rata-rata minum" v={`${fmt(avg(tot.filter((x) => x.water > 0).map((x) => x.water)) / 1000, 1)} L`} sub={`target ${fmt(wTarget / 1000, 1)} L`} />
          <Mini l="Hari olahraga" v={`${tot.filter((x) => x.minutes > 0).length} hari`} sub={`${fmt(tot.reduce((a, c) => a + c.minutes, 0))} menit total`} />
          <Mini l="Kalori terbakar" v={`${fmt(tot.reduce((a, c) => a + c.burned, 0))} kkal`} sub="dari olahraga" />
        </div>
        {table ? (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-stone-400">
                  <th className="py-2 font-bold">Tanggal</th>
                  <th className="py-2 text-right font-bold">Kalori</th>
                  <th className="py-2 text-right font-bold">Protein</th>
                  <th className="py-2 text-right font-bold">Minum</th>
                  <th className="py-2 text-right font-bold">Olahraga</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-950/[0.05] dark:divide-white/5">
                {[...tot].reverse().map((x) => (
                  <tr key={x.d} className="tabular-nums">
                    <td className="py-2 font-semibold">
                      {shortDay(x.d)}, {shortDate(x.d)}
                    </td>
                    <td className="py-2 text-right font-bold">{x.kcal ? fmt(x.kcal) : '–'}</td>
                    <td className="py-2 text-right">{x.p ? `${fmt(x.p)} g` : '–'}</td>
                    <td className="py-2 text-right">{x.water ? `${fmt(x.water)} ml` : '–'}</td>
                    <td className="py-2 text-right">{x.minutes ? `${fmt(x.minutes)} mnt` : '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-5 grid gap-6 lg:grid-cols-2">
            <div>
              <div className="mb-2 text-sm font-extrabold">Kalori masuk</div>
              <BarChart data={tot.map((x) => ({ key: x.d, label: statsRange === 7 ? shortDay(x.d) : String(parseIso(x.d).getDate()), title: `${shortDay(x.d)}, ${shortDate(x.d)}`, value: x.kcal }))} target={kTarget} unit="kkal" />
            </div>
            <div>
              <div className="mb-2 text-sm font-extrabold">Minum air</div>
              <BarChart data={tot.map((x) => ({ key: x.d, label: statsRange === 7 ? shortDay(x.d) : String(parseIso(x.d).getDate()), title: `${shortDay(x.d)}, ${shortDate(x.d)}`, value: x.water }))} target={wTarget} unit="ml" barClass="fill-sky-500 dark:fill-sky-400" />
            </div>
          </div>
        )}
      </div>

      {weights.length > 0 && (
        <div className="card p-5">
          <SectionTitle>Riwayat berat</SectionTitle>
          <div className="grid max-h-80 gap-1 overflow-y-auto">
            {[...weights].reverse().map((x, k, arr) => {
              const prev = arr[k + 1]
              const dd = prev ? x.kg - prev.kg : 0
              return (
                <div key={x.d} className="group flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-rose-50/60 dark:hover:bg-white/5">
                  <span className="w-28 text-sm font-semibold">
                    {shortDay(x.d)}, {shortDate(x.d)}
                  </span>
                  <span className="flex-1 font-extrabold tabular-nums">{fmt(x.kg, 1)} kg</span>
                  {x.waist ? <span className="muted text-xs tabular-nums">pinggang {fmt(x.waist, 1)} cm</span> : null}
                  {prev && Math.abs(dd) >= 0.05 && (
                    <span className={cx('text-xs font-bold tabular-nums', (dd < 0) === (p.goal !== 'naik') ? 'text-emerald-600 dark:text-emerald-300' : 'text-orange-600 dark:text-orange-300')}>
                      {dd > 0 ? '+' : '−'}
                      {fmt(Math.abs(dd), 1)}
                    </span>
                  )}
                  <button onClick={() => setState((y) => ({ ...y, weights: y.weights.filter((z) => z.d !== x.d) }))} className="grid size-8 place-items-center rounded-lg text-stone-300 hover:bg-red-50 hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100 dark:text-white/30" aria-label="Hapus">
                    <Trash2 className="size-4" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function Delta({ v, label, goal }: { v: number; label: string; goal: string }) {
  const good = goal === 'naik' ? v > 0 : v < 0
  const flat = Math.abs(v) < 0.05
  return (
    <span className={cx('flex items-center gap-1 rounded-lg px-2 py-1', flat ? 'bg-stone-100 text-stone-500 dark:bg-white/5' : good ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' : 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300')}>
      {v < 0 ? <TrendingDown className="size-3.5" /> : <TrendingUp className="size-3.5" />}
      {v > 0 ? '+' : v < 0 ? '−' : ''}
      {fmt(Math.abs(v), 1)} kg {label}
    </span>
  )
}

function Mini({ l, v, sub }: { l: string; v: string; sub: string }) {
  return (
    <div className="rounded-2xl bg-rose-950/[0.04] p-3 dark:bg-white/5">
      <div className="muted text-[11px] font-bold">{l}</div>
      <div className="text-lg font-extrabold tabular-nums">{v}</div>
      <div className="muted text-[10px]">{sub}</div>
    </div>
  )
}
