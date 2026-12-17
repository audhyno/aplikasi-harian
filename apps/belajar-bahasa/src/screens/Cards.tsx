import { useMemo, useRef, useState } from 'react'
import { Download, FileUp, Plus, RotateCcw, Search, Trash2, Upload } from 'lucide-react'
import type { Card, LangId } from '../data/types'
import { ACCENT, cx, Modal, Segmented } from '../components/ui'
import { SpeakButton } from '../components/Word'
import { decksOf, getState, LANGS, mastery, replaceState, setState, today, useStore, type State } from '../lib/store'

const BADGE = [
  { t: 'Baru', c: 'bg-stone-100 text-stone-500 dark:bg-white/10 dark:text-teal-100/60' },
  { t: 'Belajar', c: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300' },
  { t: 'Kenal', c: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300' },
  { t: 'Hafal', c: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' },
]

export default function Cards() {
  const [tab, setTab] = useState<'kamus' | 'saya' | 'data'>('kamus')
  const lang = useStore((s) => s.lang)
  return (
    <div className="animate-fade-up">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Kamus & Kartu</h1>
          <p className="text-sm text-stone-500 dark:text-teal-100/60">
            Bahasa {LANGS[lang].name} · cari kata, tambah kartu sendiri, kelola data
          </p>
        </div>
        <LangPicker />
      </div>
      <Segmented
        full
        value={tab}
        onChange={setTab}
        options={[
          { value: 'kamus', label: 'Kamus' },
          { value: 'saya', label: 'Kartu Saya' },
          { value: 'data', label: 'Cadangan & Data' },
        ]}
      />
      <div className="mt-5">
        {tab === 'kamus' && <Dictionary />}
        {tab === 'saya' && <MyCards />}
        {tab === 'data' && <DataTab />}
      </div>
    </div>
  )
}

function LangPicker() {
  const lang = useStore((s) => s.lang)
  return (
    <div className="flex gap-1.5">
      {(Object.keys(LANGS) as LangId[]).map((id) => (
        <button
          key={id}
          onClick={() => setState((s) => ({ ...s, lang: id }))}
          className={cx(
            'flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold transition',
            lang === id ? cx('bg-gradient-to-br text-white shadow-soft', ACCENT[id].grad) : 'bg-white text-stone-600 hover:bg-teal-50 dark:bg-[#12201d] dark:text-teal-100/70',
          )}
        >
          <span className="font-cjk">{LANGS[id].badge}</span> {LANGS[id].name}
        </button>
      ))}
    </div>
  )
}

function Dictionary() {
  const lang = useStore((s) => s.lang)
  const custom = useStore((s) => s.custom[lang])
  const srs = useStore((s) => s.srs)
  const decks = useMemo(() => decksOf(lang, custom), [lang, custom])
  const [q, setQ] = useState('')
  const [deck, setDeck] = useState('all')
  const [level, setLevel] = useState<number | 'all'>('all')

  const list = useMemo(() => {
    const term = q.trim().toLowerCase()
    return decks
      .filter((d) => deck === 'all' || d.id === deck)
      .flatMap((d) => d.cards)
      .filter((c) => level === 'all' || mastery(srs[c.id]) === level)
      .filter((c) => !term || [c.front, c.reading, c.roman, c.meaning].some((x) => x?.toLowerCase().includes(term)))
  }, [decks, deck, level, q, srs])

  const counts = useMemo(() => {
    const n = [0, 0, 0, 0]
    for (const c of decks.flatMap((d) => d.cards)) n[mastery(srs[c.id])]++
    return n
  }, [decks, srs])

  return (
    <div>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-stone-400" />
        <input className="input h-12 pl-11" placeholder="Cari kata atau arti… (mis. makan, thank, 学校)" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="no-scrollbar -mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4 pb-1">
        <Chip on={deck === 'all'} onClick={() => setDeck('all')}>
          Semua
        </Chip>
        {decks.map((d) => (
          <Chip key={d.id} on={deck === d.id} onClick={() => setDeck(d.id)}>
            {d.emoji} {d.name}
          </Chip>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <Chip on={level === 'all'} onClick={() => setLevel('all')}>
          Semua tingkat
        </Chip>
        {BADGE.map((b, i) => (
          <Chip key={b.t} on={level === i} onClick={() => setLevel(i)}>
            {b.t} <span className="opacity-60">{counts[i]}</span>
          </Chip>
        ))}
      </div>
      <p className="mt-4 mb-2 text-xs font-bold text-stone-400">{list.length} kata</p>
      {list.length === 0 ? (
        <div className="card p-10 text-center text-sm text-stone-500">Tidak ada kata yang cocok.</div>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {list.slice(0, 400).map((c) => (
            <Row key={c.id} c={c} lang={lang} />
          ))}
        </div>
      )}
      {list.length > 400 && <p className="mt-3 text-center text-xs text-stone-400">Menampilkan 400 pertama — persempit pencarian.</p>}
    </div>
  )
}

function Row({ c, lang, onDelete }: { c: Card; lang: LangId; onDelete?: () => void }) {
  const s = useStore((st) => st.srs[c.id])
  const m = mastery(s)
  const dueIn = s ? s.due - today() : null
  return (
    <div className="card flex items-center gap-3 p-3 pl-4">
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className={cx('truncate text-lg font-extrabold', lang !== 'en' && 'font-cjk')}>{c.front}</span>
          {c.reading && <span className="truncate font-cjk text-xs text-stone-400">{c.reading}</span>}
        </div>
        <div className="truncate text-sm text-stone-500 dark:text-teal-100/60">
          {c.roman && !c.script && <span className="mr-1.5 font-semibold text-teal-700 italic dark:text-teal-300">{c.roman}</span>}
          {c.script ? `dibaca "${c.roman}"` : c.meaning}
        </div>
      </div>
      <div className="flex flex-col items-end gap-1">
        <span className={cx('rounded-lg px-2 py-0.5 text-[11px] font-extrabold', BADGE[m].c)}>{BADGE[m].t}</span>
        {dueIn !== null && <span className="text-[10px] font-semibold text-stone-400">{dueIn <= 0 ? 'ulang hari ini' : `ulang ${dueIn} hr lagi`}</span>}
      </div>
      <SpeakButton card={c} lang={lang} />
      {onDelete && (
        <button onClick={onDelete} className="grid size-10 place-items-center rounded-2xl text-stone-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10" aria-label="Hapus">
          <Trash2 className="size-4" />
        </button>
      )}
    </div>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cx(
        'shrink-0 rounded-xl px-3 py-1.5 text-[13px] font-bold whitespace-nowrap transition',
        on ? 'bg-teal-600 text-white' : 'bg-white text-stone-600 hover:bg-teal-50 dark:bg-[#12201d] dark:text-teal-100/70 dark:hover:bg-white/5',
      )}
    >
      {children}
    </button>
  )
}

function makeCard(lang: LangId, front: string, mid: string, meaning: string): Card {
  front = front.trim()
  const c: Card = { id: `${lang}:saya:${front}`, deck: 'saya', front, meaning: meaning.trim() }
  if (lang === 'ja') {
    // mid can be kana reading or romaji
    if (mid && /[ぁ-ゟ゠-ヿ]/.test(mid)) c.reading = mid.trim()
    else if (mid) c.roman = mid.trim()
  } else if (lang === 'ko' && mid) c.roman = mid.trim()
  return c
}

function MyCards() {
  const lang = useStore((s) => s.lang)
  const custom = useStore((s) => s.custom[lang])
  const [front, setFront] = useState('')
  const [mid, setMid] = useState('')
  const [meaning, setMeaning] = useState('')
  const [bulk, setBulk] = useState(false)
  const [text, setText] = useState('')
  const [msg, setMsg] = useState('')
  const frontRef = useRef<HTMLInputElement>(null)

  const add = (cards: Card[]) => {
    const existing = new Set(custom.map((c) => c.front))
    const fresh = cards.filter((c) => c.front && c.meaning && !existing.has(c.front) && (existing.add(c.front), true))
    if (fresh.length) setState((s) => ({ ...s, custom: { ...s.custom, [lang]: [...fresh, ...s.custom[lang]] } }))
    return fresh.length
  }

  const midLabel = lang === 'ja' ? 'Bacaan (kana / romaji)' : lang === 'ko' ? 'Romanisasi' : null

  return (
    <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
      <div className="card h-fit p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-extrabold">Tambah kartu</h3>
          <button className="text-xs font-bold text-teal-600 dark:text-teal-400" onClick={() => setBulk(true)}>
            <FileUp className="mr-1 inline size-3.5" />
            Impor banyak
          </button>
        </div>
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            if (!front.trim() || !meaning.trim()) return
            const n = add([makeCard(lang, front, mid, meaning)])
            setMsg(n ? `"${front.trim()}" ditambahkan ✓` : 'Kata itu sudah ada di kartu kamu.')
            if (n) {
              setFront('')
              setMid('')
              setMeaning('')
            }
            frontRef.current?.focus()
          }}
        >
          <div>
            <label className="label">Kata dalam bahasa {LANGS[lang].name}</label>
            <input ref={frontRef} className={cx('input', lang !== 'en' && 'font-cjk')} value={front} onChange={(e) => setFront(e.target.value)} placeholder={lang === 'en' ? 'mis. grateful' : lang === 'ja' ? 'mis. 猫' : 'mis. 고양이'} />
          </div>
          {midLabel && (
            <div>
              <label className="label">{midLabel}</label>
              <input className="input" value={mid} onChange={(e) => setMid(e.target.value)} placeholder={lang === 'ja' ? 'ねこ / neko' : 'goyang-i'} />
            </div>
          )}
          <div>
            <label className="label">Arti (bahasa Indonesia)</label>
            <input className="input" value={meaning} onChange={(e) => setMeaning(e.target.value)} placeholder={lang === 'en' ? 'bersyukur' : 'kucing'} />
          </div>
          <button className="btn-primary mt-1" disabled={!front.trim() || !meaning.trim()}>
            <Plus className="size-4" /> Tambah
          </button>
          {msg && <p className="text-center text-xs font-bold text-teal-600 dark:text-teal-400">{msg}</p>}
        </form>
        <p className="mt-4 text-xs text-stone-500 dark:text-teal-100/60">Kartu kamu muncul di dek ⭐ Kartu Saya dan ikut dijadwalkan ulang seperti kartu lain.</p>
      </div>

      <div>
        <p className="mb-2 text-xs font-bold text-stone-400">{custom.length} kartu buatan kamu</p>
        {custom.length === 0 ? (
          <div className="card grid place-items-center p-10 text-center">
            <div className="text-4xl">🗂️</div>
            <p className="mt-2 font-bold">Belum ada kartu</p>
            <p className="text-sm text-stone-500">Tambah kosakata dari lagu, drama, atau kerjaan kamu sendiri.</p>
          </div>
        ) : (
          <div className="grid gap-2">
            {custom.map((c) => (
              <Row
                key={c.id}
                c={c}
                lang={lang}
                onDelete={() => {
                  if (!confirm(`Hapus kartu "${c.front}"?`)) return
                  setState((s) => {
                    const srs = { ...s.srs }
                    delete srs[c.id]
                    return { ...s, srs, custom: { ...s.custom, [lang]: s.custom[lang].filter((x) => x.id !== c.id) } }
                  })
                }}
              />
            ))}
          </div>
        )}
      </div>

      <Modal open={bulk} onClose={() => setBulk(false)} title="Impor banyak kartu">
        <p className="mb-3 text-sm text-stone-500 dark:text-teal-100/60">
          Satu kartu per baris. Format: <code className="rounded bg-teal-900/5 px-1 dark:bg-white/10">kata ; arti</code>
          {midLabel && (
            <>
              {' '}
              atau <code className="rounded bg-teal-900/5 px-1 dark:bg-white/10">kata ; bacaan ; arti</code>
            </>
          )}
          . Pemisah boleh titik koma, tab, atau tanda =.
        </p>
        <textarea
          className="input h-48 font-mono text-sm"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={lang === 'en' ? 'grateful ; bersyukur\nborrow ; meminjam' : lang === 'ja' ? '猫 ; ねこ ; kucing\n犬 ; いぬ ; anjing' : '고양이 ; goyang-i ; kucing\n개 ; gae ; anjing'}
        />
        <button
          className="btn-primary mt-3 w-full"
          onClick={() => {
            const cards = text
              .split('\n')
              .map((l) => l.split(/\s*[;\t=]\s*/).filter(Boolean))
              .filter((p) => p.length >= 2)
              .map((p) => (p.length >= 3 ? makeCard(lang, p[0], p[1], p.slice(2).join(', ')) : makeCard(lang, p[0], '', p[1])))
            const n = add(cards)
            setMsg(`${n} kartu diimpor ✓`)
            setText('')
            setBulk(false)
          }}
        >
          <Upload className="size-4" /> Impor
        </button>
      </Modal>
    </div>
  )
}

function DataTab() {
  const fileRef = useRef<HTMLInputElement>(null)
  const st = useStore((s) => s)
  const [msg, setMsg] = useState('')
  const learned = Object.keys(st.srs).length
  const totalXp = Object.values(st.xp).reduce((a, b) => a + b, 0)
  const days = Object.keys(st.xp).length

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="card p-5">
        <h3 className="font-extrabold">Cadangkan progres</h3>
        <p className="mt-1 text-sm text-stone-500 dark:text-teal-100/60">Semua data tersimpan di perangkat ini. Unduh cadangan untuk dipindah ke HP/laptop lain.</p>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <Stat v={learned} l="kartu dipelajari" />
          <Stat v={totalXp} l="total XP" />
          <Stat v={days} l="hari aktif" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            className="btn-primary"
            onClick={() => {
              const blob = new Blob([JSON.stringify({ app: 'belajar-bahasa', version: 1, data: getState() }, null, 2)], { type: 'application/json' })
              const a = document.createElement('a')
              a.href = URL.createObjectURL(blob)
              a.download = `belajar-bahasa-${new Date().toISOString().slice(0, 10)}.json`
              a.click()
              setTimeout(() => URL.revokeObjectURL(a.href), 1000)
            }}
          >
            <Download className="size-4" /> Unduh cadangan
          </button>
          <button className="btn-ghost" onClick={() => fileRef.current?.click()}>
            <Upload className="size-4" /> Pulihkan
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (!f) return
              try {
                const j = JSON.parse(await f.text())
                const data = (j.data ?? j) as State
                if (!data || typeof data !== 'object' || !('srs' in data)) throw new Error('bad')
                if (!confirm('Ganti progres sekarang dengan isi file cadangan?')) return
                replaceState(data)
                setMsg('Progres berhasil dipulihkan ✓')
              } catch {
                setMsg('File tidak valid.')
              }
            }}
          />
        </div>
        {msg && <p className="mt-3 text-sm font-bold text-teal-600 dark:text-teal-400">{msg}</p>}
      </div>

      <div className="card p-5">
        <h3 className="font-extrabold">Atur ulang</h3>
        <p className="mt-1 text-sm text-stone-500 dark:text-teal-100/60">Mulai dari nol. Tindakan ini tidak bisa dibatalkan — unduh cadangan dulu.</p>
        <div className="mt-4 grid gap-2">
          {(Object.keys(LANGS) as LangId[]).map((id) => {
            const n = Object.keys(st.srs).filter((k) => k.startsWith(id + ':')).length
            return (
              <button
                key={id}
                className="btn-soft justify-between"
                disabled={!n}
                onClick={() => {
                  if (!confirm(`Hapus progres bahasa ${LANGS[id].name}? (${n} kartu)`)) return
                  setState((s) => ({ ...s, srs: Object.fromEntries(Object.entries(s.srs).filter(([k]) => !k.startsWith(id + ':'))) }))
                }}
              >
                <span>
                  <RotateCcw className="mr-2 inline size-4" />
                  Reset progres {LANGS[id].name}
                </span>
                <span className="text-xs opacity-60">{n} kartu</span>
              </button>
            )
          })}
          <button
            className="btn mt-2 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-300"
            onClick={() => {
              if (!confirm('Hapus SEMUA data (progres, XP, kartu buatan, pengaturan)?')) return
              localStorage.removeItem('bb-state-v1')
              location.reload()
            }}
          >
            <Trash2 className="size-4" /> Hapus semua data
          </button>
        </div>
      </div>
    </div>
  )
}

function Stat({ v, l }: { v: number; l: string }) {
  return (
    <div className="rounded-2xl bg-teal-900/[0.04] p-3 dark:bg-white/5">
      <div className="text-xl font-extrabold">{v.toLocaleString('id-ID')}</div>
      <div className="text-[11px] font-semibold text-stone-400">{l}</div>
    </div>
  )
}
