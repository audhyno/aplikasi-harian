import { getState } from './store'

let ctx: AudioContext | null = null
function ac() {
  if (!ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!C) return null
    ctx = new C()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

export function beep(kind: 'tick' | 'go' | 'rest' | 'done' | 'drop' = 'tick') {
  if (!getState().settings.sound) return
  const a = ac()
  if (!a) return
  const seq: [number, number, number][] =
    kind === 'tick' ? [[880, 0, 0.09]] : kind === 'go' ? [[1320, 0, 0.25]] : kind === 'rest' ? [[660, 0, 0.12], [520, 0.14, 0.18]] : kind === 'drop' ? [[900, 0, 0.06], [1400, 0.05, 0.08]] : [[660, 0, 0.12], [880, 0.13, 0.12], [1320, 0.26, 0.3]]
  for (const [f, at, dur] of seq) {
    const o = a.createOscillator()
    const g = a.createGain()
    o.type = kind === 'drop' ? 'sine' : 'triangle'
    o.frequency.value = f
    const t = a.currentTime + at
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.25, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g).connect(a.destination)
    o.start(t)
    o.stop(t + dur + 0.02)
  }
}

let voice: SpeechSynthesisVoice | undefined
function pickVoice() {
  const vs = window.speechSynthesis?.getVoices() ?? []
  voice = vs.find((v) => v.lang.replace('_', '-').toLowerCase() === 'id-id') ?? vs.find((v) => v.lang.toLowerCase().startsWith('id'))
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  pickVoice()
  window.speechSynthesis.addEventListener?.('voiceschanged', pickVoice)
}

export function say(text: string) {
  if (!getState().settings.voice || !('speechSynthesis' in window)) return
  try {
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'id-ID'
    if (voice) u.voice = voice
    u.rate = 1.02
    window.speechSynthesis.speak(u)
  } catch {
    /* ignore */
  }
}

type WakeLockSentinelLike = { release: () => Promise<void> }
let lock: WakeLockSentinelLike | null = null
export async function keepAwake(on: boolean) {
  try {
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<WakeLockSentinelLike> } }
    if (on && nav.wakeLock && !lock) lock = await nav.wakeLock.request('screen')
    if (!on && lock) {
      await lock.release()
      lock = null
    }
  } catch {
    lock = null
  }
}
