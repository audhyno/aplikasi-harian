import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  Box,
  ChevronRight,
  Clock3,
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  WifiOff,
  X,
  Zap,
} from 'lucide-react'
import { CATEGORIES, TOOLS, categoryOf, findTool, type CategoryId, type Tool } from './tools/registry'
import { cx, Spinner, useLocalState } from './components/ui'

function useHashRoute() {
  const read = () => decodeURIComponent(location.hash.replace(/^#\/?/, ''))
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const on = () => {
      setRoute(read())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('ks-theme', dark ? 'dark' : 'light')
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', dark ? '#0f0e0d' : '#f6f5f2'))
  }, [dark])
  return [dark, setDark] as const
}

export default function App() {
  const route = useHashRoute()
  const [dark, setDark] = useTheme()
  const [favs, setFavs] = useLocalState<string[]>('ks-favs', [])
  const [recent, setRecent] = useLocalState<string[]>('ks-recent', [])
  const tool = route ? findTool(route) : undefined

  useEffect(() => {
    if (tool) {
      setRecent((r) => [tool.id, ...r.filter((x) => x !== tool.id)].slice(0, 6))
      document.title = `${tool.name} — Kotak Serbaguna`
    } else {
      document.title = 'Kotak Serbaguna — Alat Foto, PDF, QR & Kalkulator Gratis'
    }
  }, [tool, setRecent])

  const toggleFav = (id: string) => setFavs((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))

  return (
    <div className="min-h-dvh overflow-x-clip">
      <Header dark={dark} setDark={setDark} />
      <main className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6">
        {tool ? (
          <ToolPage tool={tool} fav={favs.includes(tool.id)} onFav={() => toggleFav(tool.id)} />
        ) : (
          <Home favs={favs} recent={recent} onFav={toggleFav} />
        )}
      </main>
      <Footer />
    </div>
  )
}

function Header({ dark, setDark }: { dark: boolean; setDark: (v: boolean) => void }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(true)
      }
      if (e.key === '/' && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-stone-200/70 bg-paper/80 backdrop-blur-xl dark:border-stone-800/80 dark:bg-[#0f0e0d]/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <a href="#/" className="flex items-center gap-2.5 font-extrabold tracking-tight">
            <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-[0_6px_16px_-6px_rgb(234_88_12/0.8)]">
              <Box className="size-5" strokeWidth={2.2} />
            </span>
            <span className="hidden text-[17px] sm:block">
              Kotak <span className="text-brand-600">Serbaguna</span>
            </span>
          </a>
          <button
            onClick={() => setOpen(true)}
            className="ml-auto flex h-10 w-full max-w-xs items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 text-sm text-stone-400 transition hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-stone-700"
          >
            <Search className="size-4" />
            <span>Cari alat…</span>
            <kbd className="ml-auto hidden rounded-md border border-stone-200 bg-stone-50 px-1.5 py-0.5 text-[11px] font-semibold text-stone-500 sm:block dark:border-stone-700 dark:bg-stone-800">
              Ctrl K
            </kbd>
          </button>
          <button
            onClick={() => setDark(!dark)}
            aria-label="Ganti tema"
            className="grid size-10 shrink-0 place-items-center rounded-xl border border-stone-200 bg-white text-stone-600 transition hover:text-brand-600 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300"
          >
            {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
          </button>
        </div>
      </header>
      {open && <CommandPalette onClose={() => setOpen(false)} />}
    </>
  )
}

function CommandPalette({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const results = useMemo(() => searchTools(q), [q])
  useEffect(() => inputRef.current?.focus(), [])
  useEffect(() => setIdx(0), [q])
  const go = (t: Tool) => {
    location.hash = `#/${t.id}`
    onClose()
  }
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-stone-950/40 p-4 pt-[12vh] backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg animate-pop overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-stone-900" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-stone-200 px-4 dark:border-stone-800">
          <Search className="size-5 text-stone-400" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose()
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setIdx((i) => Math.min(results.length - 1, i + 1))
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault()
                setIdx((i) => Math.max(0, i - 1))
              }
              if (e.key === 'Enter' && results[idx]) go(results[idx])
            }}
            placeholder="Mau ngapain? mis. kompres, pdf, wifi…"
            className="h-14 flex-1 bg-transparent text-[15px] outline-none placeholder:text-stone-400"
          />
          <button onClick={onClose} className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800">
            <X className="size-4" />
          </button>
        </div>
        <div className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <p className="px-3 py-8 text-center text-sm text-stone-500">Alat tidak ditemukan.</p>}
          {results.map((t, i) => {
            const c = categoryOf(t.category)
            return (
              <button
                key={t.id}
                onMouseEnter={() => setIdx(i)}
                onClick={() => go(t)}
                className={cx('flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left', i === idx && 'bg-stone-100 dark:bg-stone-800')}
              >
                <span className={cx('grid size-9 place-items-center rounded-lg', c.tile)}>
                  <t.icon className="size-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{t.name}</span>
                  <span className="block truncate text-xs text-stone-500 dark:text-stone-400">{t.desc}</span>
                </span>
                <ChevronRight className="size-4 text-stone-400" />
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function searchTools(q: string) {
  const s = q.trim().toLowerCase()
  if (!s) return TOOLS
  const words = s.split(/\s+/)
  return TOOLS.filter((t) => {
    const hay = `${t.name} ${t.desc} ${t.keywords} ${categoryOf(t.category).name}`.toLowerCase()
    return words.every((w) => hay.includes(w))
  })
}

function Home({ favs, recent, onFav }: { favs: string[]; recent: string[]; onFav: (id: string) => void }) {
  const [cat, setCat] = useState<CategoryId | 'semua'>('semua')
  const [q, setQ] = useState('')
  const list = useMemo(() => searchTools(q).filter((t) => cat === 'semua' || t.category === cat), [q, cat])
  const favTools = favs.map(findTool).filter(Boolean) as Tool[]
  const recentTools = recent.map(findTool).filter(Boolean) as Tool[]

  return (
    <>
      <section className="relative pt-10 pb-8 sm:pt-16 sm:pb-12">
        <div className="pointer-events-none absolute top-[-4rem] left-1/2 -z-10 h-[28rem] w-[100vw] -translate-x-1/2 bg-[radial-gradient(45%_55%_at_50%_0%,rgb(251_146_60/0.25),transparent_70%)] dark:bg-[radial-gradient(45%_55%_at_50%_0%,rgb(234_88_12/0.2),transparent_70%)]" />
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex animate-fade-up items-center gap-2 rounded-full border border-brand-200 bg-white/70 px-3 py-1 text-xs font-bold text-brand-700 shadow-soft dark:border-brand-500/30 dark:bg-stone-900/70 dark:text-brand-300">
            <Sparkles className="size-3.5" /> {TOOLS.length} alat · gratis · tanpa daftar
          </div>
          <h1 className="animate-fade-up text-4xl font-extrabold tracking-tight text-balance sm:text-6xl [animation-delay:60ms]">
            Semua alat kecil yang kamu butuhin, <span className="bg-gradient-to-r from-brand-500 to-rose-500 bg-clip-text text-transparent">di satu kotak.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl animate-fade-up text-base text-stone-600 text-pretty sm:text-lg dark:text-stone-400 [animation-delay:120ms]">
            Kompres foto, gabung PDF, bikin QR, hitung umur sampai weton. Semua diproses langsung di perangkatmu, jadi file tidak pernah di-upload.
          </p>
          <div className="mx-auto mt-8 flex max-w-xl animate-fade-up items-center gap-2 rounded-2xl border border-stone-200 bg-white p-2 shadow-lift dark:border-stone-800 dark:bg-stone-900 [animation-delay:180ms]">
            <Search className="ml-2 size-5 shrink-0 text-stone-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari alat… (mis. kompres, pdf, wifi)"
              className="h-11 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-stone-400"
            />
            {q && (
              <button onClick={() => setQ('')} className="rounded-lg p-2 text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800">
                <X className="size-4" />
              </button>
            )}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] font-semibold text-stone-500 dark:text-stone-400">
            <span className="flex items-center gap-1.5"><ShieldCheck className="size-4 text-emerald-600" /> File tetap di perangkatmu</span>
            <span className="flex items-center gap-1.5"><Zap className="size-4 text-amber-500" /> Cepat, tanpa antre</span>
            <span className="flex items-center gap-1.5"><WifiOff className="size-4 text-sky-600" /> Bisa offline</span>
          </div>
        </div>
      </section>

      {!q && (favTools.length > 0 || recentTools.length > 0) && (
        <section className="mb-10 grid gap-4 md:grid-cols-2">
          {favTools.length > 0 && <MiniList title="Favorit" icon={<Star className="size-4 fill-amber-400 text-amber-400" />} tools={favTools} />}
          {recentTools.length > 0 && <MiniList title="Terakhir dipakai" icon={<Clock3 className="size-4 text-stone-400" />} tools={recentTools} />}
        </section>
      )}

      <div className="sticky top-16 z-20 -mx-4 mb-6 flex gap-2 overflow-x-auto bg-paper/85 px-4 py-3 backdrop-blur-xl sm:mx-0 sm:px-0 dark:bg-[#0f0e0d]/85 [scrollbar-width:none]">
        <CatChip active={cat === 'semua'} onClick={() => setCat('semua')} label="Semua" count={TOOLS.length} />
        {CATEGORIES.map((c) => (
          <CatChip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)} label={c.name} count={TOOLS.filter((t) => t.category === c.id).length} />
        ))}
      </div>

      {list.length === 0 ? (
        <div className="card py-16 text-center text-stone-500">Belum ada alat yang cocok dengan "{q}".</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((t, i) => (
            <ToolCard key={t.id} tool={t} fav={favs.includes(t.id)} onFav={() => onFav(t.id)} delay={i * 25} />
          ))}
        </div>
      )}
    </>
  )
}

function CatChip({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count: number }) {
  return (
    <button
      onClick={onClick}
      className={cx(
        'chip shrink-0 border',
        active
          ? 'border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink'
          : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300',
      )}
    >
      {label}
      <span className={cx('rounded-full px-1.5 text-[11px]', active ? 'bg-white/20 dark:bg-ink/10' : 'bg-stone-100 dark:bg-stone-800')}>{count}</span>
    </button>
  )
}

function ToolCard({ tool, fav, onFav, delay }: { tool: Tool; fav: boolean; onFav: () => void; delay: number }) {
  const c = categoryOf(tool.category)
  return (
    <a
      href={`#/${tool.id}`}
      style={{ animationDelay: `${delay}ms` }}
      className="group card relative flex animate-fade-up flex-col gap-4 p-5 ring-4 ring-transparent transition duration-200 hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="flex items-start justify-between">
        <span className={cx('grid size-12 place-items-center rounded-2xl ring-4 ring-transparent transition', c.tile, c.ring)}>
          <tool.icon className="size-6" strokeWidth={1.9} />
        </span>
        <div className="flex items-center gap-1">
          {tool.badge && (
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">{tool.badge}</span>
          )}
          <button
            aria-label={fav ? 'Hapus dari favorit' : 'Tambah ke favorit'}
            onClick={(e) => {
              e.preventDefault()
              onFav()
            }}
            className="rounded-lg p-1.5 text-stone-300 transition hover:bg-stone-100 hover:text-amber-400 dark:text-stone-600 dark:hover:bg-stone-800"
          >
            <Star className={cx('size-[18px]', fav && 'fill-amber-400 text-amber-400')} />
          </button>
        </div>
      </div>
      <div>
        <h3 className="text-[17px] font-bold tracking-tight">{tool.name}</h3>
        <p className="mt-1 text-sm leading-relaxed text-stone-500 dark:text-stone-400">{tool.desc}</p>
      </div>
      <div className={cx('mt-auto flex items-center gap-1 text-[13px] font-bold', c.color)}>
        {c.name}
        <ChevronRight className="size-4 transition group-hover:translate-x-1" />
      </div>
    </a>
  )
}

function MiniList({ title, icon, tools }: { title: string; icon: React.ReactNode; tools: Tool[] }) {
  return (
    <div className="card p-4">
      <div className="mb-3 flex items-center gap-2 px-1 text-sm font-bold">
        {icon} {title}
      </div>
      <div className="flex flex-wrap gap-2">
        {tools.map((t) => {
          const c = categoryOf(t.category)
          return (
            <a
              key={t.id}
              href={`#/${t.id}`}
              className="flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-[13px] font-semibold transition hover:border-stone-300 hover:bg-white dark:border-stone-800 dark:bg-stone-900 dark:hover:bg-stone-800"
            >
              <span className={cx('grid size-6 place-items-center rounded-md', c.tile)}>
                <t.icon className="size-3.5" />
              </span>
              {t.name}
            </a>
          )
        })}
      </div>
    </div>
  )
}

function ToolPage({ tool, fav, onFav }: { tool: Tool; fav: boolean; onFav: () => void }) {
  const c = categoryOf(tool.category)
  const Comp = tool.component
  const others = TOOLS.filter((t) => t.category === tool.category && t.id !== tool.id).slice(0, 3)
  return (
    <div className="pt-6 sm:pt-10">
      <a href="#/" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-stone-500 transition hover:text-brand-600 dark:text-stone-400">
        <ArrowLeft className="size-4" /> Semua alat
      </a>
      <div className="mb-8 flex flex-wrap items-start gap-4">
        <span className={cx('grid size-14 shrink-0 place-items-center rounded-2xl', c.tile)}>
          <tool.icon className="size-7" strokeWidth={1.9} />
        </span>
        <div className="min-w-0 flex-1">
          <div className={cx('text-xs font-bold tracking-wide uppercase', c.color)}>{c.name}</div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{tool.name}</h1>
          <p className="mt-1 text-stone-500 dark:text-stone-400">{tool.desc}</p>
        </div>
        <button onClick={onFav} className="btn-ghost">
          <Star className={cx('size-4', fav && 'fill-amber-400 text-amber-400')} />
          {fav ? 'Favorit' : 'Simpan'}
        </button>
      </div>
      <Suspense
        fallback={
          <div className="card flex items-center justify-center gap-2 py-24 text-stone-500">
            <Spinner /> Menyiapkan alat…
          </div>
        }
      >
        <div className="animate-fade-up">
          <Comp />
        </div>
      </Suspense>
      {others.length > 0 && (
        <div className="mt-14">
          <h2 className="mb-4 text-lg font-bold">Alat {c.name.toLowerCase()} lainnya</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {others.map((t) => (
              <a key={t.id} href={`#/${t.id}`} className="group card flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:shadow-lift">
                <span className={cx('grid size-10 place-items-center rounded-xl', c.tile)}>
                  <t.icon className="size-5" />
                </span>
                <span className="text-sm font-bold">{t.name}</span>
                <ChevronRight className="ml-auto size-4 text-stone-400 transition group-hover:translate-x-1" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Footer() {
  return (
    <footer className="border-t border-stone-200 py-10 dark:border-stone-800">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-center text-sm text-stone-500 sm:flex-row sm:px-6 sm:text-left dark:text-stone-400">
        <p>
          <span className="font-bold text-stone-700 dark:text-stone-200">Kotak Serbaguna</span> · Semua proses terjadi di browser kamu. Tidak ada file yang dikirim ke server. Dibuat oleh{' '}
          <a href="https://audhyno.vercel.app" className="underline underline-offset-2 hover:text-stone-700 dark:hover:text-stone-200" target="_blank" rel="noopener">
            Dude Audhyno Danarto
          </a>
          .
        </p>
        <p>Tip: tekan <kbd className="rounded border border-stone-300 px-1 text-xs dark:border-stone-700">/</kbd> untuk cari alat</p>
      </div>
    </footer>
  )
}
