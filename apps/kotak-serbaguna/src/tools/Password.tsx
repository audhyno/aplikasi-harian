import { useCallback, useEffect, useState } from 'react'
import { RefreshCw, ShieldCheck } from 'lucide-react'
import { CopyButton, cx, Panel, Segmented, Slider, Toggle, useLocalState } from '../components/ui'

const WORDS = `abu air akar alam alun angin angsa anggur apel api arah arus asam atap awan ayam bambu bandar bangau bantal batu bawang bayam bebek belimbing benang bening bensin beras besi biji bintang biru bola bubur buku bulan bulu bumi bunga burung cabai cahaya camar candi capung cemara cendana cerah cermin cicak cokelat dahan danau daun debu delima dewa domba durian duku ekor elang embun emas empang fajar gajah galah gambar gandum garam gelas gelombang gempa genta gerimis gitar gula gunung gurun hari harimau hijau hujan hutan ikan intan itik jagung jahe jalan jambu jangkar jari jarum jendela jeruk jingga kabut kaca kacang kain kaktus kalung kambing kampung kancil kapal kapas kapur karang kayu kebun kelapa kelinci kemiri kenari kentang kerang ketan kijang kipas kopi kota kuda kuning kunci kupu kursi labu laut layang lebah lemari lembah lilin limau lobak lumut madu mangga manggis mawar meja melati merak merah mentari mutiara nanas naga nasi nila ombak padi pagi pantai papaya pasir payung pelangi pena perahu perak permata petir pinus pisang pohon pulau putih rambutan rajawali rawa roti rumah rusa sagu salak salju samudra sapi sawah selasih semangka senja serai sirih sore sungai surya susu tanah tebu teh telaga teratai terang tikar timun tiram tomat tupai ubi udang ular umbi unta upeti urat wajan wangi warna wortel zaitun`.split(/\s+/)

const SETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?/',
}
const AMBIG = /[O0oIl1|`'"]/g

function rand(n: number) {
  // uniform integer in [0, n) using rejection sampling
  const max = Math.floor(0x100000000 / n) * n
  const buf = new Uint32Array(1)
  for (;;) {
    crypto.getRandomValues(buf)
    if (buf[0] < max) return buf[0] % n
  }
}

type Mode = 'acak' | 'frasa' | 'pin'
interface Opts {
  mode: Mode
  length: number
  lower: boolean
  upper: boolean
  digits: boolean
  symbols: boolean
  noAmbig: boolean
  words: number
  sep: string
  cap: boolean
  addNum: boolean
  pinLen: number
  count: number
}

function generate(o: Opts): { value: string; bits: number } {
  if (o.mode === 'pin') {
    let v = ''
    for (let i = 0; i < o.pinLen; i++) v += rand(10)
    return { value: v, bits: o.pinLen * Math.log2(10) }
  }
  if (o.mode === 'frasa') {
    const parts: string[] = []
    for (let i = 0; i < o.words; i++) {
      const w = WORDS[rand(WORDS.length)]
      parts.push(o.cap ? w[0].toUpperCase() + w.slice(1) : w)
    }
    let bits = o.words * Math.log2(WORDS.length)
    if (o.addNum) {
      const pos = rand(parts.length)
      parts[pos] = parts[pos] + rand(100)
      bits += Math.log2(100) + Math.log2(parts.length)
    }
    return { value: parts.join(o.sep), bits }
  }
  const pools: string[] = []
  if (o.lower) pools.push(SETS.lower)
  if (o.upper) pools.push(SETS.upper)
  if (o.digits) pools.push(SETS.digits)
  if (o.symbols) pools.push(SETS.symbols)
  if (!pools.length) pools.push(SETS.lower)
  const clean = pools.map((p) => (o.noAmbig ? p.replace(AMBIG, '') : p))
  const all = clean.join('')
  const chars: string[] = clean.map((p) => p[rand(p.length)]) // guarantee one from each set
  while (chars.length < o.length) chars.push(all[rand(all.length)])
  for (let i = chars.length - 1; i > 0; i--) {
    const j = rand(i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  return { value: chars.slice(0, o.length).join(''), bits: o.length * Math.log2(all.length) }
}

function strength(bits: number) {
  if (bits < 30) return { label: 'Sangat lemah', color: 'bg-red-500', text: 'text-red-600', pct: 15 }
  if (bits < 50) return { label: 'Lemah', color: 'bg-orange-500', text: 'text-orange-600', pct: 35 }
  if (bits < 70) return { label: 'Sedang', color: 'bg-amber-500', text: 'text-amber-600', pct: 58 }
  if (bits < 100) return { label: 'Kuat', color: 'bg-emerald-500', text: 'text-emerald-600', pct: 80 }
  return { label: 'Sangat kuat', color: 'bg-emerald-600', text: 'text-emerald-600', pct: 100 }
}

function crackTime(bits: number) {
  const secs = 2 ** bits / 2 / 1e11 // 100 miliar tebakan/detik (rata-rata setengah ruang)
  const units: [number, string][] = [
    [31536000 * 1e9, 'miliar tahun'],
    [31536000 * 1e6, 'juta tahun'],
    [31536000 * 1000, 'ribu tahun'],
    [31536000, 'tahun'],
    [2592000, 'bulan'],
    [86400, 'hari'],
    [3600, 'jam'],
    [60, 'menit'],
    [1, 'detik'],
  ]
  if (secs < 1) return 'kurang dari sedetik'
  if (secs > 31536000 * 1e12) return 'lebih lama dari umur alam semesta'
  for (const [u, name] of units) if (secs >= u) return `±${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(secs / u)} ${name}`
  return ''
}

export default function Password() {
  const [o, setO] = useLocalState<Opts>('ks-pass', {
    mode: 'acak',
    length: 16,
    lower: true,
    upper: true,
    digits: true,
    symbols: true,
    noAmbig: true,
    words: 4,
    sep: '-',
    cap: true,
    addNum: true,
    pinLen: 6,
    count: 1,
  })
  const set = (p: Partial<Opts>) => setO((x) => ({ ...x, ...p }))
  const [list, setList] = useState<{ value: string; bits: number }[]>([])
  const regen = useCallback(() => setList(Array.from({ length: o.count }, () => generate(o))), [o])
  useEffect(regen, [regen])
  const main = list[0]
  const st = main ? strength(main.bits) : null

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        <div className="card overflow-hidden">
          <div className="flex items-center gap-3 p-5 sm:p-7">
            <div className="min-w-0 flex-1 font-mono text-2xl font-semibold tracking-wide break-all sm:text-3xl">{main?.value}</div>
            <button onClick={regen} className="grid size-12 shrink-0 place-items-center rounded-2xl bg-sky-50 text-sky-700 transition hover:rotate-90 hover:bg-sky-100 dark:bg-sky-500/15 dark:text-sky-300" aria-label="Buat ulang">
              <RefreshCw className="size-5" />
            </button>
          </div>
          {st && main && (
            <div className="border-t border-stone-200 px-5 py-4 sm:px-7 dark:border-stone-800">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className={cx('flex items-center gap-1.5 font-bold', st.text)}>
                  <ShieldCheck className="size-4" /> {st.label}
                </span>
                <span className="text-xs text-stone-500">
                  {Math.round(main.bits)} bit · dibobol komputer super: <b>{crackTime(main.bits)}</b>
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800">
                <div className={cx('h-full rounded-full transition-all duration-500', st.color)} style={{ width: `${st.pct}%` }} />
              </div>
            </div>
          )}
          <div className="flex gap-2 border-t border-stone-200 bg-stone-50/70 p-3 dark:border-stone-800 dark:bg-stone-900">
            <CopyButton text={main?.value ?? ''} label="Salin password" className="flex-1" />
          </div>
        </div>
        {list.length > 1 && (
          <Panel title={`${list.length} password`} actions={<CopyButton text={list.map((l) => l.value).join('\n')} label="Salin semua" className="text-xs" />}>
            <div className="divide-y divide-stone-100 dark:divide-stone-800">
              {list.slice(1).map((l, i) => (
                <div key={i} className="flex items-center gap-3 py-2">
                  <span className="min-w-0 flex-1 truncate font-mono text-sm">{l.value}</span>
                  <CopyButton text={l.value} label="" className="px-2.5 py-1.5" />
                </div>
              ))}
            </div>
          </Panel>
        )}
        <div className="rounded-2xl bg-sky-50 p-4 text-sm text-sky-900 dark:bg-sky-500/10 dark:text-sky-100">
          <b>Tips:</b> pakai password berbeda untuk tiap akun, aktifkan verifikasi 2 langkah, dan simpan di pengelola password. Password dibuat di perangkatmu dengan generator acak kriptografis dan tidak dikirim ke mana pun.
        </div>
      </div>
      <Panel title="Pengaturan">
        <div className="space-y-5">
          <Segmented
            full
            value={o.mode}
            onChange={(v) => set({ mode: v })}
            options={[
              { value: 'acak', label: 'Acak' },
              { value: 'frasa', label: 'Frasa' },
              { value: 'pin', label: 'PIN' },
            ]}
          />
          {o.mode === 'acak' && (
            <>
              <Slider label="Panjang" value={o.length} onChange={(v) => set({ length: v })} min={6} max={64} suffix=" karakter" />
              <div className="space-y-2.5">
                <Toggle label="Huruf kecil (a-z)" checked={o.lower} onChange={(v) => set({ lower: v })} />
                <Toggle label="Huruf besar (A-Z)" checked={o.upper} onChange={(v) => set({ upper: v })} />
                <Toggle label="Angka (0-9)" checked={o.digits} onChange={(v) => set({ digits: v })} />
                <Toggle label="Simbol (!@#$…)" checked={o.symbols} onChange={(v) => set({ symbols: v })} />
                <Toggle label="Hindari karakter mirip" desc="Tanpa O/0, l/1/I" checked={o.noAmbig} onChange={(v) => set({ noAmbig: v })} />
              </div>
            </>
          )}
          {o.mode === 'frasa' && (
            <>
              <Slider label="Jumlah kata" value={o.words} onChange={(v) => set({ words: v })} min={3} max={8} />
              <div>
                <span className="label">Pemisah</span>
                <Segmented
                  full
                  size="sm"
                  value={o.sep}
                  onChange={(v) => set({ sep: v })}
                  options={[
                    { value: '-', label: '-' },
                    { value: '.', label: '.' },
                    { value: '_', label: '_' },
                    { value: ' ', label: 'spasi' },
                    { value: '', label: 'tanpa' },
                  ]}
                />
              </div>
              <Toggle label="Huruf awal kapital" checked={o.cap} onChange={(v) => set({ cap: v })} />
              <Toggle label="Sisipkan angka" checked={o.addNum} onChange={(v) => set({ addNum: v })} />
              <p className="text-xs text-stone-500">Frasa dari kata-kata bahasa Indonesia: gampang diingat, tetap susah ditebak.</p>
            </>
          )}
          {o.mode === 'pin' && <Slider label="Panjang PIN" value={o.pinLen} onChange={(v) => set({ pinLen: v })} min={4} max={12} suffix=" digit" />}
          <div>
            <span className="label">Buat sekaligus</span>
            <Segmented
              full
              size="sm"
              value={o.count}
              onChange={(v) => set({ count: v })}
              options={[
                { value: 1, label: '1' },
                { value: 5, label: '5' },
                { value: 10, label: '10' },
                { value: 20, label: '20' },
              ]}
            />
          </div>
        </div>
      </Panel>
    </div>
  )
}
