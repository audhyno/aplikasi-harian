import { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'
import { Contact, Download, Globe, ImagePlus, Mail, MapPin, MessageCircle, MessageSquare, Phone, Wifi, X } from 'lucide-react'
import { CopyButton, cx, Note, Panel, Segmented, Slider, useLocalState } from '../components/ui'
import { downloadBlob, loadImage } from '../lib/utils'

type Kind = 'url' | 'wa' | 'wifi' | 'email' | 'tel' | 'sms' | 'lokasi' | 'kontak'
const KINDS: { id: Kind; label: string; icon: typeof Globe }[] = [
  { id: 'url', label: 'Link / Teks', icon: Globe },
  { id: 'wa', label: 'WhatsApp', icon: MessageCircle },
  { id: 'wifi', label: 'WiFi', icon: Wifi },
  { id: 'kontak', label: 'Kontak', icon: Contact },
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'tel', label: 'Telepon', icon: Phone },
  { id: 'sms', label: 'SMS', icon: MessageSquare },
  { id: 'lokasi', label: 'Lokasi', icon: MapPin },
]

interface Fields {
  text: string
  waNum: string
  waMsg: string
  ssid: string
  pass: string
  enc: 'WPA' | 'WEP' | 'nopass'
  hidden: boolean
  email: string
  subject: string
  body: string
  tel: string
  smsMsg: string
  lat: string
  lng: string
  name: string
  org: string
  cPhone: string
  cEmail: string
}

const esc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1')
function normPhone(n: string) {
  let d = n.replace(/[^\d+]/g, '')
  if (d.startsWith('+')) d = d.slice(1)
  if (d.startsWith('0')) d = '62' + d.slice(1)
  return d
}

function buildPayload(k: Kind, f: Fields): string {
  switch (k) {
    case 'url':
      return f.text
    case 'wa': {
      const n = normPhone(f.waNum)
      if (!n) return ''
      return `https://wa.me/${n}${f.waMsg ? `?text=${encodeURIComponent(f.waMsg)}` : ''}`
    }
    case 'wifi':
      if (!f.ssid) return ''
      return `WIFI:T:${f.enc};S:${esc(f.ssid)};${f.enc !== 'nopass' ? `P:${esc(f.pass)};` : ''}${f.hidden ? 'H:true;' : ''};`
    case 'email': {
      if (!f.email) return ''
      const q = new URLSearchParams()
      if (f.subject) q.set('subject', f.subject)
      if (f.body) q.set('body', f.body)
      const qs = q.toString().replace(/\+/g, '%20')
      return `mailto:${f.email}${qs ? `?${qs}` : ''}`
    }
    case 'tel':
      return f.tel ? `tel:${f.tel.replace(/[^\d+]/g, '')}` : ''
    case 'sms':
      return f.tel ? `SMSTO:${f.tel.replace(/[^\d+]/g, '')}:${f.smsMsg}` : ''
    case 'lokasi':
      return f.lat && f.lng ? `https://www.google.com/maps?q=${f.lat.trim()},${f.lng.trim()}` : ''
    case 'kontak':
      if (!f.name) return ''
      return ['BEGIN:VCARD', 'VERSION:3.0', `FN:${f.name}`, `N:${f.name};;;;`, f.org && `ORG:${f.org}`, f.cPhone && `TEL;TYPE=CELL:${f.cPhone}`, f.cEmail && `EMAIL:${f.cEmail}`, 'END:VCARD']
        .filter(Boolean)
        .join('\n')
  }
}

function luminance(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}

const SWATCHES = ['#1c1917', '#ea580c', '#e11d48', '#7c3aed', '#2563eb', '#0891b2', '#059669', '#ca8a04']

export default function QrCodeTool() {
  const [kind, setKind] = useState<Kind>('url')
  const [f, setF] = useLocalState<Fields>('ks-qr-fields', {
    text: 'https://',
    waNum: '',
    waMsg: '',
    ssid: '',
    pass: '',
    enc: 'WPA',
    hidden: false,
    email: '',
    subject: '',
    body: '',
    tel: '',
    smsMsg: '',
    lat: '',
    lng: '',
    name: '',
    org: '',
    cPhone: '',
    cEmail: '',
  })
  const [style, setStyle] = useLocalState('ks-qr-style', { fg: '#1c1917', bg: '#ffffff', margin: 2, ecc: 'M' as 'L' | 'M' | 'Q' | 'H', size: 1024, label: '' })
  const [logo, setLogo] = useState<string | null>(null)
  const [png, setPng] = useState<string>('')
  const [err, setErr] = useState('')
  const set = (p: Partial<Fields>) => setF((o) => ({ ...o, ...p }))
  const ss = (p: Partial<typeof style>) => setStyle((o) => ({ ...o, ...p }))
  const payload = useMemo(() => buildPayload(kind, f), [kind, f])
  const lowContrast = (luminance(style.bg) + 0.05) / (luminance(style.fg) + 0.05) < 3

  useEffect(() => {
    let cancel = false
    ;(async () => {
      if (!payload) {
        setPng('')
        return
      }
      try {
        const qr = document.createElement('canvas')
        await QRCode.toCanvas(qr, payload, {
          width: style.size,
          margin: style.margin,
          errorCorrectionLevel: logo ? 'H' : style.ecc,
          color: { dark: style.fg, light: style.bg },
        })
        const labelH = style.label ? Math.round(style.size * 0.13) : 0
        const out = document.createElement('canvas')
        out.width = qr.width
        out.height = qr.height + labelH
        const ctx = out.getContext('2d')!
        ctx.fillStyle = style.bg
        ctx.fillRect(0, 0, out.width, out.height)
        ctx.drawImage(qr, 0, 0)
        if (logo) {
          const img = await loadImage(logo)
          const box = qr.width * 0.22
          const x = (qr.width - box) / 2
          const y = (qr.height - box) / 2
          ctx.fillStyle = style.bg
          const r = box * 0.18
          ctx.beginPath()
          ctx.roundRect(x - box * 0.08, y - box * 0.08, box * 1.16, box * 1.16, r)
          ctx.fill()
          const sc = Math.min(box / img.naturalWidth, box / img.naturalHeight)
          const w = img.naturalWidth * sc
          const h = img.naturalHeight * sc
          ctx.drawImage(img, x + (box - w) / 2, y + (box - h) / 2, w, h)
        }
        if (style.label) {
          ctx.fillStyle = style.fg
          ctx.font = `700 ${Math.round(labelH * 0.48)}px "Plus Jakarta Sans Variable", system-ui, sans-serif`
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(style.label, out.width / 2, qr.height + labelH * 0.38, out.width * 0.9)
        }
        if (!cancel) {
          setPng(out.toDataURL('image/png'))
          setErr('')
        }
      } catch (e) {
        if (!cancel) setErr((e as Error).message.includes('too big') ? 'Isi terlalu panjang untuk QR code.' : 'Gagal membuat QR.')
      }
    })()
    return () => {
      cancel = true
    }
  }, [payload, style, logo])

  const dlPng = async () => {
    const blob = await (await fetch(png)).blob()
    downloadBlob(blob, `qr-${kind}.png`)
  }
  const dlSvg = async () => {
    const svg = await QRCode.toString(payload, { type: 'svg', margin: style.margin, errorCorrectionLevel: style.ecc, color: { dark: style.fg, light: style.bg } })
    downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), `qr-${kind}.svg`)
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
      <div className="space-y-5">
        <div className="grid grid-cols-4 gap-2">
          {KINDS.map((k) => (
            <button
              key={k.id}
              onClick={() => setKind(k.id)}
              className={cx(
                'flex flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 text-xs font-bold transition',
                kind === k.id ? 'border-sky-400 bg-sky-50 text-sky-800 shadow-soft dark:border-sky-500/50 dark:bg-sky-500/10 dark:text-sky-200' : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300',
              )}
            >
              <k.icon className="size-5" />
              {k.label}
            </button>
          ))}
        </div>
        <Panel title="Isi QR">
          <div className="space-y-4">
            {kind === 'url' && (
              <label className="block">
                <span className="label">Link atau teks</span>
                <textarea className="input min-h-28" value={f.text} onChange={(e) => set({ text: e.target.value })} placeholder="https://contoh.com atau teks apa saja" />
              </label>
            )}
            {kind === 'wa' && (
              <>
                <Field label="Nomor WhatsApp" value={f.waNum} onChange={(v) => set({ waNum: v })} placeholder="08123456789" type="tel" />
                <label className="block">
                  <span className="label">Pesan otomatis (opsional)</span>
                  <textarea className="input min-h-20" value={f.waMsg} onChange={(e) => set({ waMsg: e.target.value })} placeholder="Halo, saya mau pesan…" />
                </label>
              </>
            )}
            {kind === 'wifi' && (
              <>
                <Field label="Nama WiFi (SSID)" value={f.ssid} onChange={(v) => set({ ssid: v })} placeholder="WiFi Rumah" />
                <div>
                  <span className="label">Keamanan</span>
                  <Segmented
                    value={f.enc}
                    onChange={(v) => set({ enc: v })}
                    options={[
                      { value: 'WPA', label: 'WPA/WPA2' },
                      { value: 'WEP', label: 'WEP' },
                      { value: 'nopass', label: 'Tanpa sandi' },
                    ]}
                  />
                </div>
                {f.enc !== 'nopass' && <Field label="Kata sandi" value={f.pass} onChange={(v) => set({ pass: v })} />}
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input type="checkbox" checked={f.hidden} onChange={(e) => set({ hidden: e.target.checked })} /> Jaringan tersembunyi
                </label>
              </>
            )}
            {kind === 'email' && (
              <>
                <Field label="Alamat email" value={f.email} onChange={(v) => set({ email: v })} type="email" placeholder="nama@email.com" />
                <Field label="Subjek" value={f.subject} onChange={(v) => set({ subject: v })} />
                <label className="block">
                  <span className="label">Isi pesan</span>
                  <textarea className="input min-h-20" value={f.body} onChange={(e) => set({ body: e.target.value })} />
                </label>
              </>
            )}
            {(kind === 'tel' || kind === 'sms') && <Field label="Nomor telepon" value={f.tel} onChange={(v) => set({ tel: v })} type="tel" placeholder="+62812…" />}
            {kind === 'sms' && (
              <label className="block">
                <span className="label">Pesan</span>
                <textarea className="input min-h-20" value={f.smsMsg} onChange={(e) => set({ smsMsg: e.target.value })} />
              </label>
            )}
            {kind === 'lokasi' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Latitude" value={f.lat} onChange={(v) => set({ lat: v })} placeholder="-6.1754" />
                  <Field label="Longitude" value={f.lng} onChange={(v) => set({ lng: v })} placeholder="106.8272" />
                </div>
                <button
                  className="btn-soft"
                  onClick={() =>
                    navigator.geolocation?.getCurrentPosition(
                      (p) => set({ lat: p.coords.latitude.toFixed(6), lng: p.coords.longitude.toFixed(6) }),
                      () => setErr('Izin lokasi ditolak.'),
                    )
                  }
                >
                  <MapPin className="size-4" /> Pakai lokasiku sekarang
                </button>
              </>
            )}
            {kind === 'kontak' && (
              <>
                <Field label="Nama lengkap" value={f.name} onChange={(v) => set({ name: v })} />
                <Field label="Perusahaan / usaha" value={f.org} onChange={(v) => set({ org: v })} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Nomor HP" value={f.cPhone} onChange={(v) => set({ cPhone: v })} type="tel" />
                  <Field label="Email" value={f.cEmail} onChange={(v) => set({ cEmail: v })} type="email" />
                </div>
              </>
            )}
          </div>
        </Panel>
        <Panel title="Tampilan">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <span className="label">Warna QR</span>
              <div className="flex flex-wrap items-center gap-2">
                {SWATCHES.map((c) => (
                  <button key={c} onClick={() => ss({ fg: c })} className={cx('size-8 rounded-full ring-offset-2 transition dark:ring-offset-stone-900', style.fg === c && 'ring-2 ring-stone-400')} style={{ background: c }} aria-label={c} />
                ))}
                <input type="color" value={style.fg} onChange={(e) => ss({ fg: e.target.value })} className="size-8 cursor-pointer rounded-full" />
              </div>
            </div>
            <div>
              <span className="label">Warna latar</span>
              <div className="flex items-center gap-2">
                {['#ffffff', '#fff7ed', '#f0f9ff', '#fefce8'].map((c) => (
                  <button key={c} onClick={() => ss({ bg: c })} className={cx('size-8 rounded-full border border-stone-200 ring-offset-2 dark:ring-offset-stone-900', style.bg === c && 'ring-2 ring-stone-400')} style={{ background: c }} aria-label={c} />
                ))}
                <input type="color" value={style.bg} onChange={(e) => ss({ bg: e.target.value })} className="size-8 cursor-pointer rounded-full" />
              </div>
            </div>
            <Slider label="Margin" value={style.margin} onChange={(v) => ss({ margin: v })} min={0} max={8} />
            <div>
              <span className="label">Ketahanan rusak</span>
              <Segmented
                size="sm"
                full
                value={logo ? 'H' : style.ecc}
                onChange={(v) => ss({ ecc: v })}
                options={[
                  { value: 'L', label: '7%' },
                  { value: 'M', label: '15%' },
                  { value: 'Q', label: '25%' },
                  { value: 'H', label: '30%' },
                ]}
              />
            </div>
            <Field label="Teks di bawah QR (opsional)" value={style.label} onChange={(v) => ss({ label: v })} placeholder="mis. Scan untuk WiFi" />
            <div>
              <span className="label">Logo di tengah (opsional)</span>
              {logo ? (
                <div className="flex items-center gap-2">
                  <img src={logo} alt="" className="size-10 rounded-lg border object-contain" />
                  <button className="btn-ghost" onClick={() => setLogo(null)}>
                    <X className="size-4" /> Hapus logo
                  </button>
                </div>
              ) : (
                <label className="btn-ghost w-full cursor-pointer">
                  <ImagePlus className="size-4" /> Pilih logo
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && setLogo(URL.createObjectURL(e.target.files[0]))} />
                </label>
              )}
            </div>
          </div>
        </Panel>
      </div>
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="card overflow-hidden">
          <div className="grid place-items-center bg-[radial-gradient(circle_at_50%_30%,rgb(14_165_233/0.12),transparent_70%)] p-8">
            <div className="w-full max-w-[300px] overflow-hidden rounded-2xl shadow-lift" style={{ background: style.bg }}>
              {png ? <img src={png} alt="QR code" className="w-full" /> : <div className="grid aspect-square place-items-center p-6 text-center text-sm text-stone-400">Isi data dulu untuk melihat QR</div>}
            </div>
          </div>
          <div className="space-y-3 border-t border-stone-200 p-5 dark:border-stone-800">
            {err && <Note tone="warn">{err}</Note>}
            {lowContrast && <Note tone="warn">Warna QR dan latar kurang kontras, bisa susah di-scan.</Note>}
            <div>
              <span className="label">Ukuran PNG</span>
              <Segmented
                size="sm"
                full
                value={style.size}
                onChange={(v) => ss({ size: v })}
                options={[
                  { value: 512, label: '512' },
                  { value: 1024, label: '1024' },
                  { value: 2048, label: '2048' },
                ]}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button className="btn-primary" disabled={!png} onClick={dlPng}>
                <Download className="size-4" /> PNG
              </button>
              <button className="btn-ghost" disabled={!payload} onClick={dlSvg}>
                <Download className="size-4" /> SVG
              </button>
            </div>
            {payload && <CopyButton text={payload} label="Salin isi QR" className="w-full" />}
            {logo && <p className="text-xs text-stone-500">Dengan logo, ketahanan otomatis 30%. Tes scan dulu sebelum dicetak ya.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, placeholder, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input className="input" type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
}
