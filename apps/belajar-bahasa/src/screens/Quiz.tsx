import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, CornerDownLeft, Ear, Flame, RotateCcw, Volume2, X as XIcon } from 'lucide-react'
import type { Card, LangId } from '../data/types'
import { ACCENT, Confetti, cx, Ring } from '../components/ui'
import { Word } from '../components/Word'
import { addXp, decksOf, getState, LANGS, setState, shuffle, today, useStore } from '../lib/store'
import { canSpeak, sfx, speak } from '../lib/speech'
import { Shell } from './Study'

type Kind = 'to-id' | 'from-id' | 'listen' | 'type'
interface Q {
  kind: Kind
  card: Card
  options: Card[]
}

const label = (c: Card) => (c.script ? c.roman! : c.meaning)

function norm(s: string) {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[?.!,'’…~\-()\s]/g, '')
}
function lev(a: string, b: string) {
  const m = a.length
  const n = b.length
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)])
  for (let j = 1; j <= n; j++) d[0][j] = j
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[m][n]
}
function accepted(c: Card, lang: LangId): string[] {
  const list: string[] = []
  if (c.script) list.push(c.roman!)
  else if (lang === 'en') list.push(...c.front.split('/'), c.front)
  else {
    list.push(c.front)
    if (c.reading) list.push(c.reading)
    if (c.roman) {
      list.push(c.roman, c.roman.replace(/ou/g, 'o').replace(/uu/g, 'u'), c.roman.replace(/ou/g, 'oo'))
    }
  }
  return [...new Set(list.map(norm).filter(Boolean))]
}
export function check(input: string, c: Card, lang: LangId): 'benar' | 'hampir' | 'salah' {
  const v = norm(input)
  if (!v) return 'salah'
  const acc = accepted(c, lang)
  if (acc.includes(v)) return 'benar'
  if (acc.some((a) => a.length >= 5 && lev(a, v) <= 1)) return 'hampir'
  return 'salah'
}

function buildQuiz(lang: LangId, mode: 'pilih' | 'ketik' | 'dengar'): Q[] {
  const s = getState()
  const decks = decksOf(lang, s.custom[lang])
  const all = decks.flatMap((d) => d.cards)
  const seen = shuffle(all.filter((c) => s.srs[c.id]))
  const rest = shuffle(all.filter((c) => !s.srs[c.id]))
  // favour words the learner has met, top up with the rest
  const picked = [...seen.slice(0, 7), ...rest].slice(0, 10)
  if (picked.length < 10) picked.push(...seen.slice(7, 7 + (10 - picked.length)))
  const tts = canSpeak(LANGS[lang].tts)
  return shuffle(picked).map((card, i) => {
    let kind: Kind
    if (mode === 'ketik') kind = 'type'
    else if (mode === 'dengar') kind = tts ? 'listen' : 'to-id'
    else kind = (['to-id', 'from-id', tts ? 'listen' : 'to-id', i % 4 === 3 ? 'type' : 'to-id'] as Kind[])[i % 4]
    const deckCards = decks.find((d) => d.id === card.deck)?.cards ?? all
    const source = deckCards.length >= 4 ? deckCards : all
    const used = new Set([label(card), card.front])
    const distract: Card[] = []
    for (const c of shuffle(source)) {
      if (distract.length >= 3) break
      if (c.id === card.id || used.has(label(c)) || used.has(c.front)) continue
      used.add(label(c))
      used.add(c.front)
      distract.push(c)
    }
    return { kind, card, options: shuffle([card, ...distract]) }
  })
}

export default function Quiz({ mode, onExit }: { mode: 'pilih' | 'ketik' | 'dengar'; onExit: () => void }) {
  const lang = useStore((s) => s.lang)
  const acc = ACCENT[lang]
  const [seed, setSeed] = useState(0)
  const qs = useMemo(() => buildQuiz(lang, mode), [lang, mode, seed])
  const [i, setI] = useState(0)
  const [answer, setAnswer] = useState<{ ok: boolean; near?: boolean; picked?: string } | null>(null)
  const [typed, setTyped] = useState('')
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [mistakes, setMistakes] = useState<Card[]>([])
  const [xp, setXp] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const q = qs[i]
  const finished = i >= qs.length

  useEffect(() => {
    if (!q) return
    setTyped('')
    if (q.kind === 'listen') setTimeout(() => speak(q.card.front, LANGS[lang].tts), 250)
    if (q.kind === 'type') setTimeout(() => inputRef.current?.focus(), 50)
  }, [q, lang])

  const submit = (ok: boolean, picked?: string, near?: boolean) => {
    if (answer || !q) return
    setAnswer({ ok, picked, near })
    if (ok) {
      const gain = 10 + (combo >= 2 ? 2 : 0)
      setScore((s) => s + 1)
      setCombo((c) => c + 1)
      setXp((x) => x + gain)
      addXp(gain)
      sfx('ok')
    } else {
      setCombo(0)
      setMistakes((m) => [...m, q.card])
      sfx('bad')
    }
    if (q.kind !== 'listen' && !ok) speak(q.card.front, LANGS[lang].tts)
  }
  const next = () => {
    setAnswer(null)
    setI((x) => x + 1)
  }

  useEffect(() => {
    if (finished) {
      setState((s) => ({ ...s, quizzes: s.quizzes + 1 }))
      if (score === qs.length) addXp(20)
      sfx('done')
    }
  }, [finished]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (finished || !q) return
      if (answer && e.key === 'Enter') {
        e.preventDefault()
        next()
        return
      }
      if (!answer && q.kind !== 'type' && ['1', '2', '3', '4'].includes(e.key)) {
        const o = q.options[Number(e.key) - 1]
        if (o) submit(o.id === q.card.id, o.id)
      }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  if (finished) {
    const perfect = score === qs.length
    return (
      <Shell onExit={onExit} progress={qs.length} total={qs.length}>
        {score >= 7 && <Confetti />}
        <div className="mx-auto mt-8 max-w-md animate-pop px-4">
          <div className="card p-8 text-center">
            <Ring value={score} max={qs.length} size={130} stroke={12} className="mx-auto">
              <div>
                <div className="text-4xl font-extrabold">{score}</div>
                <div className="text-xs font-bold text-stone-400">dari {qs.length}</div>
              </div>
            </Ring>
            <h2 className="mt-5 text-2xl font-extrabold">{perfect ? 'Sempurna! 🏆' : score >= 7 ? 'Keren banget! 🎉' : score >= 4 ? 'Lumayan, terus latihan! 💪' : 'Jangan menyerah! 🌱'}</h2>
            <p className="mt-1 font-bold text-amber-500">+{xp + (perfect ? 20 : 0)} XP</p>
            {mistakes.length > 0 && (
              <div className="mt-6 text-left">
                <div className="mb-2 text-sm font-extrabold">Yang perlu diulang</div>
                <div className="divide-y divide-teal-900/5 rounded-2xl bg-teal-900/[0.03] px-4 dark:divide-white/5 dark:bg-white/5">
                  {mistakes.map((c) => (
                    <div key={c.id} className="flex items-center justify-between gap-3 py-2.5">
                      <span className={cx('font-bold', lang !== 'en' && 'font-cjk')}>
                        {c.front} {c.roman && !c.script && <span className="text-xs font-semibold text-stone-400 italic">{c.roman}</span>}
                      </span>
                      <span className="text-right text-sm text-stone-500">{label(c)}</span>
                    </div>
                  ))}
                </div>
                <button
                  className="btn-soft mt-3 w-full"
                  onClick={() => {
                    const t = today()
                    setState((s) => {
                      const srs = { ...s.srs }
                      for (const c of mistakes) srs[c.id] = { ...(srs[c.id] ?? { ease: 2.5, interval: 0, reps: 0, lapses: 0, seen: 0 }), due: t, interval: 0, reps: 0 }
                      return { ...s, srs }
                    })
                    setMistakes([])
                  }}
                >
                  Masukkan ke kartu hafalan hari ini
                </button>
              </div>
            )}
            <div className="mt-6 flex justify-center gap-2">
              <button className="btn-ghost" onClick={onExit}>
                Beranda
              </button>
              <button
                className="btn-primary"
                onClick={() => {
                  setSeed((x) => x + 1)
                  setI(0)
                  setScore(0)
                  setCombo(0)
                  setMistakes([])
                  setXp(0)
                }}
              >
                <RotateCcw className="size-4" /> Kuis baru
              </button>
            </div>
          </div>
        </div>
      </Shell>
    )
  }

  const prompt =
    q.kind === 'to-id'
      ? q.card.script
        ? 'Bagaimana cara membaca huruf ini?'
        : 'Apa arti kata ini?'
      : q.kind === 'from-id'
        ? `Pilih bahasa ${LANGS[lang].name}-nya`
        : q.kind === 'listen'
          ? 'Dengarkan, lalu pilih artinya'
          : q.card.script
            ? 'Ketik cara bacanya (huruf latin)'
            : `Ketik dalam bahasa ${LANGS[lang].name}`

  return (
    <Shell onExit={onExit} progress={i} total={qs.length}>
      <div className="mx-auto max-w-xl px-4 pt-6 pb-36">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold">{prompt}</h2>
          {combo >= 2 && (
            <span className="flex animate-pop items-center gap-1 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-extrabold text-orange-600 dark:bg-orange-500/20 dark:text-orange-300">
              <Flame className="size-3.5 fill-orange-400" /> {combo}x combo
            </span>
          )}
        </div>
        <div className={cx('card relative mb-5 grid min-h-[200px] place-items-center overflow-hidden p-6', answer && !answer.ok && 'animate-shake')}>
          <div className={cx('pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r', acc.grad)} />
          {q.kind === 'to-id' && <Word card={q.card} lang={lang} size="lg" hideRoman={!answer} />}
          {(q.kind === 'from-id' || q.kind === 'type') && (q.card.script && q.kind === 'type' ? <Word card={q.card} lang={lang} size="lg" /> : <div className="text-center text-3xl font-extrabold text-balance">{q.kind === 'from-id' ? label(q.card) : q.card.meaning}</div>)}
          {q.kind === 'listen' && (
            <div className="flex flex-col items-center gap-3">
              <button onClick={() => speak(q.card.front, LANGS[lang].tts)} className={cx('grid size-24 animate-float place-items-center rounded-full bg-gradient-to-br text-white shadow-lift transition active:scale-95', acc.grad)}>
                <Volume2 className="size-10" />
              </button>
              <button onClick={() => speak(q.card.front, LANGS[lang].tts)} className="flex items-center gap-1.5 text-xs font-bold text-stone-400">
                <Ear className="size-3.5" /> Putar lagi
              </button>
              {answer && <Word card={q.card} lang={lang} size="md" />}
            </div>
          )}
        </div>

        {q.kind === 'type' ? (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (answer) return next()
              const r = check(typed, q.card, lang)
              submit(r !== 'salah', typed, r === 'hampir')
            }}
          >
            <input
              ref={inputRef}
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              disabled={!!answer}
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder={lang === 'en' ? 'Ketik kata bahasa Inggris…' : 'Ketik huruf latin (romaji) atau aslinya…'}
              className={cx('input h-14 text-center text-lg font-bold', answer && (answer.ok ? 'border-teal-500 bg-teal-50 dark:bg-teal-500/10' : 'border-red-400 bg-red-50 dark:bg-red-500/10'))}
            />
            {!answer && (
              <button className="btn-primary mt-4 w-full py-4 text-base" disabled={!typed.trim()}>
                Periksa
              </button>
            )}
          </form>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {q.options.map((o, idx) => {
              const isAns = o.id === q.card.id
              const picked = answer?.picked === o.id
              const showTarget = q.kind === 'from-id'
              return (
                <button
                  key={o.id}
                  disabled={!!answer}
                  onClick={() => submit(isAns, o.id)}
                  className={cx(
                    'flex min-h-16 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-bold transition',
                    !answer && 'border-teal-900/10 bg-white hover:-translate-y-0.5 hover:border-teal-400 dark:border-white/10 dark:bg-[#12201d]',
                    answer && isAns && 'border-teal-500 bg-teal-50 text-teal-800 dark:bg-teal-500/15 dark:text-teal-200',
                    answer && picked && !isAns && 'border-red-400 bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300',
                    answer && !isAns && !picked && 'border-transparent bg-white opacity-50 dark:bg-[#12201d]',
                  )}
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-teal-900/[0.06] text-xs text-stone-500 dark:bg-white/10">{idx + 1}</span>
                  <span className={cx('flex-1', showTarget && lang !== 'en' && 'font-cjk text-xl')}>
                    {showTarget ? o.front : label(o)}
                    {showTarget && o.roman && !o.script && answer && <span className="block text-xs font-semibold text-stone-400 italic">{o.roman}</span>}
                  </span>
                  {answer && isAns && <Check className="size-5 text-teal-600" />}
                  {answer && picked && !isAns && <XIcon className="size-5 text-red-500" />}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {answer && (
        <div className={cx('fixed inset-x-0 bottom-0 z-20 animate-fade-up border-t-2 pb-[env(safe-area-inset-bottom)]', answer.ok ? 'border-teal-400 bg-teal-50 dark:bg-[#0f2a25]' : 'border-red-300 bg-red-50 dark:bg-[#2a1414]')}>
          <div className="mx-auto flex max-w-xl flex-wrap items-center gap-4 px-4 py-4">
            <div className={cx('grid size-12 place-items-center rounded-full text-white', answer.ok ? 'bg-teal-500' : 'bg-red-500')}>{answer.ok ? <Check className="size-7" /> : <XIcon className="size-7" />}</div>
            <div className="min-w-0 flex-1">
              <div className={cx('text-lg font-extrabold', answer.ok ? 'text-teal-700 dark:text-teal-300' : 'text-red-600 dark:text-red-300')}>
                {answer.ok ? (answer.near ? 'Hampir sempurna!' : ['Mantap!', 'Benar!', 'Keren!', 'Tepat sekali!'][i % 4]) : 'Belum tepat'}
              </div>
              <div className="text-sm text-stone-600 dark:text-teal-50/80">
                {(!answer.ok || answer.near || q.kind === 'type') && (
                  <>
                    Jawaban: <b className={cx(lang !== 'en' && 'font-cjk')}>{q.card.front}</b>
                    {q.card.roman && !q.card.script ? ` (${q.card.roman})` : ''} = {label(q.card)}
                  </>
                )}
              </div>
            </div>
            <button autoFocus onClick={next} className={cx('btn px-6 py-3 text-white', answer.ok ? 'bg-teal-600 shadow-[0_4px_0_0_#0f766e]' : 'bg-red-500 shadow-[0_4px_0_0_#b91c1c]')}>
              Lanjut <CornerDownLeft className="size-4" />
            </button>
          </div>
        </div>
      )}
    </Shell>
  )
}
