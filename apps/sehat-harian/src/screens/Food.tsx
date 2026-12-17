import { useMemo, useState } from 'react'
import { Check, Clock, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react'
import { FOOD_CATS, FOODS, type Food as FoodItem } from '../data/foods'
import { cx, Modal, Segmented, SectionTitle, Stepper } from '../components/ui'
import { fmt, getState, kcalTarget, MEALS, setState, timeOf, totals, uid, updateDay, useStore, type FoodLog, type Meal } from '../lib/store'

export function currentMeal(): Meal {
  const h = new Date().getHours()
  if (h < 10) return 'pagi'
  if (h < 15) return 'siang'
  if (h < 18) return 'camilan'
  return 'malam'
}

function addFood(date: string, food: FoodItem, qty: number, meal: Meal) {
  const log: FoodLog = {
    id: uid(),
    foodId: food.id,
    name: food.name,
    portion: food.portion,
    qty,
    kcal: Math.round(food.kcal * qty),
    p: +(food.p * qty).toFixed(1),
    c: +(food.c * qty).toFixed(1),
    f: +(food.f * qty).toFixed(1),
    meal,
    t: Date.now(),
  }
  updateDay(date, (d) => ({ ...d, food: [...d.food, log] }))
  setState((s) => ({ ...s, recent: [food.id, ...s.recent.filter((x) => x !== food.id)].slice(0, 30) }))
}

const QTY = [0.5, 1, 1.5, 2, 3]

export function AddFoodModal({ open, onClose, date, meal: initialMeal }: { open: boolean; onClose: () => void; date: string; meal?: Meal }) {
  const custom = useStore((s) => s.customFoods)
  const favs = useStore((s) => s.favs)
  const recent = useStore((s) => s.recent)
  const [meal, setMeal] = useState<Meal>(initialMeal ?? currentMeal())
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<string>('Terakhir')
  const [picked, setPicked] = useState<FoodItem | null>(null)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState<string[]>([])
  const [creating, setCreating] = useState(false)

  const all = useMemo(() => [...custom, ...FOODS], [custom])
  const byId = useMemo(() => new Map(all.map((f) => [f.id, f])), [all])
  const list = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (term) {
      const words = term.split(/\s+/)
      return all.filter((f) => words.every((w) => `${f.name} ${f.cat}`.toLowerCase().includes(w))).slice(0, 80)
    }
    if (cat === 'Terakhir') return recent.map((id) => byId.get(id)).filter(Boolean) as FoodItem[]
    if (cat === 'Favorit') return favs.map((id) => byId.get(id)).filter(Boolean) as FoodItem[]
    if (cat === 'Buatan saya') return custom
    return all.filter((f) => f.cat === cat)
  }, [q, cat, all, recent, favs, custom, byId])

  const reset = () => {
    setPicked(null)
    setQty(1)
  }
  const close = () => {
    reset()
    setQ('')
    setAdded([])
    onClose()
  }

  return (
    <Modal open={open} onClose={close} title="Tambah makanan" wide>
      <div className="grid gap-3">
        <Segmented full size="sm" value={meal} onChange={setMeal} options={MEALS.map((m) => ({ value: m.id, label: `${m.emoji} ${m.name}` }))} />
        {picked ? (
          <div className="animate-fade-up">
            <button onClick={reset} className="mb-3 text-sm font-bold text-rose-600 dark:text-rose-400">
              ← Kembali ke daftar
            </button>
            <div className="rounded-3xl bg-gradient-to-br from-rose-50 to-orange-50 p-5 dark:from-rose-500/10 dark:to-orange-500/5">
              <div className="text-xs font-bold text-stone-500 dark:text-rose-100/60">{picked.cat}</div>
              <div className="text-xl font-extrabold">{picked.name}</div>
              <div className="muted text-sm">{picked.portion}</div>
              <div className="mt-4 flex items-end gap-2">
                <div className="text-5xl font-extrabold tracking-tight tabular-nums">{fmt(picked.kcal * qty)}</div>
                <div className="pb-1.5 font-bold text-stone-500">kkal</div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <Macro label="Protein" v={picked.p * qty} tone="bg-sky-500" />
                <Macro label="Karbo" v={picked.c * qty} tone="bg-amber-500" />
                <Macro label="Lemak" v={picked.f * qty} tone="bg-violet-500" />
              </div>
            </div>
            <label className="label mt-4">Jumlah porsi</label>
            <div className="flex flex-wrap items-center gap-2">
              {QTY.map((x) => (
                <button key={x} onClick={() => setQty(x)} className={cx('rounded-xl px-3.5 py-2 text-sm font-bold transition', qty === x ? 'bg-rose-600 text-white' : 'bg-rose-950/[0.05] hover:bg-rose-950/10 dark:bg-white/5')}>
                  {String(x).replace('.', ',')}×
                </button>
              ))}
              <div className="w-36">
                <Stepper value={qty} onChange={setQty} step={0.25} min={0.25} max={20} digits={2} suffix="×" />
              </div>
            </div>
            <button
              className="btn-primary mt-5 w-full py-3.5 text-base"
              onClick={() => {
                addFood(date, picked, qty, meal)
                setAdded((a) => [...a, picked.id])
                reset()
              }}
            >
              <Plus className="size-5" /> Tambahkan ke {MEALS.find((m) => m.id === meal)!.name.toLowerCase()}
            </button>
          </div>
        ) : creating ? (
          <CustomFoodForm
            onDone={(f) => {
              setCreating(false)
              if (f) setPicked(f)
            }}
          />
        ) : (
          <>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-stone-400" />
              <input autoFocus className="input h-12 pl-11" placeholder="Cari: nasi goreng, tempe, kopi susu…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            {!q && (
              <div className="no-scrollbar -mx-6 flex gap-1.5 overflow-x-auto px-6 pb-1">
                {['Terakhir', 'Favorit', 'Buatan saya', ...FOOD_CATS].map((c) => (
                  <button key={c} onClick={() => setCat(c)} className={cx('shrink-0 rounded-xl px-3 py-1.5 text-[13px] font-bold whitespace-nowrap transition', cat === c ? 'bg-rose-600 text-white' : 'bg-rose-950/[0.05] text-stone-600 hover:bg-rose-950/10 dark:bg-white/5 dark:text-rose-100/70')}>
                    {c}
                  </button>
                ))}
              </div>
            )}
            <div className="grid max-h-[46dvh] gap-1.5 overflow-y-auto pr-1">
              {list.length === 0 && (
                <div className="muted py-10 text-center text-sm">
                  {cat === 'Terakhir' && !q ? 'Belum ada riwayat. Cari atau pilih kategori di atas.' : cat === 'Favorit' && !q ? 'Ketuk ☆ pada makanan untuk menyimpannya di sini.' : 'Tidak ditemukan. Tambahkan makanan sendiri di bawah.'}
                </div>
              )}
              {list.map((f) => (
                <FoodRow key={f.id} f={f} fav={favs.includes(f.id)} added={added.includes(f.id)} onPick={() => setPicked(f)} onQuick={() => {
                  addFood(date, f, 1, meal)
                  setAdded((a) => [...a, f.id])
                }} />
              ))}
            </div>
            <button className="btn-soft w-full" onClick={() => setCreating(true)}>
              <Pencil className="size-4" /> Buat makanan sendiri
            </button>
          </>
        )}
        {added.length > 0 && !picked && (
          <div className="flex items-center justify-between rounded-2xl bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
            <span>
              <Check className="mr-1 inline size-4" /> {added.length} makanan ditambahkan
            </span>
            <button className="underline" onClick={close}>
              Selesai
            </button>
          </div>
        )}
      </div>
    </Modal>
  )
}

function Macro({ label, v, tone }: { label: string; v: number; tone: string }) {
  return (
    <div className="rounded-2xl bg-white/70 p-2.5 dark:bg-white/5">
      <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-stone-500 dark:text-rose-100/60">
        <span className={cx('size-2 rounded-full', tone)} />
        {label}
      </div>
      <div className="text-lg font-extrabold tabular-nums">{fmt(v, 1)} g</div>
    </div>
  )
}

function FoodRow({ f, fav, added, onPick, onQuick }: { f: FoodItem; fav: boolean; added: boolean; onPick: () => void; onQuick: () => void }) {
  return (
    <div className="group flex items-center gap-2 rounded-2xl border border-transparent px-2 py-1.5 transition hover:border-rose-950/[0.06] hover:bg-rose-50/60 dark:hover:border-white/5 dark:hover:bg-white/[0.03]">
      <button
        className="grid size-8 shrink-0 place-items-center rounded-lg text-stone-300 hover:text-amber-500 dark:text-white/20"
        onClick={() => setState((s) => ({ ...s, favs: fav ? s.favs.filter((x) => x !== f.id) : [f.id, ...s.favs] }))}
        aria-label={fav ? 'Hapus favorit' : 'Jadikan favorit'}
      >
        <Star className={cx('size-4', fav && 'fill-amber-400 text-amber-400')} />
      </button>
      <button onClick={onPick} className="min-w-0 flex-1 text-left">
        <div className="truncate text-[15px] font-bold">{f.name}</div>
        <div className="muted truncate text-xs">
          {f.portion} · P {f.p} · K {f.c} · L {f.f}
        </div>
      </button>
      <div className="text-right">
        <div className="text-sm font-extrabold tabular-nums">{fmt(f.kcal)}</div>
        <div className="text-[10px] font-bold text-stone-400">kkal</div>
      </div>
      <button onClick={onQuick} className={cx('grid size-9 shrink-0 place-items-center rounded-xl transition', added ? 'bg-emerald-500 text-white' : 'bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-500/15 dark:text-rose-300')} aria-label="Tambah 1 porsi">
        {added ? <Check className="size-4" /> : <Plus className="size-4" />}
      </button>
    </div>
  )
}

function CustomFoodForm({ onDone }: { onDone: (f?: FoodItem) => void }) {
  const [v, setV] = useState({ name: '', portion: '1 porsi', kcal: 0, p: 0, c: 0, f: 0 })
  const set = (x: Partial<typeof v>) => setV((o) => ({ ...o, ...x }))
  const estimate = Math.round(v.p * 4 + v.c * 4 + v.f * 9)
  return (
    <form
      className="grid animate-fade-up gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (!v.name.trim()) return
        const food: FoodItem = { id: `custom:${uid()}`, name: v.name.trim(), portion: v.portion.trim() || '1 porsi', kcal: v.kcal || estimate, p: v.p, c: v.c, f: v.f, cat: 'Buatan saya', custom: true }
        setState((s) => ({ ...s, customFoods: [food, ...s.customFoods] }))
        onDone(food)
      }}
    >
      <button type="button" onClick={() => onDone()} className="w-fit text-sm font-bold text-rose-600 dark:text-rose-400">
        ← Batal
      </button>
      <div className="grid grid-cols-[1fr_140px] gap-3">
        <div>
          <label className="label">Nama makanan</label>
          <input autoFocus className="input" value={v.name} onChange={(e) => set({ name: e.target.value })} placeholder="mis. Nasi bakar ibu" />
        </div>
        <div>
          <label className="label">Porsi</label>
          <input className="input" value={v.portion} onChange={(e) => set({ portion: e.target.value })} />
        </div>
      </div>
      <div>
        <label className="label">Kalori (kkal)</label>
        <Stepper value={v.kcal} onChange={(x) => set({ kcal: x })} step={10} max={5000} suffix="kkal" />
        {!v.kcal && estimate > 0 && <p className="muted mt-1 text-xs">Kosongkan untuk pakai perkiraan dari makro: {estimate} kkal</p>}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            ['p', 'Protein'],
            ['c', 'Karbo'],
            ['f', 'Lemak'],
          ] as const
        ).map(([k, l]) => (
          <div key={k}>
            <label className="label">{l} (g)</label>
            <input type="number" inputMode="decimal" min={0} className="input text-center" value={v[k] || ''} onChange={(e) => set({ [k]: Math.max(0, Number(e.target.value)) })} placeholder="0" />
          </div>
        ))}
      </div>
      <p className="muted text-xs">Lihat label "Informasi Nilai Gizi" di kemasan untuk angka yang tepat.</p>
      <button className="btn-primary py-3" disabled={!v.name.trim() || (!v.kcal && !estimate)}>
        Simpan & pilih
      </button>
    </form>
  )
}

export function MealCard({ date, meal, onAdd, target }: { date: string; meal: (typeof MEALS)[number]; onAdd: () => void; target: number }) {
  const day = useStore((s) => s.days[date])
  const items = (day?.food ?? []).filter((f) => f.meal === meal.id)
  const kcal = items.reduce((a, b) => a + b.kcal, 0)
  const goal = Math.round((target * meal.share) / 10) * 10
  return (
    <div className="card p-4">
      <div className="flex items-center gap-3">
        <div className="grid size-11 place-items-center rounded-2xl bg-rose-50 text-xl dark:bg-white/5">{meal.emoji}</div>
        <div className="min-w-0 flex-1">
          <div className="font-extrabold">{meal.name}</div>
          <div className="muted text-xs tabular-nums">
            {fmt(kcal)} / ±{fmt(goal)} kkal
          </div>
        </div>
        <button onClick={onAdd} className="grid size-10 place-items-center rounded-2xl bg-rose-600 text-white shadow-[0_6px_14px_-6px_rgb(225_29_72/0.8)] transition hover:bg-rose-500 active:scale-95" aria-label={`Tambah ${meal.name}`}>
          <Plus className="size-5" />
        </button>
      </div>
      {items.length > 0 && (
        <div className="mt-3 divide-y divide-rose-950/[0.05] border-t border-rose-950/[0.05] dark:divide-white/5 dark:border-white/5">
          {items.map((x) => (
            <div key={x.id} className="group flex items-center gap-2 py-2">
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold">{x.name}</div>
                <div className="muted truncate text-[11px]">
                  {x.qty !== 1 && `${String(x.qty).replace('.', ',')}× `}
                  {x.portion} · {timeOf(x.t)}
                </div>
              </div>
              <span className="text-sm font-extrabold tabular-nums">{fmt(x.kcal)}</span>
              <button
                onClick={() => updateDay(date, (d) => ({ ...d, food: d.food.filter((f) => f.id !== x.id) }))}
                className="grid size-8 place-items-center rounded-lg text-stone-300 transition hover:bg-red-50 hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100 dark:text-white/30 dark:hover:bg-red-500/10"
                aria-label={`Hapus ${x.name}`}
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Food({ date }: { date: string }) {
  const profile = useStore((s) => s.profile)!
  const day = useStore((s) => s.days[date])
  const recent = useStore((s) => s.recent)
  const [open, setOpen] = useState<Meal | null>(null)
  const t = totals(day)
  const target = kcalTarget(profile)
  const byMeal = MEALS.map((m) => ({ ...m, kcal: (day?.food ?? []).filter((f) => f.meal === m.id).reduce((a, b) => a + b.kcal, 0) }))
  const quick = recent.slice(0, 6).map((id) => [...getState().customFoods, ...FOODS].find((f) => f.id === id)).filter(Boolean) as FoodItem[]

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="grid content-start gap-3">
        <SectionTitle
          action={
            <button className="btn-primary" onClick={() => setOpen(currentMeal())}>
              <Plus className="size-4" /> Tambah makanan
            </button>
          }
        >
          Catatan makan
        </SectionTitle>
        {MEALS.map((m) => (
          <MealCard key={m.id} date={date} meal={m} target={target} onAdd={() => setOpen(m.id)} />
        ))}
      </div>
      <aside className="grid content-start gap-4">
        <div className="card p-5">
          <div className="muted text-xs font-bold">Total hari ini</div>
          <div className="mt-1 flex items-end gap-2">
            <span className="text-4xl font-extrabold tracking-tight tabular-nums">{fmt(t.kcal)}</span>
            <span className="pb-1 font-bold text-stone-400">/ {fmt(target)} kkal</span>
          </div>
          <div className="mt-4 flex h-3 gap-0.5 overflow-hidden rounded-full bg-rose-950/[0.06] dark:bg-white/10">
            {byMeal.map((m, i) =>
              m.kcal > 0 ? <div key={m.id} title={`${m.name}: ${m.kcal} kkal`} className={cx('h-full', ['bg-amber-400', 'bg-rose-500', 'bg-indigo-500', 'bg-teal-500'][i])} style={{ width: `${Math.min(100, (m.kcal / Math.max(target, t.kcal)) * 100)}%` }} /> : null,
            )}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
            {byMeal.map((m, i) => (
              <div key={m.id} className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-semibold">
                  <span className={cx('size-2 rounded-full', ['bg-amber-400', 'bg-rose-500', 'bg-indigo-500', 'bg-teal-500'][i])} />
                  {m.name}
                </span>
                <span className="font-bold tabular-nums">{fmt(m.kcal)}</span>
              </div>
            ))}
          </div>
        </div>
        {quick.length > 0 && (
          <div className="card p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-extrabold">
              <Clock className="size-4 text-rose-500" /> Tambah cepat
            </div>
            <div className="grid gap-1.5">
              {quick.map((f) => (
                <button key={f.id} onClick={() => addFood(date, f, 1, currentMeal())} className="flex items-center justify-between gap-2 rounded-xl bg-rose-950/[0.03] px-3 py-2 text-left text-sm transition hover:bg-rose-50 dark:bg-white/5 dark:hover:bg-white/10">
                  <span className="min-w-0">
                    <span className="block truncate font-bold">{f.name}</span>
                    <span className="muted block truncate text-[11px]">{f.portion}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 font-extrabold tabular-nums">
                    {f.kcal} <Plus className="size-3.5 text-rose-500" />
                  </span>
                </button>
              ))}
            </div>
            <p className="muted mt-2 text-[11px]">Masuk ke waktu makan sekarang ({MEALS.find((m) => m.id === currentMeal())!.name.toLowerCase()}).</p>
          </div>
        )}
        <div className="card p-5 text-sm">
          <div className="font-extrabold">💡 Isi Piringku</div>
          <p className="muted mt-1 text-xs leading-relaxed">Panduan Kemenkes: setengah piring sayur & buah, seperempat makanan pokok, seperempat lauk pauk. Batasi gula 4 sdm, garam 1 sdt, dan minyak 5 sdm per hari.</p>
        </div>
      </aside>
      {open && <AddFoodModal open onClose={() => setOpen(null)} date={date} meal={open} />}
    </div>
  )
}
