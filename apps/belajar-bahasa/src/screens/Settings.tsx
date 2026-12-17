import { Volume2 } from 'lucide-react'
import type { LangId } from '../data/types'
import { cx, Modal, Segmented, Toggle } from '../components/ui'
import { LANGS, setState, useStore, type Settings as S } from '../lib/store'
import { canSpeak, speak } from '../lib/speech'

const SAMPLE: Record<LangId, string> = { en: 'Nice to meet you!', ja: 'はじめまして', ko: '만나서 반가워요' }

export default function Settings({ open, onClose }: { open: boolean; onClose: () => void }) {
  const st = useStore((s) => s.settings)
  const set = (p: Partial<S>) => setState((s) => ({ ...s, settings: { ...s.settings, ...p } }))
  return (
    <Modal open={open} onClose={onClose} title="Pengaturan">
      <div className="grid gap-6">
        <section>
          <div className="label">Target XP harian</div>
          <Segmented
            full
            value={st.dailyGoal}
            onChange={(v) => set({ dailyGoal: v })}
            options={[
              { value: 20, label: 'Santai · 20' },
              { value: 50, label: 'Biasa · 50' },
              { value: 100, label: 'Serius · 100' },
              { value: 200, label: 'Gila · 200' },
            ]}
          />
        </section>
        <section>
          <div className="label">Kartu baru per hari (per bahasa)</div>
          <Segmented full value={st.newPerDay} onChange={(v) => set({ newPerDay: v })} options={[5, 10, 20, 30].map((n) => ({ value: n, label: String(n) }))} />
          <p className="mt-1.5 text-xs text-stone-500 dark:text-teal-100/60">Lebih sedikit = ulangan harian lebih ringan. 10 per hari ≈ 3.600 kata setahun.</p>
        </section>
        <section className="grid gap-4">
          <Toggle checked={st.autoSpeak} onChange={(v) => set({ autoSpeak: v })} label="Ucapkan otomatis" desc="Putar suara saat kartu dibalik" />
          <Toggle checked={st.showRoman} onChange={(v) => set({ showRoman: v })} label="Tampilkan romanisasi" desc="Bantu baca huruf Jepang & Korea (romaji / romaja)" />
        </section>
        <section>
          <div className="flex items-center justify-between">
            <div className="label mb-0">Kecepatan suara</div>
            <span className="text-sm font-extrabold tabular-nums">{st.rate.toFixed(2)}×</span>
          </div>
          <input type="range" min={0.5} max={1.3} step={0.05} value={st.rate} onChange={(e) => set({ rate: Number(e.target.value) })} className="mt-2 w-full" />
          <div className="mt-3 grid grid-cols-3 gap-2">
            {(Object.keys(LANGS) as LangId[]).map((id) => {
              const ok = canSpeak(LANGS[id].tts)
              return (
                <button key={id} onClick={() => speak(SAMPLE[id], LANGS[id].tts)} className={cx('btn-soft flex-col gap-0.5 py-2', !ok && 'opacity-50')}>
                  <span className="flex items-center gap-1.5">
                    <Volume2 className="size-4" /> {LANGS[id].name}
                  </span>
                  <span className="text-[10px] font-semibold opacity-60">{ok ? 'Coba suara' : 'Suara tdk tersedia'}</span>
                </button>
              )
            })}
          </div>
          <p className="mt-2 text-xs text-stone-500 dark:text-teal-100/60">Suara memakai mesin bawaan perangkat. Kalau bahasa Jepang/Korea tidak bersuara, pasang paket suara di pengaturan HP (Text-to-speech).</p>
        </section>
      </div>
    </Modal>
  )
}
