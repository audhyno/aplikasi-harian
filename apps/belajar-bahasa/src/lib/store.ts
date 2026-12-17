import { useSyncExternalStore } from 'react'
import { EN } from '../data/en'
import { JA } from '../data/ja'
import { KO } from '../data/ko'
import type { Card, Deck, Lang, LangId } from '../data/types'

export const LANGS: Record<LangId, Lang> = { en: EN, ja: JA, ko: KO }

export interface Srs {
  ease: number
  interval: number // days
  due: number // day number
  reps: number
  lapses: number
  seen: number
}

export interface Settings {
  dailyGoal: number
  newPerDay: number
  autoSpeak: boolean
  showRoman: boolean
  rate: number
}

export interface State {
  lang: LangId
  srs: Record<string, Srs>
  xp: Record<string, number> // iso date -> xp
  newSeen: Record<string, number> // `${iso}:${lang}` -> count of new cards introduced
  custom: Record<LangId, Card[]>
  settings: Settings
  bestMatch: Partial<Record<LangId, number>>
  quizzes: number
}

const KEY = 'bb-state-v1'

const initial: State = {
  lang: 'en',
  srs: {},
  xp: {},
  newSeen: {},
  custom: { en: [], ja: [], ko: [] },
  settings: { dailyGoal: 50, newPerDay: 10, autoSpeak: true, showRoman: true, rate: 0.9 },
  bestMatch: {},
  quizzes: 0,
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return initial
    const s = JSON.parse(raw)
    return { ...initial, ...s, settings: { ...initial.settings, ...s.settings }, custom: { ...initial.custom, ...s.custom } }
  } catch {
    return initial
  }
}

let state = load()
const listeners = new Set<() => void>()

export function getState() {
  return state
}
export function setState(fn: (s: State) => State) {
  state = fn(state)
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage full */
  }
  listeners.forEach((l) => l())
}
export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => sel(state),
  )
}
export function replaceState(s: State) {
  setState(() => ({ ...initial, ...s, settings: { ...initial.settings, ...s.settings }, custom: { ...initial.custom, ...s.custom } }))
}

/* ---------- dates ---------- */
export function today() {
  const t = new Date()
  return Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 86400000)
}
export function isoOf(day: number) {
  return new Date(day * 86400000).toISOString().slice(0, 10)
}

/* ---------- decks ---------- */
export function decksOf(lang: LangId, custom: Card[]): Deck[] {
  const base = LANGS[lang].decks
  return custom.length ? [...base, { id: 'saya', name: 'Kartu Saya', emoji: '⭐', cards: custom }] : base
}
export function allCards(lang: LangId, custom: Card[]) {
  return decksOf(lang, custom).flatMap((d) => d.cards)
}

/* ---------- XP & streak ---------- */
export function addXp(n: number) {
  const k = isoOf(today())
  setState((s) => ({ ...s, xp: { ...s.xp, [k]: (s.xp[k] ?? 0) + n } }))
}
export function streakOf(xp: Record<string, number>) {
  let d = today()
  if (!xp[isoOf(d)]) d-- // today not done yet: streak still alive if yesterday counted
  let n = 0
  while (xp[isoOf(d)]) {
    n++
    d--
  }
  return n
}

/* ---------- SRS (SM-2 inspired) ---------- */
export type Grade = 0 | 1 | 2 | 3 // lupa, sulit, bisa, mudah

export function review(prev: Srs | undefined, g: Grade): Srs {
  const t = today()
  const s: Srs = prev ? { ...prev } : { ease: 2.5, interval: 0, due: t, reps: 0, lapses: 0, seen: 0 }
  s.seen++
  if (g === 0) {
    s.reps = 0
    s.lapses++
    s.interval = 0
    s.ease = Math.max(1.3, s.ease - 0.2)
  } else {
    if (g === 1) {
      s.interval = Math.max(1, Math.round(s.interval * 1.2))
      s.ease = Math.max(1.3, s.ease - 0.15)
    } else {
      const base = s.reps === 0 ? 1 : s.reps === 1 ? 3 : Math.round(s.interval * s.ease)
      s.interval = g === 3 ? Math.max(base + 1, Math.round(base * 1.3)) : base
      if (g === 3) s.ease += 0.15
    }
    s.reps++
  }
  s.due = t + s.interval
  return s
}

export function intervalLabel(prev: Srs | undefined, g: Grade) {
  const n = review(prev, g).interval
  if (n === 0) return '< 1 mnt'
  if (n < 30) return `${n} hr`
  if (n < 365) return `${Math.round(n / 30)} bln`
  return `${(n / 365).toFixed(1)} thn`
}

export function mastery(srs: Srs | undefined): 0 | 1 | 2 | 3 {
  if (!srs) return 0 // baru
  if (srs.interval >= 21) return 3 // hafal
  if (srs.interval >= 3) return 2 // kenal
  return 1 // belajar
}

export function dueCards(cards: Card[], srs: Record<string, Srs>) {
  const t = today()
  return cards.filter((c) => srs[c.id] && srs[c.id].due <= t)
}
export function newCards(cards: Card[], srs: Record<string, Srs>) {
  return cards.filter((c) => !srs[c.id])
}

export function shuffle<T>(a: T[]): T[] {
  const r = a.slice()
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}
