import { useSyncExternalStore } from 'react'
import type { Food } from '../data/foods'

export type Meal = 'pagi' | 'siang' | 'malam' | 'camilan'
export const MEALS: { id: Meal; name: string; emoji: string; share: number }[] = [
  { id: 'pagi', name: 'Sarapan', emoji: '🌅', share: 0.25 },
  { id: 'siang', name: 'Makan siang', emoji: '☀️', share: 0.35 },
  { id: 'malam', name: 'Makan malam', emoji: '🌙', share: 0.3 },
  { id: 'camilan', name: 'Camilan', emoji: '🍪', share: 0.1 },
]

export interface FoodLog {
  id: string
  foodId: string
  name: string
  portion: string
  qty: number
  kcal: number
  p: number
  c: number
  f: number
  meal: Meal
  t: number
}
export interface WaterLog {
  ml: number
  t: number
}
export interface WorkoutLog {
  id: string
  name: string
  emoji: string
  minutes: number
  kcal: number
  t: number
}
export interface Day {
  food: FoodLog[]
  water: WaterLog[]
  workouts: WorkoutLog[]
}
export interface WeightLog {
  d: string
  kg: number
  waist?: number
}
export type Sex = 'L' | 'P'
export type Goal = 'turun' | 'jaga' | 'naik'
export interface Profile {
  name: string
  sex: Sex
  age: number
  height: number
  weight: number
  activity: number
  goal: Goal
  pace: number // kg per week
  targetWeight?: number
  kcalOverride?: number
  waterOverride?: number
}
export interface Settings {
  voice: boolean
  sound: boolean
  reminder: boolean
  reminderEvery: number // minutes
  cups: number[]
}
export interface State {
  profile: Profile | null
  days: Record<string, Day>
  weights: WeightLog[]
  customFoods: Food[]
  favs: string[]
  recent: string[]
  settings: Settings
}

const KEY = 'sh-state-v1'
const initial: State = {
  profile: null,
  days: {},
  weights: [],
  customFoods: [],
  favs: [],
  recent: [],
  settings: { voice: true, sound: true, reminder: false, reminderEvery: 90, cups: [150, 250, 350, 600] },
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return initial
    const s = JSON.parse(raw)
    return { ...initial, ...s, settings: { ...initial.settings, ...s.settings } }
  } catch {
    return initial
  }
}

let state = load()
const listeners = new Set<() => void>()
export const getState = () => state
export function setState(fn: (s: State) => State) {
  state = fn(state)
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* full */
  }
  listeners.forEach((l) => l())
}
export function replaceState(s: State) {
  setState(() => ({ ...initial, ...s, settings: { ...initial.settings, ...s.settings } }))
}
export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => {
        listeners.delete(cb)
      }
    },
    () => sel(state),
  )
}

/* ---------- dates (local) ---------- */
export function iso(d: Date = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
export function parseIso(s: string) {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export function addDays(s: string, n: number) {
  const d = parseIso(s)
  d.setDate(d.getDate() + n)
  return iso(d)
}
export function lastDays(n: number, end = iso()) {
  return Array.from({ length: n }, (_, i) => addDays(end, i - n + 1))
}
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
export function dayLabel(s: string) {
  const t = iso()
  if (s === t) return 'Hari ini'
  if (s === addDays(t, -1)) return 'Kemarin'
  const d = parseIso(s)
  return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]}`
}
export function shortDate(s: string) {
  const d = parseIso(s)
  return `${d.getDate()} ${BULAN[d.getMonth()]}`
}
export const shortDay = (s: string) => HARI[parseIso(s).getDay()].slice(0, 3)
export const timeOf = (t: number) => new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })

/* ---------- day helpers ---------- */
export const emptyDay = (): Day => ({ food: [], water: [], workouts: [] })
export function updateDay(d: string, fn: (day: Day) => Day) {
  setState((s) => ({ ...s, days: { ...s.days, [d]: fn(s.days[d] ?? emptyDay()) } }))
}
export const uid = () => Math.random().toString(36).slice(2, 10)

export function totals(day: Day | undefined) {
  const t = { kcal: 0, p: 0, c: 0, f: 0, water: 0, burned: 0, minutes: 0 }
  if (!day) return t
  for (const x of day.food) {
    t.kcal += x.kcal
    t.p += x.p
    t.c += x.c
    t.f += x.f
  }
  for (const w of day.water) t.water += w.ml
  for (const w of day.workouts) {
    t.burned += w.kcal
    t.minutes += w.minutes
  }
  return t
}

/* ---------- body math ---------- */
export const ACTIVITY = [
  { v: 1.2, name: 'Jarang gerak', desc: 'Kerja duduk, hampir tidak olahraga' },
  { v: 1.375, name: 'Sedikit aktif', desc: 'Olahraga ringan 1–3×/minggu' },
  { v: 1.55, name: 'Aktif', desc: 'Olahraga 3–5×/minggu' },
  { v: 1.725, name: 'Sangat aktif', desc: 'Olahraga berat 6–7×/minggu' },
  { v: 1.9, name: 'Atlet / kerja fisik', desc: 'Latihan 2×/hari atau kerja berat' },
]

export function bmr(p: Profile, kg = p.weight) {
  // Mifflin-St Jeor
  return Math.round(10 * kg + 6.25 * p.height - 5 * p.age + (p.sex === 'L' ? 5 : -161))
}
export function tdee(p: Profile, kg = p.weight) {
  return Math.round(bmr(p, kg) * p.activity)
}
export function kcalTarget(p: Profile, kg = p.weight) {
  if (p.kcalOverride) return p.kcalOverride
  const t = tdee(p, kg)
  const delta = Math.round((p.pace * 7700) / 7) // kcal per day
  const raw = p.goal === 'turun' ? t - delta : p.goal === 'naik' ? t + delta : t
  const floor = p.sex === 'L' ? 1500 : 1200
  return Math.max(floor, Math.round(raw / 10) * 10)
}
export function waterTarget(p: Profile | null, kg?: number) {
  if (p?.waterOverride) return p.waterOverride
  const w = kg ?? p?.weight ?? 60
  return Math.round((w * 33) / 50) * 50 // ±33 ml/kg, rounded to 50
}
export function macroTargets(kcal: number, goal: Goal = 'jaga') {
  const pShare = goal === 'turun' ? 0.25 : 0.2
  const fShare = 0.3
  const cShare = 1 - pShare - fShare
  return { p: Math.round((kcal * pShare) / 4), c: Math.round((kcal * cShare) / 4), f: Math.round((kcal * fShare) / 9) }
}

export function bmi(kg: number, cm: number) {
  const m = cm / 100
  return kg / (m * m)
}
/** Kategori IMT untuk orang Asia (WHO Asia-Pasifik / Kemenkes) */
export function bmiCat(v: number): { name: string; tone: string; idx: number } {
  if (v < 17) return { name: 'Sangat kurus', tone: 'text-sky-600 dark:text-sky-300', idx: 0 }
  if (v < 18.5) return { name: 'Kurus', tone: 'text-sky-600 dark:text-sky-300', idx: 1 }
  if (v < 23) return { name: 'Normal', tone: 'text-emerald-600 dark:text-emerald-300', idx: 2 }
  if (v < 25) return { name: 'Berat berlebih', tone: 'text-amber-600 dark:text-amber-300', idx: 3 }
  if (v < 30) return { name: 'Obesitas I', tone: 'text-orange-600 dark:text-orange-300', idx: 4 }
  return { name: 'Obesitas II', tone: 'text-red-600 dark:text-red-300', idx: 5 }
}
export function idealRange(cm: number) {
  const m = cm / 100
  return [18.5 * m * m, 22.9 * m * m]
}

export function latestWeight(s: State) {
  const w = [...s.weights].sort((a, b) => a.d.localeCompare(b.d))
  return w.length ? w[w.length - 1].kg : (s.profile?.weight ?? 0)
}

/* ---------- streak: days with any log ---------- */
export function streak(days: Record<string, Day>) {
  const has = (d: string) => {
    const x = days[d]
    return !!x && (x.food.length > 0 || x.water.length > 0 || x.workouts.length > 0)
  }
  let d = iso()
  if (!has(d)) d = addDays(d, -1)
  let n = 0
  while (has(d)) {
    n++
    d = addDays(d, -1)
  }
  return n
}

export const fmt = (n: number, digits = 0) => n.toLocaleString('id-ID', { maximumFractionDigits: digits, minimumFractionDigits: digits })
