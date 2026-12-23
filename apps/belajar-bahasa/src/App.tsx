import { useEffect, useState } from 'react'
import { BookOpen, Flame, House, Library, Moon, Settings as SettingsIcon, Sun, Trophy } from 'lucide-react'
import { cx } from './components/ui'
import { useStore, streakOf } from './lib/store'
import Home from './screens/Home'
import Study from './screens/Study'
import Quiz from './screens/Quiz'
import Match from './screens/Match'
import Cards from './screens/Cards'
import Settings from './screens/Settings'

export type Route =
  | { name: 'home' }
  | { name: 'study'; deck?: string; practice?: boolean }
  | { name: 'quiz'; mode: 'pilih' | 'ketik' | 'dengar' }
  | { name: 'match' }
  | { name: 'cards' }

export default function App() {
  const [route, setRoute] = useState<Route>({ name: 'home' })
  const [settings, setSettings] = useState(false)
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const xp = useStore((s) => s.xp)
  const streak = streakOf(xp)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('bb-theme', dark ? 'dark' : 'light')
  }, [dark])
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [route])

  const go = (r: Route) => setRoute(r)
  const inSession = route.name === 'study' || route.name === 'quiz' || route.name === 'match'

  if (inSession)
    return (
      <div className="min-h-dvh">
        {route.name === 'study' && <Study deck={route.deck} practice={route.practice} onExit={() => go({ name: 'home' })} />}
        {route.name === 'quiz' && <Quiz mode={route.mode} onExit={() => go({ name: 'home' })} />}
        {route.name === 'match' && <Match onExit={() => go({ name: 'home' })} />}
      </div>
    )

  const tabs = [
    { id: 'home' as const, label: 'Beranda', icon: House },
    { id: 'cards' as const, label: 'Kamus & Kartu', icon: Library },
  ]

  return (
    <div className="min-h-dvh pb-24 sm:pb-10">
      <header className="sticky top-0 z-30 border-b border-teal-900/[0.06] bg-mint/80 backdrop-blur-xl dark:border-white/5 dark:bg-[#0b1513]/80">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-4">
          <button onClick={() => go({ name: 'home' })} className="flex items-center gap-2.5">
            <img src="/favicon.svg" alt="" className="size-9 rounded-xl shadow-[0_6px_14px_-6px_rgb(13_148_136/0.8)]" />
            <span className="text-[17px] font-extrabold tracking-tight">
              Belajar <span className="text-teal-600 dark:text-teal-400">Bahasa</span>
            </span>
          </button>
          <nav className="ml-6 hidden gap-1 sm:flex">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => go({ name: t.id })}
                className={cx('flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold transition', route.name === t.id ? 'bg-teal-900/[0.07] text-ink dark:bg-white/10 dark:text-white' : 'text-stone-500 hover:text-ink dark:text-teal-100/60')}
              >
                <t.icon className="size-4" /> {t.label}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <div className={cx('flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-extrabold', streak ? 'bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300' : 'bg-teal-900/5 text-stone-400 dark:bg-white/5')} title="Hari beruntun">
              <Flame className={cx('size-4', streak && 'fill-orange-400')} /> {streak}
            </div>
            <button onClick={() => setDark(!dark)} className="grid size-10 place-items-center rounded-xl text-stone-500 hover:bg-teal-900/5 dark:text-teal-100/70 dark:hover:bg-white/5" aria-label="Ganti tema">
              {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
            </button>
            <button onClick={() => setSettings(true)} className="grid size-10 place-items-center rounded-xl text-stone-500 hover:bg-teal-900/5 dark:text-teal-100/70 dark:hover:bg-white/5" aria-label="Pengaturan">
              <SettingsIcon className="size-5" />
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 pt-6">
        {route.name === 'home' && <Home go={go} />}
        {route.name === 'cards' && <Cards />}
      </main>
      <footer className="px-4 pt-10 text-center text-xs text-stone-500 dark:text-teal-100/60">
        Dibuat oleh{' '}
        <a href="https://audhyno.vercel.app" className="underline underline-offset-2" target="_blank" rel="noopener">
          Dude Audhyno Danarto
        </a>
      </footer>
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-teal-900/[0.06] bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl sm:hidden dark:border-white/5 dark:bg-[#0b1513]/90">
        <div className="grid grid-cols-4">
          <NavBtn active={route.name === 'home'} onClick={() => go({ name: 'home' })} icon={<House className="size-5" />} label="Beranda" />
          <NavBtn active={false} onClick={() => go({ name: 'study' })} icon={<BookOpen className="size-5" />} label="Belajar" />
          <NavBtn active={false} onClick={() => go({ name: 'quiz', mode: 'pilih' })} icon={<Trophy className="size-5" />} label="Kuis" />
          <NavBtn active={route.name === 'cards'} onClick={() => go({ name: 'cards' })} icon={<Library className="size-5" />} label="Kamus" />
        </div>
      </nav>
      <Settings open={settings} onClose={() => setSettings(false)} />
    </div>
  )
}

function NavBtn({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button onClick={onClick} className={cx('flex flex-col items-center gap-1 py-2.5 text-[11px] font-bold', active ? 'text-teal-600 dark:text-teal-400' : 'text-stone-400')}>
      {icon}
      {label}
    </button>
  )
}
