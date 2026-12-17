import { useState } from 'react'
import { ArrowRight, Droplet, Dumbbell, Flame, GlassWater, Scale, Utensils } from 'lucide-react'
import type { Tab } from '../App'
import { BarChart } from '../components/charts'
import { Bar, cx, Ring, SectionTitle } from '../components/ui'
import { bmi, bmiCat, fmt, iso, kcalTarget, lastDays, latestWeight, macroTargets, MEALS, shortDate, shortDay, totals, useStore, waterTarget, type Meal } from '../lib/store'
import { AddFoodModal, MealCard } from './Food'
import { addWater } from './Water'

const TIPS = [
  'Makan pelan-pelan: otak butuh ±20 menit untuk merasa kenyang.',
  'Ganti teh manis dengan teh tawar bisa hemat ±90 kkal per gelas.',
  'Tidur cukup 7–9 jam membantu mengatur rasa lapar.',
  'Isi setengah piring dengan sayur dan buah.',
  'Jalan kaki 30 menit setelah makan malam membantu gula darah lebih stabil.',
  'Protein di setiap makan membantu kenyang lebih lama.',
  'Gorengan menyerap banyak minyak — pilih kukus, rebus, atau panggang.',
  'Duduk lama? Berdiri dan bergerak 2–3 menit setiap jam.',
  'Minum segelas air sebelum makan bisa membantu porsi lebih terkontrol.',
  'Konsisten lebih penting daripada sempurna. Catat saja dulu!',
]

function greeting() {
  const h = new Date().getHours()
  return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'
}

export default function Today({ date, go }: { date: string; go: (t: Tab) => void }) {
  const s = useStore((x) => x)
  const p = s.profile!
  const kg = latestWeight(s)
  const day = s.days[date]
  const t = totals(day)
  const target = kcalTarget(p, kg)
  const macro = macroTargets(target, p.goal)
  const wTarget = waterTarget(p, kg)
  const left = target - t.kcal + t.burned
  const [addMeal, setAddMeal] = useState<Meal | null>(null)
  const b = bmi(kg, p.height)
  const cat = bmiCat(b)
  const week = lastDays(7, iso())
  const tip = TIPS[Math.floor(Date.now() / 86400000) % TIPS.length]
  const over = left < 0

  return (
    <div className="grid gap-6">
      <section className="card relative overflow-hidden p-6 sm:p-7">
        <div className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full bg-gradient-to-br from-rose-300/45 via-orange-200/40 to-transparent blur-3xl dark:from-rose-600/20 dark:via-orange-700/10" />
        <div className="relative grid items-center gap-6 md:grid-cols-[auto_1fr]">
          <Ring value={t.kcal} max={target} size={196} stroke={16} color={over ? 'stroke-orange-500' : 'stroke-rose-500'} className="mx-auto">
            <div>
              <div className="muted text-xs font-bold">{over ? 'Kelebihan' : 'Sisa'}</div>
              <div className={cx('text-4xl font-extrabold tracking-tight tabular-nums', over && 'text-orange-600 dark:text-orange-400')}>{fmt(Math.abs(left))}</div>
              <div className="muted text-xs font-bold">kkal</div>
            </div>
          </Ring>
          <div>
            <p className="muted text-sm font-semibold">
              {date === iso() ? `${greeting()}${p.name ? `, ${p.name}` : ''} 👋` : 'Ringkasan hari itu'}
            </p>
            <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight sm:text-3xl">{t.kcal === 0 ? 'Yuk catat makanan pertamamu' : over ? 'Sedikit di atas target — tak apa, besok seimbangkan' : 'Asupan kamu masih di jalur yang tepat'}</h1>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <Num icon={<Utensils className="size-3.5" />} v={t.kcal} l="Makan" />
              <Num icon={<Flame className="size-3.5" />} v={t.burned} l="Olahraga" />
              <Num icon={<Scale className="size-3.5" />} v={target} l="Target" />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <MacroBar l="Protein" v={t.p} max={macro.p} c="bg-sky-500" />
              <MacroBar l="Karbo" v={t.c} max={macro.c} c="bg-amber-500" />
              <MacroBar l="Lemak" v={t.f} max={macro.f} c="bg-violet-500" />
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="card relative overflow-hidden p-5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-extrabold">
              <span className="grid size-8 place-items-center rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">
                <Droplet className="size-4" />
              </span>
              Minum
            </span>
            <button onClick={() => go('air')} className="text-stone-400 hover:text-ink dark:hover:text-white" aria-label="Buka minum">
              <ArrowRight className="size-4" />
            </button>
          </div>
          <div className="mt-3 text-2xl font-extrabold tabular-nums">
            {fmt(t.water)} <span className="text-sm font-bold text-stone-400">/ {fmt(wTarget)} ml</span>
          </div>
          <div className="mt-2 flex gap-1">
            {Array.from({ length: Math.ceil(wTarget / 250) }, (_, i) => (
              <div key={i} className={cx('h-2 flex-1 rounded-full transition-colors duration-500', i < Math.floor(t.water / 250) ? 'bg-sky-500' : 'bg-sky-100 dark:bg-sky-500/15')} />
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <button onClick={() => addWater(date, 250)} className="btn flex-1 bg-sky-50 py-2 text-sky-700 hover:bg-sky-100 dark:bg-sky-500/10 dark:text-sky-200">
              <GlassWater className="size-4" /> +250 ml
            </button>
            <button onClick={() => addWater(date, 600)} className="btn bg-sky-50 py-2 text-sky-700 hover:bg-sky-100 dark:bg-sky-500/10 dark:text-sky-200">
              +600
            </button>
          </div>
        </div>
        <button onClick={() => go('olahraga')} className="card group p-5 text-left transition hover:-translate-y-0.5 hover:shadow-lift">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-extrabold">
              <span className="grid size-8 place-items-center rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300">
                <Dumbbell className="size-4" />
              </span>
              Olahraga
            </span>
            <ArrowRight className="size-4 text-stone-400 transition group-hover:translate-x-1" />
          </div>
          <div className="mt-3 text-2xl font-extrabold tabular-nums">
            {fmt(t.minutes)} <span className="text-sm font-bold text-stone-400">menit · {fmt(t.burned)} kkal</span>
          </div>
          <Bar value={t.minutes} max={30} color="bg-gradient-to-r from-orange-400 to-rose-500" className="mt-3" />
          <p className="muted mt-2 text-xs">{t.minutes >= 30 ? 'Target 30 menit tercapai 💪' : `${30 - t.minutes} menit lagi menuju target harian`}</p>
        </button>
        <button onClick={() => go('progres')} className="card group p-5 text-left transition hover:-translate-y-0.5 hover:shadow-lift">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-extrabold">
              <span className="grid size-8 place-items-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                <Scale className="size-4" />
              </span>
              Berat badan
            </span>
            <ArrowRight className="size-4 text-stone-400 transition group-hover:translate-x-1" />
          </div>
          <div className="mt-3 text-2xl font-extrabold tabular-nums">
            {fmt(kg, 1)} <span className="text-sm font-bold text-stone-400">kg</span>
          </div>
          <p className="mt-2 text-sm">
            IMT <b>{fmt(b, 1)}</b> · <span className={cx('font-bold', cat.tone)}>{cat.name}</span>
          </p>
          <p className="muted mt-1 text-xs">{s.weights.length ? `Terakhir dicatat ${shortDate([...s.weights].sort((a, c) => a.d.localeCompare(c.d)).pop()!.d)}` : 'Belum ada catatan berat'}</p>
        </button>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div>
          <SectionTitle>Makan {date === iso() ? 'hari ini' : shortDate(date)}</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-2">
            {MEALS.map((m) => (
              <MealCard key={m.id} date={date} meal={m} target={target} onAdd={() => setAddMeal(m.id)} />
            ))}
          </div>
        </div>
        <div className="grid content-start gap-4">
          <div className="card p-5">
            <SectionTitle>Kalori 7 hari</SectionTitle>
            <BarChart data={week.map((d) => ({ key: d, label: shortDay(d), title: `${shortDay(d)}, ${shortDate(d)}`, value: totals(s.days[d]).kcal }))} target={target} unit="kkal" highlight={date} height={170} />
          </div>
          <div className="card bg-gradient-to-br from-amber-50 to-rose-50 p-5 dark:from-amber-500/10 dark:to-rose-500/5">
            <div className="text-sm font-extrabold">💡 Tips hari ini</div>
            <p className="mt-1 text-sm leading-relaxed text-stone-600 dark:text-rose-100/80">{tip}</p>
          </div>
        </div>
      </section>
      {addMeal && <AddFoodModal open onClose={() => setAddMeal(null)} date={date} meal={addMeal} />}
    </div>
  )
}

function Num({ icon, v, l }: { icon: React.ReactNode; v: number; l: string }) {
  return (
    <div className="rounded-2xl bg-rose-950/[0.04] px-3 py-2.5 dark:bg-white/5">
      <div className="muted flex items-center gap-1 text-[11px] font-bold">
        {icon} {l}
      </div>
      <div className="text-lg font-extrabold tabular-nums">{fmt(v)}</div>
    </div>
  )
}

function MacroBar({ l, v, max, c }: { l: string; v: number; max: number; c: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-bold">{l}</span>
        <span className="muted tabular-nums">
          {fmt(v)}/{max} g
        </span>
      </div>
      <Bar value={v} max={max} color={c} className="mt-1.5" />
    </div>
  )
}
