import { getState } from './store'

let voices: SpeechSynthesisVoice[] = []
function refresh() {
  try {
    voices = window.speechSynthesis?.getVoices() ?? []
  } catch {
    voices = []
  }
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refresh()
  window.speechSynthesis.onvoiceschanged = refresh
}

export function canSpeak(lang: string) {
  if (!('speechSynthesis' in window)) return false
  refresh()
  const prefix = lang.slice(0, 2)
  return voices.length === 0 || voices.some((v) => v.lang.replace('_', '-').toLowerCase().startsWith(prefix))
}

export function speak(text: string, lang: string) {
  if (!('speechSynthesis' in window)) return
  try {
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text.replace(/[…]/g, ''))
    u.lang = lang
    u.rate = getState().settings.rate
    const prefix = lang.slice(0, 2)
    const v = voices.find((x) => x.lang.replace('_', '-') === lang) ?? voices.find((x) => x.lang.toLowerCase().startsWith(prefix))
    if (v) u.voice = v
    window.speechSynthesis.speak(u)
  } catch {
    /* ignore */
  }
}

/* small sound effects via WebAudio */
let ctx: AudioContext | null = null
export function sfx(kind: 'ok' | 'bad' | 'done' | 'flip') {
  try {
    ctx ??= new AudioContext()
    const notes: Record<typeof kind, [number, number][]> = {
      ok: [
        [660, 0],
        [990, 0.08],
      ],
      bad: [
        [220, 0],
        [180, 0.1],
      ],
      done: [
        [523, 0],
        [659, 0.1],
        [784, 0.2],
        [1046, 0.3],
      ],
      flip: [[440, 0]],
    }
    for (const [f, t] of notes[kind]) {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = kind === 'bad' ? 'sawtooth' : 'sine'
      o.frequency.value = f
      const start = ctx.currentTime + t
      g.gain.setValueAtTime(0.0001, start)
      g.gain.exponentialRampToValueAtTime(kind === 'flip' ? 0.04 : 0.12, start + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.18)
      o.connect(g).connect(ctx.destination)
      o.start(start)
      o.stop(start + 0.2)
    }
  } catch {
    /* ignore */
  }
}
