import { useMemo } from 'react'
import { Brain, ChevronRight, Ear, Flame, Keyboard, Layers, Puzzle, Sparkles, Star, Trophy, Zap } from 'lucide-react'
import type { Route } from '../App'
import type { LangId } from '../data/types'
import { ACCENT, cx, Ring } from '../components/ui'
import { allCards, decksOf, dueCards, isoOf, LANGS, mastery, newCards, setState, streakOf, today, useStore } from '../lib/store'

export default function Home({ go }: { go: (r: Route) => void }) {
  const s = useStore((x) => x)
  const lang = s.lang
  const acc = ACCENT[lang]
  const decks = decksOf(lang, s.custom[lang])
  const cards = allCards(lang, s.custom[lang])
  const due = dueCards(cards, s.srs).length
  const newLeft = Math.max(0, s.settings.newPerDay - (s.newSeen[`${isoOf(today())}:${lang}`] ?? 0))
  const newAvail = Math.min(newLeft, newCards(cards, s.srs).length)
  const xpToday = s.xp[isoOf(today())] ?? 0
  const streak = streakOf(s.xp)
  const totalXp = Object.values(s.xp).reduce((a, b) => a + b, 0)
  const learned = cards.filter((c) => mastery(s.srs[c.id]) >= 2).length
  const hour = new Date().getHours()
  const greet = hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 19 ? 'Selamat sore' : 'Selamat malam'

  return (
    <div className="space-y-8">
      {/* language switcher */}
      <section className="grid grid-cols-3 gap-2 sm:gap-3">
        {(Object.keys(LANGS) as LangId[]).map((id) => {
          const L = LANGS[id]
          const cs = allCards(id, s.custom[id])
          const lr = cs.filter((c) => mastery(s.srs[c.id]) >= 2).length
          const active = id === lang
          return (
            <button
              key={id}
              onClick={() => setState((x) => ({ ...x, lang: id }))}
              className={cx(
                'group relative overflow-hidden rounded-3xl p-3 text-left transition sm:p-4',
                active ? `bg-gradient-to-br ${ACCENT[id].grad} text-white shadow-lift` : 'card hover:-translate-y-0.5',
              )}
            >
              <div className="flex items-center justify-between">
                <span className={cx('grid size-10 place-items-center rounded-2xl text-lg font-extrabold font-cjk sm:size-12 sm:text-xl', active ? 'bg-white/20' : `${ACCENT[id].soft} ${ACCENT[id].text}`)}>{L.badge}</span>
                {active && <Star className="size-4 fill-white/90 text-white/90" />}
              </div>
              <div className="mt-3 text-[15px] font-extrabold sm:text-lg">{L.name}</div>
              <div className={cx('font-cjk text-xs', active ? 'text-white/80' : 'text-stone-500 dark:text-teal-100/60')}>{L.native}</div>
              <div className={cx('mt-2 h-1.5 overflow-hidden rounded-full', active ? 'bg-white/25' : 'bg-teal-900/[0.07] dark:bg-white/10')}>
                <div className={cx('h-full rounded-full', active ? 'bg-white' : ACCENT[id].bar)} style={{ width: `${(lr / Math.max(1, cs.length)) * 100}%` }} />
              </div>
              <div className={cx('mt-1 text-[11px] font-semibold', active ? 'text-white/80' : 'text-stone-400')}>
                {lr}/{cs.length} kata
              </div>
            </button>
          )
        })}
      </section>

      {/* hero */}
      <section className="card relative overflow-hidden p-6 sm:p-8">
        <div className={cx('pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-gradient-to-br opacity-20 blur-3xl', acc.grad)} />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <Ring value={xpToday} max={s.settings.dailyGoal} size={112} stroke={10}>
            <div className="text-center">
              <div className="text-2xl font-extrabold tabular-nums">{xpToday}</div>
              <div className="text-[11px] font-bold text-stone-400">/ {s.settings.dailyGoal} XP</div>
            </div>
          </Ring>
          <div className="flex-1">
            <p className="text-sm font-semibold text-stone-500 dark:text-teal-100/60">{greet}! 👋</p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {xpToday >= s.settings.dailyGoal ? 'Target hari ini tercapai! 🎉' : due + newAvail > 0 ? `Yuk lanjut belajar bahasa ${LANGS[lang].name}` : 'Semua kartu sudah diulang hari ini'}
            </h1>
            <div className="mt-2 flex flex-wrap gap-2 text-xs font-bold">
              <span className="flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300">
                <Flame className="size-3.5" /> {streak} hari beruntun
              </span>
              <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                <Zap className="size-3.5" /> {totalXp} XP total
              </span>
              <span className="flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
                <Brain className="size-3.5" /> {learned} kata dikuasai
              </span>
            </div>
          </div>
          <button className="btn-primary px-6 py-4 text-base" onClick={() => go(due + newAvail > 0 ? { name: 'study' } : { name: 'study', practice: true })}>
            <Layers className="size-5" />
            <span className="text-left leading-tight">
              {due + newAvail > 0 ? 'Mulai belajar' : 'Latihan bebas'}
              <span className="block text-[11px] font-semibold opacity-80">
                {due} ulang · {newAvail} baru
              </span>
            </span>
          </button>
        </div>
      </section>

      {/* modes */}
      <section>
        <h2 className="mb-3 text-lg font-extrabold">Mode latihan</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Mode icon={<Trophy className="size-6" />} title="Kuis Pilihan" desc="10 soal, pilih jawaban yang benar" tone="from-amber-400 to-orange-500" onClick={() => go({ name: 'quiz', mode: 'pilih' })} />
          <Mode icon={<Keyboard className="size-6" />} title="Ketik Jawaban" desc="Latih ingatan dengan mengetik" tone="from-sky-400 to-blue-500" onClick={() => go({ name: 'quiz', mode: 'ketik' })} />
          <Mode icon={<Ear className="size-6" />} title="Tebak Suara" desc="Dengarkan, lalu pilih artinya" tone="from-fuchsia-400 to-purple-500" onClick={() => go({ name: 'quiz', mode: 'dengar' })} />
          <Mode icon={<Puzzle className="size-6" />} title="Cocokkan" desc="Pasangkan kata secepat kilat" tone="from-emerald-400 to-teal-500" onClick={() => go({ name: 'match' })} />
        </div>
      </section>

      {/* decks */}
      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-lg font-extrabold">Topik {LANGS[lang].name}</h2>
          <span className="text-xs font-semibold text-stone-400">{cards.length} kartu</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {decks.map((d) => {
            const m = d.cards.map((c) => mastery(s.srs[c.id]))
            const hafal = m.filter((x) => x === 3).length
            const kenal = m.filter((x) => x === 2).length
            const bel = m.filter((x) => x === 1).length
            const dueD = dueCards(d.cards, s.srs).length
            return (
              <button key={d.id} onClick={() => go({ name: 'study', deck: d.id })} className="card group flex items-center gap-4 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-lift">
                <span className={cx('grid size-14 shrink-0 place-items-center rounded-2xl text-2xl font-cjk font-bold', acc.soft, acc.text)}>{d.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-extrabold">{d.name}</span>
                    {dueD > 0 && <span className="rounded-full bg-orange-100 px-1.5 text-[11px] font-bold text-orange-700 dark:bg-orange-500/20 dark:text-orange-300">{dueD}</span>}
                  </div>
                  <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-teal-900/[0.07] dark:bg-white/10">
                    <div className="bg-emerald-500" style={{ width: `${(hafal / d.cards.length) * 100}%` }} />
                    <div className="bg-teal-300" style={{ width: `${(kenal / d.cards.length) * 100}%` }} />
                    <div className="bg-amber-300" style={{ width: `${(bel / d.cards.length) * 100}%` }} />
                  </div>
                  <div className="mt-1 text-[11px] font-semibold text-stone-400">
                    {hafal + kenal}/{d.cards.length} dikuasai
                  </div>
                </div>
                <ChevronRight className="size-5 text-stone-300 transition group-hover:translate-x-1" />
              </button>
            )
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-3 text-[11px] font-semibold text-stone-400">
          <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-emerald-500" /> Hafal</span>
          <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-teal-300" /> Kenal</span>
          <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-amber-300" /> Sedang dipelajari</span>
        </div>
      </section>

      <Heatmap xp={s.xp} goal={s.settings.dailyGoal} />

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MiniStat label="Kata dikuasai" value={learned} />
        <MiniStat label="Kuis selesai" value={s.quizzes} />
        <MiniStat label="Rekor cocokkan" value={s.bestMatch[lang] ? `${s.bestMatch[lang]!.toFixed(1)} dtk` : '—'} />
        <MiniStat label="Total XP" value={totalXp} />
      </section>
    </div>
  )
}

function Mode({ icon, title, desc, tone, onClick }: { icon: React.ReactNode; title: string; desc: string; tone: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="card group p-4 text-left transition hover:-translate-y-1 hover:shadow-lift">
      <span className={cx('grid size-12 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-md transition group-hover:scale-105 group-hover:rotate-3', tone)}>{icon}</span>
      <div className="mt-3 font-extrabold">{title}</div>
      <div className="mt-0.5 text-xs leading-snug text-stone-500 dark:text-teal-100/60">{desc}</div>
    </button>
  )
}

function MiniStat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="card p-4">
      <div className="text-xs font-semibold text-stone-400">{label}</div>
      <div className="mt-1 text-2xl font-extrabold tabular-nums">{value}</div>
    </div>
  )
}

function Heatmap({ xp, goal }: { xp: Record<string, number>; goal: number }) {
  const weeks = 18
  const t = today()
  const cells = useMemo(() => {
    // align end to Saturday of this week (columns = weeks, rows = Sun..Sat)
    const wd = new Date(t * 86400000).getUTCDay()
    const end = t + (6 - wd)
    const start = end - weeks * 7 + 1
    return Array.from({ length: weeks * 7 }, (_, i) => start + i)
  }, [t])
  const active = cells.filter((d) => (xp[isoOf(d)] ?? 0) > 0).length
  return (
    <section className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-extrabold">
          <Sparkles className="size-4 text-teal-500" /> Aktivitas belajar
        </h2>
        <span className="text-xs font-semibold text-stone-400">{active} hari aktif</span>
      </div>
      <div className="overflow-x-auto pb-1">
        <div className="grid w-max grid-flow-col grid-rows-7 gap-1">
          {cells.map((d) => {
            const v = xp[isoOf(d)] ?? 0
            const lvl = d > t ? -1 : v === 0 ? 0 : v < goal / 2 ? 1 : v < goal ? 2 : 3
            return (
              <div
                key={d}
                title={`${isoOf(d)}: ${v} XP`}
                className={cx(
                  'size-3.5 rounded-[4px] sm:size-4',
                  lvl === -1 && 'bg-transparent',
                  lvl === 0 && 'bg-teal-900/[0.06] dark:bg-white/[0.06]',
                  lvl === 1 && 'bg-teal-200 dark:bg-teal-800',
                  lvl === 2 && 'bg-teal-400 dark:bg-teal-600',
                  lvl === 3 && 'bg-teal-600 dark:bg-teal-400',
                  d === t && 'ring-2 ring-amber-400 ring-offset-1 ring-offset-white dark:ring-offset-[#12201d]',
                )}
              />
            )
          })}
        </div>
      </div>
    </section>
  )
}
