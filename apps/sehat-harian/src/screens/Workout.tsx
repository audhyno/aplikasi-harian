import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Activity, ChevronRight, Clock, Flame, Pause, Play, Plus, SkipBack, SkipForward, Timer, Trash2, Trophy, X } from 'lucide-react'
import { ACTIVITIES, EX, kcalOf, ROUTINES, type Exercise, type Routine } from '../data/workouts'
import { cx, Modal, Ring, SectionTitle, Stepper } from '../components/ui'
import { beep, keepAwake, say } from '../lib/audio'
import { fmt, getState, iso, lastDays, latestWeight, shortDay, timeOf, totals, uid, updateDay, useStore } from '../lib/store'

const durationOf = (r: Routine) => r.rounds * (r.items.length * r.work + (r.items.length - 1) * r.rest) + (r.rounds - 1) * r.rest
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

function estimateKcal(r: Routine, kg: number) {
  let k = 0
  for (const id of r.items) k += kcalOf(EX[id].met, kg, (r.work * r.rounds) / 60)
  return Math.round(k)
}

const LEVEL_TONE: Record<Routine['level'], string> = {
  Santai: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  Pemula: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  Menengah: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  Berat: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
}

export default function Workout({ date }: { date: string }) {
  const s = useStore((x) => x)
  const kg = latestWeight(s)
  const day = s.days[date]
  const t = totals(day)
  const [detail, setDetail] = useState<Routine | null>(null)
  const [playing, setPlaying] = useState<Routine | null>(null)
  const [activity, setActivity] = useState(false)
  const [timer, setTimer] = useState(false)
  const week = lastDays(7, date)
  const activeDays = week.filter((d) => (s.days[d]?.workouts.length ?? 0) > 0).length

  if (playing) return createPortal(<Player routine={playing} onExit={() => setPlaying(null)} />, document.body)

  return (
    <div className="grid gap-6">
      <div className="card relative overflow-hidden p-6">
        <div className="pointer-events-none absolute -top-20 -right-10 size-72 rounded-full bg-gradient-to-br from-orange-300/40 to-rose-400/30 blur-3xl dark:from-orange-500/15 dark:to-rose-500/10" />
        <div className="relative flex flex-wrap items-center gap-6">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-extrabold tracking-tight">Olahraga di rumah</h1>
            <p className="muted text-sm">Tanpa alat, dipandu suara dan timer. Saran WHO: 150 menit aktivitas sedang per minggu.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="btn-primary" onClick={() => setTimer(true)}>
                <Timer className="size-4" /> Timer interval
              </button>
              <button className="btn-ghost" onClick={() => setActivity(true)}>
                <Plus className="size-4" /> Catat aktivitas lain
              </button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat icon={<Clock className="size-4" />} v={fmt(t.minutes)} l="menit hari ini" />
            <Stat icon={<Flame className="size-4" />} v={fmt(t.burned)} l="kkal terbakar" />
            <Stat icon={<Trophy className="size-4" />} v={`${activeDays}/7`} l="hari aktif" />
          </div>
        </div>
        <div className="relative mt-5 flex gap-1.5">
          {week.map((d) => {
            const n = s.days[d]?.workouts.length ?? 0
            return (
              <div key={d} className="flex-1 text-center">
                <div className={cx('mx-auto grid h-9 place-items-center rounded-xl text-xs font-extrabold transition', n ? 'bg-gradient-to-br from-orange-400 to-rose-500 text-white' : 'bg-rose-950/[0.05] text-stone-400 dark:bg-white/5')}>{n ? '🔥' : '·'}</div>
                <div className={cx('mt-1 text-[10px] font-bold', d === iso() ? 'text-rose-600 dark:text-rose-400' : 'text-stone-400')}>{shortDay(d)}</div>
              </div>
            )
          })}
        </div>
      </div>

      {(day?.workouts.length ?? 0) > 0 && (
        <div>
          <SectionTitle>Tercatat hari ini</SectionTitle>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {day!.workouts.map((w) => (
              <div key={w.id} className="card group flex items-center gap-3 p-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-orange-50 text-xl dark:bg-white/5">{w.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">{w.name}</div>
                  <div className="muted text-xs">
                    {fmt(w.minutes)} menit · {fmt(w.kcal)} kkal · {timeOf(w.t)}
                  </div>
                </div>
                <button onClick={() => updateDay(date, (d) => ({ ...d, workouts: d.workouts.filter((x) => x.id !== w.id) }))} className="grid size-8 place-items-center rounded-lg text-stone-300 hover:bg-red-50 hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100 dark:text-white/30" aria-label="Hapus">
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <SectionTitle>Pilih latihan</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ROUTINES.map((r) => (
            <button key={r.id} onClick={() => setDetail(r)} className="card group relative overflow-hidden p-0 text-left transition hover:-translate-y-1 hover:shadow-lift">
              <div className={cx('relative h-24 overflow-hidden bg-gradient-to-br p-4 text-white', r.tone)}>
                <div className="absolute -right-2 -bottom-4 flex text-5xl opacity-90 drop-shadow-lg transition group-hover:scale-110">
                  {r.items.slice(0, 3).map((id, i) => (
                    <span key={i} style={{ transform: `translateY(${i * -6}px) rotate(${(i - 1) * 8}deg)` }}>
                      {EX[id].emoji}
                    </span>
                  ))}
                </div>
                <span className="rounded-lg bg-white/25 px-2 py-0.5 text-[11px] font-extrabold backdrop-blur">{Math.round(durationOf(r) / 60)} menit</span>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-extrabold">{r.name}</div>
                  <span className={cx('rounded-lg px-2 py-0.5 text-[11px] font-extrabold', LEVEL_TONE[r.level])}>{r.level}</span>
                </div>
                <p className="muted mt-1 text-xs">{r.desc}</p>
                <div className="mt-3 flex items-center gap-3 text-xs font-bold text-stone-500 dark:text-rose-100/60">
                  <span>{r.items.length * r.rounds} gerakan</span>
                  <span>·</span>
                  <span>±{estimateKcal(r, kg)} kkal</span>
                  <ChevronRight className="ml-auto size-4 transition group-hover:translate-x-1" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {detail && (
        <Modal open onClose={() => setDetail(null)} title={detail.name}>
          <RoutineDetail
            routine={detail}
            kg={kg}
            onStart={(r) => {
              setDetail(null)
              setPlaying(r)
            }}
          />
        </Modal>
      )}
      <ActivityModal open={activity} onClose={() => setActivity(false)} date={date} kg={kg} />
      <IntervalModal
        open={timer}
        onClose={() => setTimer(false)}
        onStart={(r) => {
          setTimer(false)
          setPlaying(r)
        }}
      />
    </div>
  )
}

function Stat({ icon, v, l }: { icon: React.ReactNode; v: string; l: string }) {
  return (
    <div className="min-w-24 rounded-2xl bg-white/70 px-3 py-2.5 dark:bg-white/5">
      <div className="flex items-center justify-center gap-1 text-rose-500">{icon}</div>
      <div className="text-xl font-extrabold tabular-nums">{v}</div>
      <div className="muted text-[10px] font-bold">{l}</div>
    </div>
  )
}

function RoutineDetail({ routine, kg, onStart }: { routine: Routine; kg: number; onStart: (r: Routine) => void }) {
  const [work, setWork] = useState(routine.work)
  const [rest, setRest] = useState(routine.rest)
  const [rounds, setRounds] = useState(routine.rounds)
  const r = { ...routine, work, rest, rounds }
  return (
    <div className="grid gap-4">
      <p className="muted -mt-2 text-sm">{routine.desc}</p>
      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="label">Gerak (dtk)</label>
          <Stepper value={work} onChange={setWork} step={5} min={10} max={180} />
        </div>
        <div>
          <label className="label">Istirahat</label>
          <Stepper value={rest} onChange={setRest} step={5} min={0} max={120} />
        </div>
        <div>
          <label className="label">Putaran</label>
          <Stepper value={rounds} onChange={setRounds} min={1} max={6} />
        </div>
      </div>
      <div className="flex items-center justify-between rounded-2xl bg-rose-950/[0.04] px-4 py-3 text-sm font-bold dark:bg-white/5">
        <span>⏱️ {mmss(durationOf(r))} menit</span>
        <span>🔥 ±{estimateKcal(r, kg)} kkal</span>
        <span>💪 {r.items.length * rounds} gerakan</span>
      </div>
      <div className="grid gap-1.5">
        {routine.items.map((id, i) => {
          const e = EX[id]
          return (
            <details key={i} className="group rounded-2xl bg-rose-950/[0.03] px-3 py-2 dark:bg-white/[0.04]">
              <summary className="flex cursor-pointer list-none items-center gap-3">
                <span className="w-5 text-center text-xs font-bold text-stone-400">{i + 1}</span>
                <span className="text-2xl">{e.emoji}</span>
                <span className="flex-1 text-sm font-bold">{e.name}</span>
                <span className="text-xs font-bold text-stone-400 tabular-nums">{work}d</span>
                <ChevronRight className="size-4 text-stone-400 transition group-open:rotate-90" />
              </summary>
              <p className="muted mt-2 pl-[60px] text-xs leading-relaxed">{e.how}</p>
            </details>
          )
        })}
      </div>
      <button className="btn-primary sticky bottom-0 py-4 text-base" onClick={() => onStart(r)}>
        <Play className="size-5 fill-white" /> Mulai latihan
      </button>
    </div>
  )
}

function IntervalModal({ open, onClose, onStart }: { open: boolean; onClose: () => void; onStart: (r: Routine) => void }) {
  const [work, setWork] = useState(40)
  const [rest, setRest] = useState(20)
  const [rounds, setRounds] = useState(8)
  const presets = [
    { n: 'Tabata', w: 20, r: 10, k: 8 },
    { n: 'HIIT 40/20', w: 40, r: 20, k: 10 },
    { n: 'EMOM 1 mnt', w: 45, r: 15, k: 10 },
    { n: 'Plank challenge', w: 60, r: 30, k: 3 },
  ]
  const r: Routine = { id: 'interval', name: 'Timer interval', desc: '', level: 'Menengah', tone: '', work, rest, rounds: 1, items: Array(rounds).fill('interval') }
  return (
    <Modal open={open} onClose={onClose} title="Timer interval">
      <div className="grid gap-4">
        <div className="grid grid-cols-2 gap-2">
          {presets.map((p) => (
            <button
              key={p.n}
              onClick={() => {
                setWork(p.w)
                setRest(p.r)
                setRounds(p.k)
              }}
              className={cx('rounded-2xl border-2 px-3 py-2.5 text-left transition', work === p.w && rest === p.r && rounds === p.k ? 'border-rose-500 bg-rose-50 dark:bg-rose-500/10' : 'border-rose-950/[0.07] hover:border-rose-200 dark:border-white/10')}
            >
              <div className="text-sm font-extrabold">{p.n}</div>
              <div className="muted text-xs">
                {p.w}d gerak · {p.r}d istirahat · {p.k}×
              </div>
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="label">Gerak (dtk)</label>
            <Stepper value={work} onChange={setWork} step={5} min={5} max={600} />
          </div>
          <div>
            <label className="label">Istirahat</label>
            <Stepper value={rest} onChange={setRest} step={5} min={0} max={600} />
          </div>
          <div>
            <label className="label">Ronde</label>
            <Stepper value={rounds} onChange={setRounds} min={1} max={50} />
          </div>
        </div>
        <div className="rounded-2xl bg-rose-950/[0.04] px-4 py-3 text-center text-sm font-bold dark:bg-white/5">Total {mmss(rounds * work + (rounds - 1) * rest)} menit</div>
        <button className="btn-primary py-4 text-base" onClick={() => onStart(r)}>
          <Play className="size-5 fill-white" /> Mulai
        </button>
      </div>
    </Modal>
  )
}

function ActivityModal({ open, onClose, date, kg }: { open: boolean; onClose: () => void; date: string; kg: number }) {
  const [pick, setPick] = useState(ACTIVITIES[0])
  const [min, setMin] = useState(30)
  const kcal = kcalOf(pick.met, kg, min)
  return (
    <Modal open={open} onClose={onClose} title="Catat aktivitas">
      <div className="grid gap-4">
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {ACTIVITIES.map((a) => (
            <button key={a.name} onClick={() => setPick(a)} className={cx('flex items-center gap-2 rounded-2xl border-2 px-3 py-2 text-left text-sm font-bold transition', pick.name === a.name ? 'border-rose-500 bg-rose-50 dark:bg-rose-500/10' : 'border-transparent bg-rose-950/[0.04] hover:bg-rose-950/[0.07] dark:bg-white/5')}>
              <span className="text-lg">{a.emoji}</span>
              <span className="leading-tight">{a.name}</span>
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 items-end gap-3">
          <div>
            <label className="label">Durasi</label>
            <Stepper value={min} onChange={setMin} step={5} min={5} max={600} suffix="mnt" />
          </div>
          <div className="rounded-2xl bg-orange-50 px-4 py-2.5 text-center dark:bg-orange-500/10">
            <div className="text-2xl font-extrabold text-orange-600 tabular-nums dark:text-orange-300">{fmt(kcal)}</div>
            <div className="text-[11px] font-bold text-orange-700/70 dark:text-orange-200/70">kkal terbakar (perkiraan)</div>
          </div>
        </div>
        <button
          className="btn-primary py-3.5"
          onClick={() => {
            updateDay(date, (d) => ({ ...d, workouts: [...d.workouts, { id: uid(), name: pick.name, emoji: pick.emoji, minutes: min, kcal, t: Date.now() }] }))
            onClose()
          }}
        >
          <Activity className="size-4" /> Simpan aktivitas
        </button>
      </div>
    </Modal>
  )
}

/* ---------------- Player ---------------- */

type Step = { kind: 'prep' | 'work' | 'rest'; ex: Exercise; secs: number; n?: number }

const INTERVAL_EX: Exercise = { id: 'interval', name: 'Gerak!', emoji: '⚡', how: 'Lakukan gerakan pilihanmu dengan intensitas tinggi.', met: 8 }

function buildSteps(r: Routine): Step[] {
  const exs = r.items.map((id) => EX[id] ?? INTERVAL_EX)
  const steps: Step[] = [{ kind: 'prep', ex: exs[0], secs: 10 }]
  let n = 0
  for (let round = 0; round < r.rounds; round++) {
    exs.forEach((ex, i) => {
      n++
      steps.push({ kind: 'work', ex, secs: r.work, n })
      const last = round === r.rounds - 1 && i === exs.length - 1
      if (!last && r.rest > 0) steps.push({ kind: 'rest', ex: exs[(i + 1) % exs.length], secs: r.rest })
    })
  }
  return steps
}

function Player({ routine, onExit }: { routine: Routine; onExit: () => void }) {
  const steps = useMemo(() => buildSteps(routine), [routine])
  const totalWork = steps.filter((s) => s.kind === 'work').length
  const [i, setI] = useState(0)
  const [left, setLeft] = useState(steps[0].secs)
  const [paused, setPaused] = useState(false)
  const [done, setDone] = useState(false)
  const endAt = useRef(Date.now() + steps[0].secs * 1000)
  const workDone = useRef(0) // seconds of work completed
  const activeDone = useRef(0) // seconds of work + rest
  const kcalDone = useRef(0)
  const lastWhole = useRef(-1)
  const saved = useRef(false)
  const kg = latestWeight(getState())
  const step = steps[i]
  const isInterval = routine.id === 'interval'

  const announce = useCallback(
    (k: number) => {
      const s = steps[k]
      if (!s) return
      if (s.kind === 'prep') say(`Bersiap. Gerakan pertama, ${s.ex.name}.`)
      if (s.kind === 'work') {
        beep('go')
        say(isInterval ? `Ronde ${s.n}. Mulai!` : `${s.ex.name}. Mulai!`)
      }
      if (s.kind === 'rest') {
        beep('rest')
        say(isInterval ? 'Istirahat.' : `Istirahat. Selanjutnya, ${s.ex.name}.`)
      }
    },
    [steps, isInterval],
  )

  const save = useCallback(() => {
    if (saved.current || workDone.current < 30) return
    saved.current = true
    const minutes = Math.max(1, Math.round(activeDone.current / 60))
    updateDay(iso(), (d) => ({
      ...d,
      workouts: [...d.workouts, { id: uid(), name: routine.name, emoji: isInterval ? '⏱️' : (EX[routine.items[0]]?.emoji ?? '💪'), minutes, kcal: Math.round(kcalDone.current), t: Date.now() }],
    }))
  }, [routine, isInterval])

  const goTo = useCallback(
    (k: number) => {
      if (k >= steps.length) {
        setDone(true)
        beep('done')
        say('Selesai! Kerja bagus, kamu hebat.')
        return
      }
      const nk = Math.max(0, k)
      setI(nk)
      endAt.current = Date.now() + steps[nk].secs * 1000
      setLeft(steps[nk].secs)
      lastWhole.current = -1
      announce(nk)
    },
    [steps, announce],
  )

  useEffect(() => {
    announce(0)
    void keepAwake(true)
    return () => {
      void keepAwake(false)
      window.speechSynthesis?.cancel()
    }
  }, [announce])

  useEffect(() => {
    if (done) save()
  }, [done, save])

  useEffect(() => {
    if (paused || done) return
    let last = Date.now()
    const t = setInterval(() => {
      const now = Date.now()
      const rem = (endAt.current - now) / 1000
      const dt = (now - last) / 1000
      if (step.kind !== 'prep') activeDone.current += dt
      if (step.kind === 'work') {
        workDone.current += dt
        kcalDone.current += (step.ex.met * 3.5 * kg * (dt / 60)) / 200
      }
      last = now
      const whole = Math.ceil(rem)
      if (whole !== lastWhole.current) {
        lastWhole.current = whole
        if (whole <= 3 && whole >= 1) beep('tick')
        if (step.kind === 'work' && step.ex.switchSide && whole === Math.round(step.secs / 2)) say('Ganti sisi')
        if (step.kind === 'work' && !step.ex.switchSide && step.secs >= 40 && whole === Math.round(step.secs / 2)) say('Setengah jalan, terus!')
      }
      if (rem <= 0) goTo(i + 1)
      else setLeft(rem)
    }, 100)
    return () => clearInterval(t)
  }, [paused, done, step, i, goTo, kg])

  // re-acquire wake lock when returning to the tab
  useEffect(() => {
    const v = () => document.visibilityState === 'visible' && keepAwake(true)
    document.addEventListener('visibilitychange', v)
    return () => document.removeEventListener('visibilitychange', v)
  }, [])

  const togglePause = () => {
    if (paused) {
      endAt.current = Date.now() + left * 1000
      setPaused(false)
    } else setPaused(true)
  }

  const exit = () => {
    if (!done && workDone.current >= 30) {
      if (confirm('Akhiri latihan? Gerakan yang sudah dilakukan tetap dicatat.')) {
        save()
        onExit()
      }
      return
    }
    onExit()
  }

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault()
        if (!done) togglePause()
      }
      if (e.key === 'ArrowRight' && !done) goTo(i + 1)
      if (e.key === 'ArrowLeft' && !done) goTo(i - 1)
      if (e.key === 'Escape') exit()
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const phaseTone = step.kind === 'work' ? 'from-rose-500 to-orange-500' : step.kind === 'rest' ? 'from-sky-500 to-indigo-500' : 'from-amber-400 to-orange-500'
  const ring = step.kind === 'work' ? 'stroke-rose-500' : step.kind === 'rest' ? 'stroke-sky-500' : 'stroke-amber-400'
  const nextWork = steps.slice(i + 1).find((s) => s.kind === 'work')

  if (done) {
    const minutes = Math.round(activeDone.current / 60)
    return (
      <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-cream p-4 dark:bg-night">
        <div className="w-full max-w-sm animate-pop text-center">
          <div className="mx-auto grid size-28 place-items-center rounded-[2rem] bg-gradient-to-br from-amber-300 to-rose-500 text-6xl shadow-lift">🏆</div>
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight">Latihan selesai!</h1>
          <p className="muted mt-1">{routine.name}</p>
          <div className="mt-6 grid grid-cols-3 gap-2">
            <Stat icon={<Clock className="size-4" />} v={String(Math.max(1, minutes))} l="menit" />
            <Stat icon={<Flame className="size-4" />} v={fmt(kcalDone.current)} l="kkal" />
            <Stat icon={<Activity className="size-4" />} v={String(totalWork)} l={isInterval ? 'ronde' : 'gerakan'} />
          </div>
          <p className="muted mt-4 text-sm">Tersimpan di catatan hari ini. Jangan lupa minum air 💧</p>
          <button className="btn-primary mt-6 w-full py-4 text-base" onClick={onExit}>
            Kembali
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-cream dark:bg-night">
      <div className={cx('pointer-events-none absolute inset-x-0 top-0 h-[70%] bg-gradient-to-br opacity-20 dark:opacity-30', phaseTone)} style={{ maskImage: 'linear-gradient(to bottom, black 30%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, black 30%, transparent)' }} />
      <div className="relative mx-auto flex w-full max-w-xl flex-1 flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-3">
          <button onClick={exit} className="grid size-10 place-items-center rounded-xl bg-white/70 shadow-soft dark:bg-white/10" aria-label="Akhiri">
            <X className="size-5" />
          </button>
          <div className="flex flex-1 gap-1">
            {steps
              .filter((s) => s.kind === 'work')
              .map((_, k) => {
                const doneW = steps.slice(0, i).filter((x) => x.kind === 'work').length
                return <div key={k} className={cx('h-1.5 flex-1 rounded-full transition-colors', k < doneW ? 'bg-rose-500' : k === doneW && step.kind === 'work' ? 'bg-rose-300' : 'bg-rose-950/10 dark:bg-white/10')} />
              })}
          </div>
          <span className="text-xs font-bold text-stone-500 tabular-nums">
            {steps.slice(0, i + 1).filter((x) => x.kind === 'work').length}/{totalWork}
          </span>
        </div>

        <div className="mt-6 text-center">
          <span className={cx('inline-block rounded-full bg-gradient-to-r px-4 py-1.5 text-sm font-extrabold tracking-wide text-white uppercase shadow-soft', phaseTone)}>{step.kind === 'work' ? (isInterval ? `Ronde ${step.n}` : 'Gerak!') : step.kind === 'rest' ? 'Istirahat' : 'Bersiap'}</span>
        </div>

        <div className="mt-6 flex justify-center">
          <Ring value={left} max={step.secs} size={248} stroke={14} color={ring}>
            <div>
              <div className={cx('text-7xl', step.kind === 'work' && !paused && 'animate-breathe')}>{step.kind === 'rest' ? '😮‍💨' : step.ex.emoji}</div>
              <div className="mt-1 text-5xl font-extrabold tracking-tight tabular-nums">{Math.ceil(left)}</div>
            </div>
          </Ring>
        </div>

        <div className="mt-6 text-center">
          <h2 className="text-2xl font-extrabold tracking-tight">{step.kind === 'rest' ? `Selanjutnya: ${step.ex.name}` : step.ex.name}</h2>
          {!isInterval && <p className="muted mx-auto mt-2 max-w-md text-sm leading-relaxed">{step.ex.how}</p>}
          {step.kind === 'work' && step.ex.switchSide && <p className="mt-2 text-xs font-bold text-rose-600 dark:text-rose-400">↔ Ganti sisi di tengah waktu</p>}
        </div>

        <div className="mt-auto pt-8">
          {nextWork && step.kind !== 'rest' && !isInterval && (
            <div className="mb-4 flex items-center gap-3 rounded-2xl bg-white/70 px-4 py-3 shadow-soft dark:bg-white/5">
              <span className="text-2xl">{nextWork.ex.emoji}</span>
              <span className="flex-1 text-sm">
                <span className="muted block text-[11px] font-bold">BERIKUTNYA</span>
                <span className="font-bold">{nextWork.ex.name}</span>
              </span>
            </div>
          )}
          <div className="flex items-center justify-center gap-4">
            <button onClick={() => goTo(i - 1)} disabled={i === 0} className="grid size-14 place-items-center rounded-2xl bg-white shadow-soft disabled:opacity-30 dark:bg-white/10" aria-label="Sebelumnya">
              <SkipBack className="size-6" />
            </button>
            <button onClick={togglePause} className={cx('grid size-20 place-items-center rounded-[1.75rem] bg-gradient-to-br text-white shadow-lift transition active:scale-95', phaseTone)} aria-label={paused ? 'Lanjutkan' : 'Jeda'}>
              {paused ? <Play className="size-9 fill-white" /> : <Pause className="size-9 fill-white" />}
            </button>
            <button onClick={() => goTo(i + 1)} className="grid size-14 place-items-center rounded-2xl bg-white shadow-soft dark:bg-white/10" aria-label="Lewati">
              <SkipForward className="size-6" />
            </button>
          </div>
          {paused && <p className="mt-3 text-center text-sm font-bold text-stone-500">Dijeda — ketuk ▶ untuk lanjut</p>}
          <p className="mt-3 hidden text-center text-xs text-stone-400 sm:block">Spasi = jeda · ← → = pindah gerakan · Esc = akhiri</p>
        </div>
      </div>
    </div>
  )
}

