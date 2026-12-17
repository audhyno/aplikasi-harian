import { Volume2 } from 'lucide-react'
import type { Card, LangId } from '../data/types'
import { LANGS, useStore } from '../lib/store'
import { speak } from '../lib/speech'
import { cx } from './ui'

/** Big rendering of a target-language word with reading & romanization */
export function Word({ card, lang, size = 'xl', hideRoman }: { card: Card; lang: LangId; size?: 'xl' | 'lg' | 'md'; hideRoman?: boolean }) {
  const showRoman = useStore((s) => s.settings.showRoman)
  const cjk = lang !== 'en'
  const long = card.front.length > 12
  const cls =
    size === 'xl'
      ? card.script
        ? 'text-8xl sm:text-9xl'
        : long
          ? 'text-3xl sm:text-4xl'
          : 'text-5xl sm:text-6xl'
      : size === 'lg'
        ? long
          ? 'text-2xl'
          : 'text-4xl'
        : 'text-xl'
  return (
    <div className="text-center">
      {card.reading && <div className={cx('mb-1 font-cjk font-medium text-stone-500 dark:text-teal-100/60', size === 'xl' ? 'text-lg' : 'text-sm')}>{card.reading}</div>}
      <div className={cx('leading-tight font-extrabold tracking-tight text-balance', cjk && 'font-cjk', cls)}>{card.front}</div>
      {showRoman && !hideRoman && card.roman && !card.script && <div className={cx('mt-2 font-semibold text-teal-700 italic dark:text-teal-300', size === 'xl' ? 'text-lg' : 'text-sm')}>{card.roman}</div>}
    </div>
  )
}

export function SpeakButton({ card, lang, className, big }: { card: Card; lang: LangId; className?: string; big?: boolean }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        speak(card.front, LANGS[lang].tts)
      }}
      aria-label="Dengarkan"
      className={cx(
        'grid place-items-center rounded-2xl bg-teal-50 text-teal-700 transition hover:bg-teal-100 active:scale-95 dark:bg-teal-500/15 dark:text-teal-300',
        big ? 'size-14' : 'size-10',
        className,
      )}
    >
      <Volume2 className={big ? 'size-6' : 'size-5'} />
    </button>
  )
}
