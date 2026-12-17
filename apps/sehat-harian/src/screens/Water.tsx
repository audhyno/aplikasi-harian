import { useEffect, useRef, useState } from 'react'
import { BellRing, GlassWater, Plus, Trash2, Undo2 } from 'lucide-react'
import { BarChart } from '../components/charts'
import { cx, Segmented, SectionTitle, Toggle } from '../components/ui'
import { beep } from '../lib/audio'
import { fmt, getState, iso, lastDays, setState, shortDate, shortDay, timeOf, totals, updateDay, useStore, waterTarget, latestWeight } from '../lib/store'

const CUP_NAME: Record<number, string> = { 100: 'Gelas kecil', 150: 'Cangkir', 200: 'Gelas', 250: 'Gelas besar', 330: 'Kaleng', 350: 'Tumbler', 500: 'Botol', 600: 'Botol', 1000: 'Botol 1L', 1500: 'Botol besar' }

export function addWater(date: string, ml: number) {
  updateDay(date, (d) => ({ ...d, water: [...d.water, { ml, t: Date.now() }] }))
  beep('drop')
}

/** Sends a gentle reminder while the app is open, if the user hasn't logged water for a while */
export function useWaterReminder() {
  const settings = useStore((s) => s.settings)
  const last = useRef(Date.now())
  useEffect(() => {
    if (!settings.reminder) return
    const t = setInterval(() => {
      const h = new Date().getHours()
      if (h < 7 || h >= 22) return
      const day = getState().days[iso()]
      const lastLog = Math.max(last.current, ...(day?.water.map((w) => w.t) ?? [0]))
      if (Date.now() - lastLog < settings.reminderEvery * 60_000) return
      last.current = Date.now()
      const s = getState()
      const left = Math.max(0, waterTarget(s.profile, latestWeight(s)) - totals(day).water)
      const body = left > 0 ? `Masih kurang ${fmt(left)} ml lagi hari ini. Minum segelas yuk!` : 'Target sudah tercapai, tetap jaga minum ya.'
      try {
        if ('Notification' in window && Notification.permission === 'granted') {
          navigator.serviceWorker?.ready
            .then((r) => r.showNotification('Waktunya minum 💧', { body, icon: '/icon-192.png', badge: '/icon-192.png', tag: 'minum' }))
            .catch(() => new Notification('Waktunya minum 💧', { body, icon: '/icon-192.png' }))
        }
      } catch {
        /* ignore */
      }
      beep('rest')
    }, 30_000)
    return () => clearInterval(t)
  }, [settings.reminder, settings.reminderEvery])
}

function Bottle({ pct, ml, target }: { pct: number; ml: number; target: number }) {
  const level = Math.min(1, pct)
  return (
    <div className="relative mx-auto h-[300px] w-[180px]">
      <svg viewBox="0 0 180 300" className="absolute inset-0 size-full drop-shadow-[0_20px_30px_rgb(14_165_233/0.25)]">
        <defs>
          <clipPath id="bottle">
            <path d="M65 8h50v26c0 8 6 13 14 20 14 12 23 27 23 47v164c0 15-12 27-27 27H55c-15 0-27-12-27-27V101c0-20 9-35 23-47 8-7 14-12 14-20Z" />
          </clipPath>
          <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#38bdf8" />
            <stop offset="1" stopColor="#2563eb" />
          </linearGradient>
        </defs>
        <path d="M65 8h50v26c0 8 6 13 14 20 14 12 23 27 23 47v164c0 15-12 27-27 27H55c-15 0-27-12-27-27V101c0-20 9-35 23-47 8-7 14-12 14-20Z" className="fill-sky-50 dark:fill-sky-950/40" />
        <g clipPath="url(#bottle)">
          <g style={{ transform: `translateY(${292 - level * 262}px)`, transition: 'transform 1s cubic-bezier(.3,1.3,.5,1)' }}>
            <g className="animate-wave-slow" style={{ transformBox: 'fill-box' }}>
              <path d="M0 10 Q 45 -2 90 10 T 180 10 T 270 10 T 360 10 V 320 H 0 Z" fill="#7dd3fc" opacity="0.7" />
            </g>
            <g className="animate-wave" style={{ transformBox: 'fill-box' }}>
              <path d="M0 14 Q 45 4 90 14 T 180 14 T 270 14 T 360 14 V 320 H 0 Z" fill="url(#water)" />
            </g>
          </g>
        </g>
        <rect x="62" y="0" width="56" height="14" rx="5" className="fill-sky-300 dark:fill-sky-700" />
        <path d="M65 8h50v26c0 8 6 13 14 20 14 12 23 27 23 47v164c0 15-12 27-27 27H55c-15 0-27-12-27-27V101c0-20 9-35 23-47 8-7 14-12 14-20Z" fill="none" strokeWidth="3" className="stroke-sky-300/80 dark:stroke-sky-700" />
        <path d="M48 120v120" stroke="white" strokeWidth="6" strokeLinecap="round" opacity="0.35" />
      </svg>
      <div className="absolute inset-x-0 top-[44%] text-center">
        <div className={cx('text-4xl font-extrabold tracking-tight tabular-nums drop-shadow-sm', level > 0.5 ? 'text-white' : 'text-sky-700 dark:text-sky-200')}>{fmt(ml)}</div>
        <div className={cx('text-xs font-bold', level > 0.45 ? 'text-white/85' : 'text-sky-600/80 dark:text-sky-200/70')}>dari {fmt(target)} ml</div>
      </div>
    </div>
  )
}

export default function Water({ date }: { date: string }) {
  const s = useStore((x) => x)
  const day = s.days[date]
  const target = waterTarget(s.profile, latestWeight(s))
  const t = totals(day)
  const pct = t.water / target
  const [custom, setCustom] = useState('')
  const [perm, setPerm] = useState(() => ('Notification' in window ? Notification.permission : 'denied'))
  const logs = [...(day?.water ?? [])].sort((a, b) => b.t - a.t)
  const week = lastDays(7, iso())
  const cupsLeft = Math.max(0, Math.ceil((target - t.water) / 250))

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="card relative overflow-hidden p-6">
        <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-sky-200/40 blur-3xl dark:bg-sky-500/10" />
        <div className="relative flex items-start justify-between">
          <div>
            <h2 className="text-xl font-extrabold">Minum air</h2>
            <p className="muted text-sm">{pct >= 1 ? 'Target tercapai! Badan kamu berterima kasih 🎉' : `Kurang ±${cupsLeft} gelas lagi`}</p>
          </div>
          <div className="rounded-2xl bg-sky-50 px-3 py-1.5 text-lg font-extrabold text-sky-700 tabular-nums dark:bg-sky-500/15 dark:text-sky-300">{Math.round(pct * 100)}%</div>
        </div>
        <div className="relative mt-4">
          <Bottle pct={pct} ml={t.water} target={target} />
        </div>
        <div className="relative mt-6 grid grid-cols-4 gap-2">
          {s.settings.cups.map((ml) => (
            <button key={ml} onClick={() => addWater(date, ml)} className="group flex flex-col items-center gap-1 rounded-2xl bg-sky-50 py-3 font-bold text-sky-800 transition hover:-translate-y-0.5 hover:bg-sky-100 active:scale-95 dark:bg-sky-500/10 dark:text-sky-200 dark:hover:bg-sky-500/20">
              <GlassWater className="size-5 transition group-hover:scale-110" style={{ transform: `scale(${0.8 + Math.min(ml, 600) / 1500})` }} />
              <span className="text-sm tabular-nums">+{ml}</span>
              <span className="text-[10px] opacity-70">{CUP_NAME[ml] ?? 'ml'}</span>
            </button>
          ))}
        </div>
        <form
          className="relative mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            const v = Math.round(Number(custom))
            if (v > 0 && v <= 3000) {
              addWater(date, v)
              setCustom('')
            }
          }}
        >
          <input className="input" type="number" inputMode="numeric" placeholder="Jumlah lain (ml)" value={custom} onChange={(e) => setCustom(e.target.value)} />
          <button className="btn-soft shrink-0" disabled={!custom}>
            <Plus className="size-4" /> Tambah
          </button>
          <button
            type="button"
            className="btn-soft shrink-0"
            disabled={!logs.length}
            onClick={() => updateDay(date, (d) => ({ ...d, water: d.water.filter((w) => w.t !== logs[0].t) }))}
            aria-label="Batalkan terakhir"
            title="Batalkan terakhir"
          >
            <Undo2 className="size-4" />
          </button>
        </form>
      </div>

      <div className="grid content-start gap-4">
        <div className="card p-5">
          <SectionTitle>7 hari terakhir</SectionTitle>
          <BarChart
            data={week.map((d) => ({ key: d, label: shortDay(d), title: `${shortDay(d)}, ${shortDate(d)}`, value: totals(s.days[d]).water }))}
            target={target}
            unit="ml"
            barClass="fill-sky-500 dark:fill-sky-400"
            highlight={date}
          />
        </div>
        <div className="card p-5">
          <SectionTitle>Riwayat {date === iso() ? 'hari ini' : shortDate(date)}</SectionTitle>
          {logs.length === 0 ? (
            <p className="muted py-4 text-center text-sm">Belum ada catatan minum.</p>
          ) : (
            <div className="grid max-h-64 gap-1 overflow-y-auto">
              {logs.map((w) => (
                <div key={w.t} className="group flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-sky-50/70 dark:hover:bg-white/5">
                  <span className="grid size-8 place-items-center rounded-lg bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">
                    <GlassWater className="size-4" />
                  </span>
                  <span className="flex-1 text-sm font-bold tabular-nums">{fmt(w.ml)} ml</span>
                  <span className="muted text-xs tabular-nums">{timeOf(w.t)}</span>
                  <button onClick={() => updateDay(date, (d) => ({ ...d, water: d.water.filter((x) => x.t !== w.t) }))} className="grid size-8 place-items-center rounded-lg text-stone-300 hover:bg-red-50 hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100 dark:text-white/30" aria-label="Hapus">
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="card grid gap-4 p-5">
          <div className="flex items-center gap-2 font-extrabold">
            <BellRing className="size-4 text-sky-500" /> Pengingat minum
          </div>
          <Toggle
            checked={s.settings.reminder}
            onChange={async (v) => {
              if (v && 'Notification' in window && Notification.permission === 'default') setPerm(await Notification.requestPermission())
              setState((x) => ({ ...x, settings: { ...x.settings, reminder: v } }))
            }}
            label="Ingatkan saya minum"
            desc="Jam 07.00–22.00 bila belum minum dalam rentang waktu ini"
          />
          {s.settings.reminder && (
            <Segmented
              full
              size="sm"
              value={s.settings.reminderEvery}
              onChange={(v) => setState((x) => ({ ...x, settings: { ...x.settings, reminderEvery: v } }))}
              options={[45, 60, 90, 120].map((m) => ({ value: m, label: m < 60 ? `${m} mnt` : `${m / 60} jam`.replace('.', ',') }))}
            />
          )}
          <p className="muted text-xs">
            {perm === 'denied' ? 'Notifikasi diblokir browser — pengingat hanya berupa bunyi. ' : ''}Pengingat aktif selama aplikasi terbuka (termasuk saat di-install ke layar utama dan berjalan di latar).
          </p>
        </div>
        <div className="card p-5 text-sm">
          <div className="font-extrabold">💧 Kenapa {fmt(target / 1000, 1)} liter?</div>
          <p className="muted mt-1 text-xs leading-relaxed">Patokan umum ±30–35 ml per kg berat badan. Tambah 500–1.000 ml saat cuaca panas atau setelah olahraga. Urine berwarna kuning pucat tanda cairan cukup.</p>
        </div>
      </div>
    </div>
  )
}
