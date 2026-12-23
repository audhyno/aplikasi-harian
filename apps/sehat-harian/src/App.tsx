import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Droplet, Dumbbell, Flame, House, LineChart, Moon, Sun, UserRound, UtensilsCrossed } from 'lucide-react'
import { cx, MadeBy } from './components/ui'
import { addDays, dayLabel, iso, streak, useStore } from './lib/store'
import Today from './screens/Today'
import Food from './screens/Food'
import Water from './screens/Water'
import Workout from './screens/Workout'
import Progress from './screens/Progress'
import { Onboarding, ProfileModal } from './screens/Profile'
import { useWaterReminder } from './screens/Water'

export type Tab = 'hari' | 'makan' | 'air' | 'olahraga' | 'progres'

const TABS: { id: Tab; label: string; icon: typeof House }[] = [
  { id: 'hari', label: 'Hari ini', icon: House },
  { id: 'makan', label: 'Makan', icon: UtensilsCrossed },
  { id: 'air', label: 'Minum', icon: Droplet },
  { id: 'olahraga', label: 'Olahraga', icon: Dumbbell },
  { id: 'progres', label: 'Progres', icon: LineChart },
]

export default function App() {
  const profile = useStore((s) => s.profile)
  const days = useStore((s) => s.days)
  const [tab, setTab] = useState<Tab>(() => (location.hash.slice(1) as Tab) || 'hari')
  const [date, setDate] = useState(iso())
  const [profileOpen, setProfileOpen] = useState(false)
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const st = streak(days)
  useWaterReminder()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('sh-theme', dark ? 'dark' : 'light')
  }, [dark])
  useEffect(() => {
    if (!TABS.some((t) => t.id === tab)) setTab('hari')
    history.replaceState(null, '', `#${tab}`)
    window.scrollTo({ top: 0 })
  }, [tab])
  // roll over to the new day if the app stays open past midnight
  useEffect(() => {
    const t = setInterval(() => {
      const now = iso()
      setDate((d) => (d === addDays(now, -1) ? now : d))
    }, 60_000)
    return () => clearInterval(t)
  }, [])

  if (!profile) return <Onboarding />

  const dated = tab === 'hari' || tab === 'makan' || tab === 'air'
  const isToday = date === iso()

  return (
    <div className="min-h-dvh overflow-x-clip pb-28 sm:pb-12">
      <header className="sticky top-0 z-30 border-b border-rose-950/[0.06] bg-cream/80 backdrop-blur-xl dark:border-white/5 dark:bg-night/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4">
          <button onClick={() => setTab('hari')} className="flex shrink-0 items-center gap-2.5">
            <img src="/favicon.svg" alt="" className="size-9 rounded-xl shadow-[0_6px_14px_-6px_rgb(225_29_72/0.8)]" />
            <span className="hidden text-[17px] font-extrabold tracking-tight min-[400px]:block">
              Sehat <span className="text-rose-600 dark:text-rose-400">Harian</span>
            </span>
          </button>
          <nav className="ml-4 hidden gap-1 md:flex">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cx('flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold transition', tab === t.id ? 'bg-rose-950/[0.07] text-ink dark:bg-white/10 dark:text-white' : 'text-stone-500 hover:text-ink dark:text-rose-100/60 dark:hover:text-white')}
              >
                <t.icon className="size-4" /> {t.label}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <div className={cx('flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-extrabold', st ? 'bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300' : 'bg-rose-950/5 text-stone-400 dark:bg-white/5')} title="Hari beruntun mencatat">
              <Flame className={cx('size-4', st && 'fill-orange-400')} /> {st}
            </div>
            <button onClick={() => setDark(!dark)} className="grid size-10 place-items-center rounded-xl text-stone-500 hover:bg-rose-950/5 dark:text-rose-100/70 dark:hover:bg-white/5" aria-label="Ganti tema">
              {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
            </button>
            <button onClick={() => setProfileOpen(true)} className="flex items-center gap-2 rounded-xl py-1.5 pr-1.5 pl-1.5 text-stone-600 hover:bg-rose-950/5 sm:pr-3 dark:text-rose-100/80 dark:hover:bg-white/5" aria-label="Profil & pengaturan">
              <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-rose-400 to-rose-600 text-sm font-extrabold text-white">{profile.name ? profile.name[0].toUpperCase() : <UserRound className="size-4" />}</span>
              <span className="hidden text-sm font-bold sm:block">{profile.name || 'Profil'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-5">
        {dated && (
          <div className="mb-5 flex items-center justify-between gap-2">
            <button onClick={() => setDate(addDays(date, -1))} className="grid size-10 place-items-center rounded-xl bg-white shadow-soft hover:bg-rose-50 dark:bg-panel dark:hover:bg-white/5" aria-label="Hari sebelumnya">
              <ChevronLeft className="size-5" />
            </button>
            <div className="text-center">
              <div className="text-lg font-extrabold">{dayLabel(date)}</div>
              {!isToday && (
                <button onClick={() => setDate(iso())} className="text-xs font-bold text-rose-600 dark:text-rose-400">
                  Kembali ke hari ini
                </button>
              )}
            </div>
            <button onClick={() => setDate(addDays(date, 1))} disabled={isToday} className="grid size-10 place-items-center rounded-xl bg-white shadow-soft hover:bg-rose-50 disabled:opacity-30 dark:bg-panel dark:hover:bg-white/5" aria-label="Hari berikutnya">
              <ChevronRight className="size-5" />
            </button>
          </div>
        )}
        <div key={tab} className="animate-fade-up">
          {tab === 'hari' && <Today date={date} go={setTab} />}
          {tab === 'makan' && <Food date={date} />}
          {tab === 'air' && <Water date={date} />}
          {tab === 'olahraga' && <Workout date={iso()} />}
          {tab === 'progres' && <Progress />}
        </div>
      </main>
      <MadeBy className="px-4 pt-10" />

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-rose-950/[0.06] bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden dark:border-white/5 dark:bg-night/90">
        <div className="grid grid-cols-5">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={cx('flex flex-col items-center gap-1 py-2.5 text-[11px] font-bold transition', tab === t.id ? 'text-rose-600 dark:text-rose-400' : 'text-stone-400')}>
              <span className={cx('grid h-7 w-12 place-items-center rounded-full transition', tab === t.id && 'bg-rose-100 dark:bg-rose-500/15')}>
                <t.icon className="size-5" />
              </span>
              {t.label}
            </button>
          ))}
        </div>
      </nav>
      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
    </div>
  )
}
