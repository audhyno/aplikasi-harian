import { useMemo } from 'react'
import { Eraser } from 'lucide-react'
import { CopyButton, cx, Panel, Stat, useLocalState } from '../components/ui'
import { formatNumber } from '../lib/utils'

const STOP = new Set(
  'yang dan di ke dari ini itu dengan untuk pada adalah dalam tidak akan juga atau karena sudah saya kamu kami kita mereka ada bisa jadi oleh sebagai lebih tersebut agar seperti saat telah hanya masih harus dapat bahwa namun para nya pun lagi kalau aku dia ia jika maka the a an of to in is and for on'.split(
    ' ',
  ),
)

const LIMITS = [
  { name: 'Postingan X / Twitter', max: 280 },
  { name: 'Judul SEO', max: 60 },
  { name: 'Deskripsi SEO', max: 160 },
  { name: 'Bio Instagram', max: 150 },
  { name: 'Caption Instagram', max: 2200 },
  { name: 'SMS', max: 160 },
]

function titleCase(s: string) {
  return s.toLowerCase().replace(/(^|[\s\-(["'])(\p{L})/gu, (_, a, b) => a + b.toUpperCase())
}
function sentenceCase(s: string) {
  return s.toLowerCase().replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, (m) => m.toUpperCase())
}

export default function HitungKata() {
  const [text, setText] = useLocalState('ks-text', '')

  const st = useMemo(() => {
    const words = text.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []
    const sentences = text.split(/[.!?…]+(?:\s|$)/).filter((s) => s.trim().length > 0).length
    const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim()).length
    const lines = text ? text.split('\n').length : 0
    const freq = new Map<string, number>()
    for (const w of words) {
      const k = w.toLowerCase()
      if (k.length < 3 || STOP.has(k) || /^\d+$/.test(k)) continue
      freq.set(k, (freq.get(k) ?? 0) + 1)
    }
    const top = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10)
    const avgWord = words.length ? words.reduce((s, w) => s + w.length, 0) / words.length : 0
    return {
      words: words.length,
      chars: [...text].length,
      noSpace: [...text.replace(/\s/g, '')].length,
      sentences,
      paragraphs,
      lines,
      readMin: words.length / 200,
      speakMin: words.length / 130,
      top,
      avgWord,
    }
  }, [text])

  const fmtMin = (m: number) => (m < 1 ? `${Math.max(0, Math.round(m * 60))} dtk` : `${Math.floor(m)} mnt ${Math.round((m % 1) * 60)} dtk`)

  const tx: { label: string; fn: (s: string) => string }[] = [
    { label: 'HURUF BESAR', fn: (s) => s.toUpperCase() },
    { label: 'huruf kecil', fn: (s) => s.toLowerCase() },
    { label: 'Huruf Judul', fn: titleCase },
    { label: 'Huruf kalimat', fn: sentenceCase },
    { label: 'Hapus spasi ganda', fn: (s) => s.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n') },
    { label: 'Hapus baris kosong', fn: (s) => s.replace(/\n\s*\n+/g, '\n') },
    { label: 'Gabung jadi 1 baris', fn: (s) => s.replace(/\s*\n\s*/g, ' ') },
    { label: 'Urutkan baris A-Z', fn: (s) => s.split('\n').sort((a, b) => a.localeCompare(b, 'id')).join('\n') },
    { label: 'Hapus baris duplikat', fn: (s) => [...new Set(s.split('\n'))].join('\n') },
  ]

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        <div className="card overflow-hidden">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ketik atau tempel teksmu di sini…"
            className="block min-h-[360px] w-full resize-y bg-transparent p-5 text-[15px] leading-relaxed outline-none placeholder:text-stone-400"
          />
          <div className="flex flex-wrap items-center gap-2 border-t border-stone-200 bg-stone-50/70 p-3 dark:border-stone-800 dark:bg-stone-900">
            <span className="mr-auto pl-1 text-xs font-semibold text-stone-500 tabular-nums">
              {formatNumber(st.words)} kata · {formatNumber(st.chars)} karakter
            </span>
            <button className="btn-ghost text-xs" disabled={!text} onClick={() => setText('')}>
              <Eraser className="size-4" /> Bersihkan
            </button>
            <CopyButton text={text} className="text-xs" />
          </div>
        </div>
        <Panel title="Ubah teks">
          <div className="flex flex-wrap gap-2">
            {tx.map((t) => (
              <button key={t.label} disabled={!text} onClick={() => setText(t.fn(text))} className="btn-soft text-xs">
                {t.label}
              </button>
            ))}
          </div>
        </Panel>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Kata" value={formatNumber(st.words)} accent />
          <Stat label="Karakter" value={formatNumber(st.chars)} sub={`${formatNumber(st.noSpace)} tanpa spasi`} />
          <Stat label="Kalimat" value={formatNumber(st.sentences)} />
          <Stat label="Paragraf" value={formatNumber(st.paragraphs)} sub={`${formatNumber(st.lines)} baris`} />
          <Stat label="Waktu baca" value={fmtMin(st.readMin)} sub="±200 kata/menit" />
          <Stat label="Waktu bicara" value={fmtMin(st.speakMin)} sub="±130 kata/menit" />
        </div>
        <Panel title="Batas karakter">
          <div className="space-y-3">
            {LIMITS.map((l) => {
              const pct = Math.min(100, (st.chars / l.max) * 100)
              const over = st.chars > l.max
              return (
                <div key={l.name}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-semibold">{l.name}</span>
                    <span className={cx('tabular-nums', over ? 'font-bold text-red-600' : 'text-stone-500')}>
                      {formatNumber(st.chars)}/{formatNumber(l.max)}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                    <div className={cx('h-full rounded-full transition-all', over ? 'bg-red-500' : pct > 85 ? 'bg-amber-500' : 'bg-sky-500')} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </Panel>
        {st.top.length > 0 && (
          <Panel title="Kata paling sering">
            <div className="flex flex-wrap gap-1.5">
              {st.top.map(([w, n]) => (
                <span key={w} className="rounded-lg bg-sky-50 px-2 py-1 text-xs font-semibold text-sky-800 dark:bg-sky-500/10 dark:text-sky-200">
                  {w} <span className="opacity-60">×{n}</span>
                </span>
              ))}
            </div>
          </Panel>
        )}
      </div>
    </div>
  )
}
