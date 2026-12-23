import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Download, Droplet, Flame, HeartPulse, Scale, Trash2, Upload } from 'lucide-react'
import { cx, MadeBy, Modal, Segmented, Stepper, Toggle } from '../components/ui'
import { ACTIVITY, bmi, bmiCat, bmr, fmt, getState, iso, kcalTarget, macroTargets, replaceState, setState, tdee, useStore, waterTarget, type Profile, type State } from '../lib/store'

const DEFAULT: Profile = { name: '', sex: 'P', age: 25, height: 160, weight: 58, activity: 1.375, goal: 'jaga', pace: 0.5 }

function BodyFields({ p, set }: { p: Profile; set: (x: Partial<Profile>) => void }) {
  const b = bmi(p.weight, p.height)
  const cat = bmiCat(b)
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Tinggi badan</label>
          <Stepper value={p.height} onChange={(v) => set({ height: v })} min={100} max={230} suffix="cm" />
        </div>
        <div>
          <label className="label">Berat badan</label>
          <Stepper value={p.weight} onChange={(v) => set({ weight: v })} min={25} max={300} step={0.5} digits={1} suffix="kg" />
        </div>
      </div>
      <div className="flex items-center justify-between rounded-2xl bg-rose-950/[0.04] px-4 py-3 dark:bg-white/5">
        <span className="text-sm font-semibold">Indeks Massa Tubuh (IMT)</span>
        <span className="text-right">
          <b className="text-lg">{fmt(b, 1)}</b> <span className={cx('text-sm font-bold', cat.tone)}>· {cat.name}</span>
        </span>
      </div>
    </div>
  )
}

function GoalFields({ p, set }: { p: Profile; set: (x: Partial<Profile>) => void }) {
  return (
    <div className="grid gap-4">
      <div>
        <label className="label">Seberapa aktif kamu?</label>
        <div className="grid gap-1.5">
          {ACTIVITY.map((a) => (
            <button
              key={a.v}
              type="button"
              onClick={() => set({ activity: a.v })}
              className={cx('flex items-center justify-between rounded-2xl border-2 px-4 py-2.5 text-left transition', p.activity === a.v ? 'border-rose-500 bg-rose-50 dark:bg-rose-500/10' : 'border-rose-950/[0.07] hover:border-rose-200 dark:border-white/10')}
            >
              <span>
                <span className="block text-sm font-bold">{a.name}</span>
                <span className="muted block text-xs">{a.desc}</span>
              </span>
              <span className={cx('size-4 rounded-full border-2', p.activity === a.v ? 'border-rose-500 bg-rose-500 shadow-[inset_0_0_0_2px_white] dark:shadow-[inset_0_0_0_2px_#1f1619]' : 'border-stone-300')} />
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="label">Tujuan berat badan</label>
        <Segmented
          full
          value={p.goal}
          onChange={(v) => set({ goal: v })}
          options={[
            { value: 'turun', label: '⬇️ Turun' },
            { value: 'jaga', label: '⚖️ Jaga' },
            { value: 'naik', label: '⬆️ Naik' },
          ]}
        />
      </div>
      {p.goal !== 'jaga' && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Kecepatan</label>
            <Segmented
              full
              size="sm"
              value={p.pace}
              onChange={(v) => set({ pace: v })}
              options={[
                { value: 0.25, label: '0,25' },
                { value: 0.5, label: '0,5' },
                { value: 0.75, label: '0,75' },
              ]}
            />
            <p className="muted mt-1 text-[11px]">kg per minggu · 0,5 paling disarankan</p>
          </div>
          <div>
            <label className="label">Berat target</label>
            <Stepper value={p.targetWeight ?? (p.goal === 'turun' ? Math.round(p.weight - 5) : Math.round(p.weight + 3))} onChange={(v) => set({ targetWeight: v })} min={30} max={250} step={0.5} digits={1} suffix="kg" />
          </div>
        </div>
      )}
    </div>
  )
}

function Summary({ p }: { p: Profile }) {
  const k = kcalTarget(p)
  const m = macroTargets(k, p.goal)
  return (
    <div className="grid grid-cols-2 gap-2">
      <SumBox icon={<Flame className="size-4" />} tone="from-rose-400 to-rose-600" label="Target kalori" value={`${fmt(k)} kkal`} />
      <SumBox icon={<Droplet className="size-4" />} tone="from-sky-400 to-blue-600" label="Target minum" value={`${fmt(waterTarget(p) / 1000, 1)} L`} />
      <SumBox icon={<HeartPulse className="size-4" />} tone="from-amber-400 to-orange-500" label="BMR · TDEE" value={`${fmt(bmr(p))} · ${fmt(tdee(p))}`} />
      <SumBox icon={<Scale className="size-4" />} tone="from-emerald-400 to-teal-600" label="Protein · Karbo · Lemak" value={`${m.p} · ${m.c} · ${m.f} g`} />
    </div>
  )
}
function SumBox({ icon, tone, label, value }: { icon: React.ReactNode; tone: string; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-rose-950/[0.04] p-3 dark:bg-white/5">
      <div className="flex items-center gap-2">
        <span className={cx('grid size-7 place-items-center rounded-lg bg-gradient-to-br text-white', tone)}>{icon}</span>
        <span className="muted text-[11px] font-bold">{label}</span>
      </div>
      <div className="mt-1.5 text-[15px] font-extrabold tabular-nums">{value}</div>
    </div>
  )
}

export function Onboarding() {
  const [step, setStep] = useState(0)
  const [p, setP] = useState<Profile>(DEFAULT)
  const set = (x: Partial<Profile>) => setP((o) => ({ ...o, ...x }))
  const finish = () => {
    setState((s) => ({ ...s, profile: p, weights: s.weights.length ? s.weights : [{ d: iso(), kg: p.weight }] }))
  }
  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-gradient-to-br from-rose-300/50 via-orange-200/40 to-amber-200/30 blur-3xl dark:from-rose-700/30 dark:via-orange-900/20 dark:to-transparent" />
      <div className="relative mx-auto flex min-h-dvh max-w-md flex-col px-5 py-8">
        <div className="flex items-center gap-2.5">
          <img src="/favicon.svg" alt="" className="size-10 rounded-xl shadow-lift" />
          <span className="text-lg font-extrabold">
            Sehat <span className="text-rose-600 dark:text-rose-400">Harian</span>
          </span>
        </div>
        {step === 0 && (
          <div className="mt-10 animate-fade-up">
            <h1 className="text-4xl leading-tight font-extrabold tracking-tight text-balance">Badan sehat dimulai dari catatan kecil tiap hari.</h1>
            <p className="muted mt-3 text-[15px]">Hitung kalori makanan Indonesia, ingatkan minum, pantau berat badan, dan olahraga di rumah dengan pemandu suara.</p>
            <div className="mt-6 grid grid-cols-2 gap-2 text-sm font-bold">
              {['🍛 180+ makanan lokal', '💧 Target minum pribadi', '⚖️ Grafik berat & IMT', '🏃 9 latihan + timer suara'].map((x) => (
                <div key={x} className="card px-3 py-2.5">
                  {x}
                </div>
              ))}
            </div>
            <div className="card mt-6 grid grid-cols-1 gap-4 p-5">
              <div>
                <label className="label">Nama panggilan (opsional)</label>
                <input className="input" value={p.name} onChange={(e) => set({ name: e.target.value })} placeholder="mis. Rina" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Jenis kelamin</label>
                  <Segmented
                    full
                    value={p.sex}
                    onChange={(v) => set({ sex: v })}
                    options={[
                      { value: 'P', label: 'Perempuan' },
                      { value: 'L', label: 'Laki-laki' },
                    ]}
                    size="sm"
                  />
                </div>
                <div>
                  <label className="label">Umur</label>
                  <Stepper value={p.age} onChange={(v) => set({ age: v })} min={13} max={100} suffix="th" />
                </div>
              </div>
            </div>
          </div>
        )}
        {step === 1 && (
          <div className="mt-10 animate-fade-up">
            <p className="text-sm font-bold text-rose-600 dark:text-rose-400">Langkah 2 dari 3</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Ukuran tubuh kamu</h1>
            <p className="muted mt-2 text-sm">Dipakai untuk menghitung kebutuhan kalori & minum. Tersimpan hanya di HP ini.</p>
            <div className="card mt-6 p-5">
              <BodyFields p={p} set={set} />
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="mt-10 animate-fade-up">
            <p className="text-sm font-bold text-rose-600 dark:text-rose-400">Langkah 3 dari 3</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Aktivitas & tujuan</h1>
            <div className="card mt-6 grid grid-cols-1 gap-5 p-5">
              <GoalFields p={p} set={set} />
              <Summary p={p} />
            </div>
          </div>
        )}
        <div className="mt-auto flex gap-2 pt-8">
          {step > 0 && (
            <button className="btn-ghost px-5 py-3.5" onClick={() => setStep(step - 1)}>
              <ArrowLeft className="size-4" />
            </button>
          )}
          <button className="btn-primary flex-1 py-3.5 text-base" onClick={() => (step < 2 ? setStep(step + 1) : finish())}>
            {step < 2 ? 'Lanjut' : 'Mulai hidup sehat'} <ArrowRight className="size-4" />
          </button>
        </div>
        <div className="mt-4 flex justify-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className={cx('h-1.5 rounded-full transition-all', i === step ? 'w-6 bg-rose-500' : 'w-1.5 bg-rose-950/15 dark:bg-white/20')} />
          ))}
        </div>
        <MadeBy className="mt-6" />
      </div>
    </div>
  )
}

export function ProfileModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const profile = useStore((s) => s.profile)!
  const settings = useStore((s) => s.settings)
  const [tab, setTab] = useState<'profil' | 'target' | 'app'>('profil')
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState('')
  const set = (x: Partial<Profile>) => setState((s) => ({ ...s, profile: { ...s.profile!, ...x } }))
  const setS = (x: Partial<State['settings']>) => setState((s) => ({ ...s, settings: { ...s.settings, ...x } }))
  if (!profile) return null
  const autoK = kcalTarget({ ...profile, kcalOverride: undefined })
  const autoW = waterTarget({ ...profile, waterOverride: undefined })

  return (
    <Modal open={open} onClose={onClose} title="Profil & pengaturan">
      <Segmented
        full
        value={tab}
        onChange={setTab}
        options={[
          { value: 'profil', label: 'Profil' },
          { value: 'target', label: 'Target' },
          { value: 'app', label: 'Aplikasi & data' },
        ]}
      />
      <div className="mt-5">
        {tab === 'profil' && (
          <div className="grid gap-4">
            <div className="grid grid-cols-[1fr_auto] gap-3">
              <div>
                <label className="label">Nama</label>
                <input className="input" value={profile.name} onChange={(e) => set({ name: e.target.value })} placeholder="Nama panggilan" />
              </div>
              <div>
                <label className="label">Umur</label>
                <div className="w-36">
                  <Stepper value={profile.age} onChange={(v) => set({ age: v })} min={13} max={100} suffix="th" />
                </div>
              </div>
            </div>
            <div>
              <label className="label">Jenis kelamin</label>
              <Segmented
                full
                value={profile.sex}
                onChange={(v) => set({ sex: v })}
                options={[
                  { value: 'P', label: 'Perempuan' },
                  { value: 'L', label: 'Laki-laki' },
                ]}
              />
            </div>
            <BodyFields p={profile} set={set} />
            <p className="muted -mt-2 text-xs">Berat di sini dipakai bila belum ada catatan berat. Catat berat harian di tab Progres.</p>
            <GoalFields p={profile} set={set} />
          </div>
        )}
        {tab === 'target' && (
          <div className="grid gap-5">
            <Summary p={profile} />
            <div>
              <div className="flex items-center justify-between">
                <label className="label mb-0">Target kalori harian</label>
                {profile.kcalOverride ? (
                  <button className="text-xs font-bold text-rose-600" onClick={() => set({ kcalOverride: undefined })}>
                    Pakai otomatis ({fmt(autoK)})
                  </button>
                ) : (
                  <span className="text-xs font-bold text-stone-400">Otomatis</span>
                )}
              </div>
              <div className="mt-1.5">
                <Stepper value={profile.kcalOverride ?? autoK} onChange={(v) => set({ kcalOverride: v })} min={1000} max={6000} step={50} suffix="kkal" />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label className="label mb-0">Target minum harian</label>
                {profile.waterOverride ? (
                  <button className="text-xs font-bold text-rose-600" onClick={() => set({ waterOverride: undefined })}>
                    Pakai otomatis ({fmt(autoW)} ml)
                  </button>
                ) : (
                  <span className="text-xs font-bold text-stone-400">Otomatis</span>
                )}
              </div>
              <div className="mt-1.5">
                <Stepper value={profile.waterOverride ?? autoW} onChange={(v) => set({ waterOverride: v })} min={1000} max={6000} step={50} suffix="ml" />
              </div>
            </div>
            <p className="muted text-xs leading-relaxed">
              Kalori dihitung dengan rumus Mifflin-St Jeor × tingkat aktivitas, lalu dikurangi/ditambah sesuai kecepatan target (1 kg lemak ≈ 7.700 kkal). Batas bawah aman 1.200 kkal (perempuan) / 1.500 kkal (laki-laki). Ini perkiraan umum — konsultasikan ke tenaga kesehatan untuk kondisi khusus.
            </p>
          </div>
        )}
        {tab === 'app' && (
          <div className="grid gap-5">
            <div className="grid gap-4">
              <Toggle checked={settings.voice} onChange={(v) => setS({ voice: v })} label="Pemandu suara olahraga" desc="Aba-aba bahasa Indonesia saat latihan" />
              <Toggle checked={settings.sound} onChange={(v) => setS({ sound: v })} label="Bunyi bip" desc="Hitung mundur & pergantian gerakan" />
            </div>
            <div className="rounded-2xl bg-rose-950/[0.04] p-4 dark:bg-white/5">
              <div className="font-extrabold">Cadangan data</div>
              <p className="muted mt-1 text-xs">Semua catatan tersimpan di perangkat ini saja. Unduh cadangan untuk pindah HP.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  className="btn-primary"
                  onClick={() => {
                    const blob = new Blob([JSON.stringify({ app: 'sehat-harian', version: 1, data: getState() }, null, 2)], { type: 'application/json' })
                    const a = document.createElement('a')
                    a.href = URL.createObjectURL(blob)
                    a.download = `sehat-harian-${iso()}.json`
                    a.click()
                    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
                  }}
                >
                  <Download className="size-4" /> Unduh
                </button>
                <button className="btn-ghost" onClick={() => fileRef.current?.click()}>
                  <Upload className="size-4" /> Pulihkan
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0]
                    e.target.value = ''
                    if (!f) return
                    try {
                      const j = JSON.parse(await f.text())
                      const data = (j.data ?? j) as State
                      if (!data || typeof data !== 'object' || !('days' in data)) throw new Error()
                      if (!confirm('Ganti semua data sekarang dengan isi cadangan?')) return
                      replaceState(data)
                      setMsg('Data berhasil dipulihkan ✓')
                    } catch {
                      setMsg('File cadangan tidak valid.')
                    }
                  }}
                />
              </div>
              {msg && <p className="mt-2 text-sm font-bold text-rose-600 dark:text-rose-400">{msg}</p>}
            </div>
            <button
              className="btn bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-300"
              onClick={() => {
                if (!confirm('Hapus SEMUA data (profil, catatan makan, minum, berat, olahraga)?')) return
                localStorage.removeItem('sh-state-v1')
                location.reload()
              }}
            >
              <Trash2 className="size-4" /> Hapus semua data
            </button>
          </div>
        )}
      </div>
    </Modal>
  )
}
