export type LangId = 'en' | 'ja' | 'ko'

export interface Card {
  id: string
  deck: string
  front: string // the word in the target language
  reading?: string // kana reading (ja)
  roman?: string // romanization (ja/ko)
  meaning: string // Indonesian meaning
  script?: boolean // alphabet card (hiragana/katakana/hangul): answer is the romanization
}

export interface Deck {
  id: string
  name: string
  emoji: string
  cards: Card[]
}

export interface Lang {
  id: LangId
  name: string
  native: string
  badge: string
  tts: string
  decks: Deck[]
}

/**
 * Lines: en → "front|meaning"; ja → "front|kana|romaji|meaning"; ko → "front|roman|meaning"
 * Script decks use "char|roman|name".
 */
export function parseDeck(lang: LangId, id: string, name: string, emoji: string, raw: string, script = false): Deck {
  const cards: Card[] = raw
    .trim()
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const p = line.split('|').map((s) => s.trim())
      let c: Omit<Card, 'id' | 'deck'>
      if (script) c = { front: p[0], roman: p[1], meaning: p[2] || p[1], script: true }
      else if (lang === 'en') c = { front: p[0], meaning: p[1] }
      else if (lang === 'ja') c = { front: p[0], reading: p[1] || undefined, roman: p[2], meaning: p[3] }
      else c = { front: p[0], roman: p[1], meaning: p[2] }
      return { ...c, id: `${lang}:${id}:${c.front}`, deck: id }
    })
  return { id, name, emoji, cards }
}
