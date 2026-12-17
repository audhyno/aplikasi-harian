import { useEffect, useMemo, useState } from 'react'
import { RotateCcw, Timer, Trophy, Zap } from 'lucide-react'
import type { Card } from '../data/types'
import { Confetti, cx } from '../components/ui'
import { addXp, decksOf, getState, LANGS, setState, shuffle, useStore } from '../lib/store'
import { sfx, speak } from '../lib/speech'
import { Shell } from './Study'

const PAIRS = 6
const label = (c: Card) => (c.script ? c.roman! : c.meaning)

function pick(lang: 'en' | 'ja' | 'ko'): Card[] {
  const s = getState()
  const all = decksOf(lang, s.custom[lang]).flatMap((d) => d.cards)
  const seen = all.filter((c) => s.srs[c.id])
  const pool = shuffle(seen.length >= PAIRS * 2 ? seen : all)
  const out: Card[] = []
  const used = new Set<string>()
  for (const c of pool) {
    if (out.length >= PAIRS) break
    if (used.has(label(c)) || used.has(c.front)) continue
    used.add(label(c))
    used.add(c.front)
    out.push(c)
  }
  return out
}

const fmt = (ms: number) => `${(ms / 1000).toFixed(1)} dtk`

export default function Match({ onExit }: { onExit: () => void }) {
  const lang = useStore((s) => s.lang)
  const best = useStore((s) => s.bestMatch[lang])
  const [round, setRound] = useState(0)
  const cards = useMemo(() => pick(lang), [lang, round])
  const left = useMemo(() => shuffle(cards), [cards])
  const right = useMemo(() => shuffle(cards), [cards])
  const [sel, setSel] = useState<{ side: 'l' | 'r'; id: string } | null>(null)
  const [done, setDone] = useState<Set<string>>(new Set())
  const [wrong, setWrong] = useState<string[]>([])
  const [misses, setMisses] = useState(0)
  const [start, setStart] = useState(() => Date.now())
  const [now, setNow] = useState(() => Date.now())
  const [result, setResult] = useState<{ ms: number; record: boolean } | null>(null)

  useEffect(() => {
    if (result) return
    const t = setInterval(() => setNow(Date.now()), 100)
    return () => clearInterval(t)
  }, [result])

  useEffect(() => {
    if (cards.length && done.size === cards.length && !result) {
      const ms = Date.now() - start
      const record = !best || ms < best
      if (record) setState((s) => ({ ...s, bestMatch: { ...s.bestMatch, [lang]: ms } }))
      addXp(20 + (misses === 0 ? 5 : 0))
      setResult({ ms, record })
      sfx('done')
    }
  }, [done, cards.length, result, start, best, lang, misses])

  const tap = (side: 'l' | 'r', c: Card) => {
    if (done.has(c.id)) return
    if (side === 'l') speak(c.front, LANGS[lang].tts)
    if (!sel || sel.side === side) {
      setSel({ side, id: c.id })
      return
    }
    if (sel.id === c.id) {
      setDone((d) => new Set(d).add(c.id))
      setSel(null)
      sfx('ok')
    } else {
      const pair = [sel.side === 'l' ? `l:${sel.id}` : `r:${sel.id}`, `${side}:${c.id}`]
      setWrong(pair)
      setMisses((m) => m + 1)
      setSel(null)
      sfx('bad')
      setTimeout(() => setWrong([]), 450)
    }
  }

  const restart = () => {
    setRound((r) => r + 1)
    setSel(null)
    setDone(new Set())
    setMisses(0)
    setResult(null)
    setStart(Date.now())
    setNow(Date.now())
  }

  const tile = (side: 'l' | 'r', c: Card) => {
    const key = `${side}:${c.id}`
    const isDone = done.has(c.id)
    const isSel = sel?.side === side && sel.id === c.id
    const isWrong = wrong.includes(key)
    return (
      <button
        key={key}
        disabled={isDone}
        onClick={() => tap(side, c)}
        className={cx(
          'flex min-h-[68px] items-center justify-center rounded-2xl border-2 px-3 py-2 text-center font-bold transition-all duration-200',
          side === 'l' && lang !== 'en' && 'font-cjk text-xl',
          isDone && 'scale-95 border-transparent bg-teal-500/10 text-teal-600/50 dark:text-teal-300/40',
          !isDone && !isSel && !isWrong && 'border-teal-900/10 bg-white shadow-[0_3px_0_0_rgb(16_32_29/0.08)] hover:-translate-y-0.5 hover:border-teal-300 dark:border-white/10 dark:bg-[#12201d]',
          isSel && 'border-teal-500 bg-teal-50 text-teal-800 shadow-[0_3px_0_0_#14b8a6] dark:bg-teal-500/15 dark:text-teal-200',
          isWrong && 'animate-shake border-red-400 bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300',
        )}
      >
        <span className="text-balance">
          {side === 'l' ? c.front : label(c)}
          {side === 'l' && c.roman && !c.script && !isDone && <span className="mt-0.5 block font-sans text-[11px] font-semibold text-stone-400 italic">{c.roman}</span>}
        </span>
      </button>
    )
  }

  const elapsed = (result?.ms ?? now - start) || 0

  return (
    <Shell onExit={onExit} progress={done.size} total={cards.length}>
      {result && <Confetti />}
      <div className="mx-auto max-w-xl px-4 pt-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold">Cocokkan pasangannya</h2>
            <p className="text-xs text-stone-500 dark:text-teal-100/60">Ketuk kata, lalu ketuk artinya.</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-sm font-extrabold tabular-nums shadow-soft dark:bg-[#12201d]">
              <Timer className="size-4 text-teal-500" /> {fmt(elapsed)}
            </span>
          </div>
        </div>

        {result ? (
          <div className="card animate-pop p-8 text-center">
            <div className="mx-auto grid size-20 place-items-center rounded-3xl bg-gradient-to-br from-amber-300 to-orange-500 text-white shadow-lift">
              <Trophy className="size-10" />
            </div>
            <h2 className="mt-4 text-2xl font-extrabold">{result.record ? 'Rekor baru! 🔥' : 'Selesai! 🎉'}</h2>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-teal-900/[0.04] p-3 dark:bg-white/5">
                <div className="text-xl font-extrabold text-teal-600 dark:text-teal-300">{fmt(result.ms)}</div>
                <div className="text-xs font-semibold text-stone-400">Waktu</div>
              </div>
              <div className="rounded-2xl bg-teal-900/[0.04] p-3 dark:bg-white/5">
                <div className="text-xl font-extrabold text-amber-500">{fmt(Math.min(result.ms, best ?? result.ms))}</div>
                <div className="text-xs font-semibold text-stone-400">Terbaik</div>
              </div>
              <div className="rounded-2xl bg-teal-900/[0.04] p-3 dark:bg-white/5">
                <div className={cx('text-xl font-extrabold', misses ? 'text-red-500' : 'text-emerald-500')}>{misses}</div>
                <div className="text-xs font-semibold text-stone-400">Salah</div>
              </div>
            </div>
            <p className="mt-4 flex items-center justify-center gap-1 font-bold text-amber-500">
              <Zap className="size-4 fill-amber-400" /> +{20 + (misses === 0 ? 5 : 0)} XP
            </p>
            <div className="mt-6 flex justify-center gap-2">
              <button className="btn-ghost" onClick={onExit}>
                Beranda
              </button>
              <button className="btn-primary" onClick={restart}>
                <RotateCcw className="size-4" /> Main lagi
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-3">{left.map((c) => tile('l', c))}</div>
            <div className="grid gap-3">{right.map((c) => tile('r', c))}</div>
          </div>
        )}
        {!result && best && <p className="mt-5 text-center text-xs font-bold text-stone-400">Rekor kamu: {fmt(best)}</p>}
      </div>
    </Shell>
  )
}
