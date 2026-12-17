import { useCallback, useEffect, useState } from 'react'
import { PartyPopper, RotateCcw, X } from 'lucide-react'
import type { Card } from '../data/types'
import { ACCENT, Confetti, cx, ProgressBar } from '../components/ui'
import { SpeakButton, Word } from '../components/Word'
import { addXp, decksOf, dueCards, getState, intervalLabel, isoOf, LANGS, newCards, review, setState, shuffle, today, useStore, type Grade } from '../lib/store'
import { sfx, speak } from '../lib/speech'

const GRADES: { g: Grade; label: string; cls: string; key: string }[] = [
  { g: 0, label: 'Lupa', cls: 'bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-500/15 dark:text-red-300', key: '1' },
  { g: 1, label: 'Sulit', cls: 'bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300', key: '2' },
  { g: 2, label: 'Bisa', cls: 'bg-teal-50 text-teal-700 hover:bg-teal-100 dark:bg-teal-500/15 dark:text-teal-300', key: '3' },
  { g: 3, label: 'Mudah', cls: 'bg-sky-50 text-sky-700 hover:bg-sky-100 dark:bg-sky-500/15 dark:text-sky-300', key: '4' },
]

export default function Study({ deck, practice, onExit }: { deck?: string; practice?: boolean; onExit: () => void }) {
  const lang = useStore((s) => s.lang)
  const srs = useStore((s) => s.srs)
  const settings = useStore((s) => s.settings)
  const acc = ACCENT[lang]

  // build the queue once
  const [queue, setQueue] = useState<Card[]>(() => {
    const s = getState()
    const decks = decksOf(lang, s.custom[lang])
    const pool = deck ? (decks.find((d) => d.id === deck)?.cards ?? []) : decks.flatMap((d) => d.cards)
    if (practice) return shuffle(pool).slice(0, 20)
    const due = shuffle(dueCards(pool, s.srs))
    const seenToday = s.newSeen[`${isoOf(today())}:${lang}`] ?? 0
    const limit = deck ? Math.max(s.settings.newPerDay - seenToday, 0) || 5 : Math.max(0, s.settings.newPerDay - seenToday)
    const fresh = newCards(pool, s.srs).slice(0, limit)
    // interleave new cards among reviews
    const out: Card[] = []
    const n = due.slice()
    const f = fresh.slice()
    while (n.length || f.length) {
      if (n.length) out.push(n.shift()!)
      if (n.length) out.push(n.shift()!)
      if (f.length) out.push(f.shift()!)
    }
    return out
  })
  const total = new Set(queue.map((c) => c.id)).size
  const [pos, setPos] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [done, setDone] = useState<Set<string>>(new Set())
  const [xpGained, setXpGained] = useState(0)
  const [stats, setStats] = useState({ lupa: 0, benar: 0 })
  const card = queue[pos]
  const finished = !card

  useEffect(() => {
    if (card && settings.autoSpeak && !flipped) speak(card.front, LANGS[lang].tts)
  }, [card, lang, settings.autoSpeak, flipped])

  useEffect(() => {
    if (finished && xpGained > 0) sfx('done')
  }, [finished, xpGained])

  const rate = useCallback(
    (g: Grade) => {
      if (!card) return
      const isNew = !getState().srs[card.id]
      setState((s) => {
        const k = `${isoOf(today())}:${lang}`
        return {
          ...s,
          srs: { ...s.srs, [card.id]: review(s.srs[card.id], g) },
          newSeen: isNew ? { ...s.newSeen, [k]: (s.newSeen[k] ?? 0) + 1 } : s.newSeen,
        }
      })
      const gain = g === 0 ? 1 : 3
      addXp(gain)
      setXpGained((x) => x + gain)
      setStats((s) => (g === 0 ? { ...s, lupa: s.lupa + 1 } : { ...s, benar: s.benar + 1 }))
      if (g === 0) {
        // see it again a little later in this session
        setQueue((q) => {
          const next = q.slice()
          next.splice(Math.min(q.length, pos + 4), 0, card)
          return next
        })
        sfx('bad')
      } else {
        setDone((d) => new Set(d).add(card.id))
        sfx('ok')
      }
      setFlipped(false)
      setPos((p) => p + 1)
    },
    [card, lang, pos],
  )

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (finished) return
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        if (!flipped) {
          setFlipped(true)
          sfx('flip')
        }
      }
      if (flipped && ['1', '2', '3', '4'].includes(e.key)) rate(Number(e.key) - 1 as Grade)
      if (e.key === 'Escape') onExit()
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [flipped, rate, finished, onExit])

  if (queue.length === 0)
    return (
      <Shell onExit={onExit} progress={0} total={1}>
        <div className="card mx-auto mt-10 max-w-md p-8 text-center">
          <div className="text-5xl">🌿</div>
          <h2 className="mt-4 text-xl font-extrabold">Tidak ada kartu untuk sekarang</h2>
          <p className="mt-2 text-sm text-stone-500">Semua kartu sudah diulang dan jatah kartu baru hari ini habis. Mau latihan bebas?</p>
          <div className="mt-6 flex justify-center gap-2">
            <button className="btn-ghost" onClick={onExit}>
              Kembali
            </button>
            <button
              className="btn-primary"
              onClick={() => {
                const s = getState()
                const decks = decksOf(lang, s.custom[lang])
                const pool = deck ? (decks.find((d) => d.id === deck)?.cards ?? []) : decks.flatMap((d) => d.cards)
                setQueue(shuffle(pool).slice(0, 20))
              }}
            >
              Latihan bebas
            </button>
          </div>
        </div>
      </Shell>
    )

  if (finished)
    return (
      <Shell onExit={onExit} progress={1} total={1}>
        <Confetti />
        <div className="card mx-auto mt-10 max-w-md animate-pop p-8 text-center">
          <div className="mx-auto grid size-20 place-items-center rounded-full bg-gradient-to-br from-amber-300 to-orange-500 text-white shadow-lg">
            <PartyPopper className="size-10" />
          </div>
          <h2 className="mt-5 text-2xl font-extrabold">Sesi selesai!</h2>
          <p className="mt-1 text-stone-500">{done.size} kartu diulang</p>
          <div className="mt-6 grid grid-cols-3 gap-2">
            <Box label="XP" value={`+${xpGained}`} tone="text-amber-500" />
            <Box label="Benar" value={stats.benar} tone="text-teal-600" />
            <Box label="Lupa" value={stats.lupa} tone="text-red-500" />
          </div>
          <div className="mt-6 flex justify-center gap-2">
            <button className="btn-ghost" onClick={onExit}>
              Beranda
            </button>
            <button
              className="btn-primary"
              onClick={() => {
                const s = getState()
                const decks = decksOf(lang, s.custom[lang])
                const pool = deck ? (decks.find((d) => d.id === deck)?.cards ?? []) : decks.flatMap((d) => d.cards)
                setQueue(shuffle(pool).slice(0, 15))
                setPos(0)
                setDone(new Set())
                setXpGained(0)
                setStats({ lupa: 0, benar: 0 })
              }}
            >
              <RotateCcw className="size-4" /> Latihan lagi
            </button>
          </div>
        </div>
      </Shell>
    )

  const isNew = !srs[card.id]
  return (
    <Shell onExit={onExit} progress={done.size} total={total}>
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 pt-6">
        <div className="mb-4 flex items-center gap-2 text-xs font-bold">
          {isNew ? (
            <span className="rounded-full bg-sky-100 px-2.5 py-1 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">KATA BARU</span>
          ) : (
            <span className="rounded-full bg-orange-100 px-2.5 py-1 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300">PENGULANGAN</span>
          )}
          <span className="text-stone-400">
            {decksOf(lang, getState().custom[lang]).find((d) => d.id === card.deck)?.name}
          </span>
        </div>

        <div
          className="relative h-[380px] w-full cursor-pointer [perspective:1400px] sm:h-[420px]"
          onClick={() => {
            if (!flipped) sfx('flip')
            setFlipped(true)
          }}
        >
          <div className={cx('relative size-full transition-transform duration-500 [transform-style:preserve-3d]', flipped && '[transform:rotateY(180deg)]')}>
            {/* front */}
            <div className="card absolute inset-0 flex flex-col items-center justify-center overflow-hidden p-8 backface-hidden">
              <div className={cx('pointer-events-none absolute inset-x-0 top-0 h-2 bg-gradient-to-r', acc.grad)} />
              <Word card={card} lang={lang} hideRoman />
              <SpeakButton card={card} lang={lang} className="mt-8" big />
              <p className="absolute bottom-6 text-xs font-semibold text-stone-400">Ketuk kartu atau tekan Spasi untuk lihat arti</p>
            </div>
            {/* back */}
            <div className="card absolute inset-0 flex flex-col items-center justify-center overflow-hidden p-8 backface-hidden [transform:rotateY(180deg)]">
              <div className={cx('pointer-events-none absolute inset-x-0 top-0 h-2 bg-gradient-to-r', acc.grad)} />
              <Word card={card} lang={lang} size="lg" />
              <div className="my-6 h-px w-24 bg-teal-900/10 dark:bg-white/10" />
              {card.script ? (
                <div className="text-center">
                  <div className={cx('text-5xl font-extrabold', acc.text)}>{card.roman}</div>
                  <div className="mt-2 text-stone-500">{card.meaning}</div>
                </div>
              ) : (
                <div className="text-center text-2xl font-bold text-balance sm:text-3xl">{card.meaning}</div>
              )}
              <SpeakButton card={card} lang={lang} className="mt-6" />
            </div>
          </div>
        </div>

        <div className="mt-6 h-[76px] w-full">
          {flipped ? (
            <div className="grid animate-fade-up grid-cols-4 gap-2">
              {GRADES.map((x) => (
                <button key={x.g} onClick={() => rate(x.g)} className={cx('btn flex-col gap-0.5 rounded-2xl py-3', x.cls)}>
                  <span className="text-[15px]">{x.label}</span>
                  <span className="text-[11px] font-semibold opacity-70">{intervalLabel(srs[card.id], x.g)}</span>
                </button>
              ))}
            </div>
          ) : (
            <button
              className="btn-primary w-full py-4 text-base"
              onClick={() => {
                setFlipped(true)
                sfx('flip')
              }}
            >
              Lihat jawaban
            </button>
          )}
        </div>
        <p className="mt-3 hidden text-xs text-stone-400 sm:block">Pintasan: Spasi = balik · 1 Lupa · 2 Sulit · 3 Bisa · 4 Mudah</p>
      </div>
    </Shell>
  )
}

export function Shell({ children, onExit, progress, total }: { children: React.ReactNode; onExit: () => void; progress: number; total: number }) {
  return (
    <div className="min-h-dvh pb-10">
      <div className="mx-auto flex max-w-xl items-center gap-4 px-4 pt-5">
        <button onClick={onExit} className="grid size-10 shrink-0 place-items-center rounded-xl text-stone-400 hover:bg-teal-900/5 dark:hover:bg-white/5" aria-label="Keluar">
          <X className="size-6" />
        </button>
        <ProgressBar value={progress} max={total} className="flex-1" />
        <span className="w-12 text-right text-xs font-bold text-stone-400 tabular-nums">
          {Math.min(progress, total)}/{total}
        </span>
      </div>
      {children}
    </div>
  )
}

function Box({ label, value, tone }: { label: string; value: React.ReactNode; tone: string }) {
  return (
    <div className="rounded-2xl bg-teal-900/[0.04] p-3 dark:bg-white/5">
      <div className={cx('text-2xl font-extrabold', tone)}>{value}</div>
      <div className="text-xs font-semibold text-stone-400">{label}</div>
    </div>
  )
}
