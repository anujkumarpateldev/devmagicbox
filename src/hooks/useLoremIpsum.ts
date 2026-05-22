import { useState, useCallback } from 'react'

const WORD_POOL = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do',
  'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'enim',
  'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi',
  'aliquip', 'ex', 'ea', 'commodo', 'consequat', 'duis', 'aute', 'irure', 'reprehenderit',
  'voluptate', 'velit', 'esse', 'cillum', 'eu', 'fugiat', 'nulla', 'pariatur', 'excepteur',
  'sint', 'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'in', 'culpa', 'qui', 'officia',
  'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum', 'perspiciatis', 'unde', 'omnis',
  'iste', 'natus', 'error', 'voluptatem', 'accusantium', 'doloremque', 'laudantium', 'totam',
  'rem', 'aperiam', 'eaque', 'ipsa', 'quae', 'ab', 'illo', 'inventore', 'veritatis', 'quasi',
  'architecto', 'beatae', 'vitae', 'dicta', 'explicabo', 'aspernatur', 'aut', 'odit', 'fugit',
  'voluptas', 'assumenda', 'repellendus', 'temporibus', 'autem', 'quibusdam', 'officiis',
]

const CLASSIC_START = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.'

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function generateWords(n: number): string[] {
  const words: string[] = []
  for (let i = 0; i < n; i++) words.push(pick(WORD_POOL))
  return words
}

function generateSentence(): string {
  const count = randInt(8, 18)
  const words = generateWords(count)
  words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1)
  return words.join(' ') + '.'
}

function generateParagraph(): string {
  const sentenceCount = randInt(4, 7)
  const sentences: string[] = []
  for (let i = 0; i < sentenceCount; i++) sentences.push(generateSentence())
  return sentences.join(' ')
}

export type LoremType = 'words' | 'sentences' | 'paragraphs'

export interface LoremOptions {
  type: LoremType
  count: number
  startWithLorem: boolean
  htmlMode: boolean
}

function generate(opts: LoremOptions): string {
  const { type, count, startWithLorem, htmlMode } = opts
  const clampedCount = Math.max(1, Math.min(200, count))

  if (type === 'words') {
    const wordCount = Math.max(1, clampedCount)
    const words = generateWords(wordCount)
    let result: string
    if (startWithLorem) {
      const classicWords = CLASSIC_START.replace(/[.,]/g, '').toLowerCase().split(' ')
      const extra = generateWords(Math.max(0, wordCount - classicWords.length))
      result = [...classicWords, ...extra].slice(0, wordCount).join(' ')
    } else {
      result = words.join(' ')
    }
    if (htmlMode) return `<p>${result}</p>`
    return result
  }

  if (type === 'sentences') {
    const sentences: string[] = []
    if (startWithLorem) {
      sentences.push(CLASSIC_START)
      for (let i = 1; i < clampedCount; i++) sentences.push(generateSentence())
    } else {
      for (let i = 0; i < clampedCount; i++) sentences.push(generateSentence())
    }
    if (htmlMode) return sentences.map(s => `<span>${s}</span>`).join(' ')
    return sentences.join(' ')
  }

  // paragraphs
  const paragraphs: string[] = []
  if (startWithLorem) {
    const firstParaSentences = [CLASSIC_START]
    const extra = randInt(3, 6)
    for (let i = 0; i < extra; i++) firstParaSentences.push(generateSentence())
    paragraphs.push(firstParaSentences.join(' '))
    for (let i = 1; i < clampedCount; i++) paragraphs.push(generateParagraph())
  } else {
    for (let i = 0; i < clampedCount; i++) paragraphs.push(generateParagraph())
  }

  if (htmlMode) return paragraphs.map(p => `<p>${p}</p>`).join('\n\n')
  return paragraphs.join('\n\n')
}

export function useLoremIpsum() {
  const [options, setOptions] = useState<LoremOptions>({
    type: 'paragraphs',
    count: 3,
    startWithLorem: true,
    htmlMode: false,
  })

  const [output, setOutput] = useState<string>(() => generate({
    type: 'paragraphs',
    count: 3,
    startWithLorem: true,
    htmlMode: false,
  }))

  const regenerate = useCallback((overrides?: Partial<LoremOptions>) => {
    const newOpts = overrides ? { ...options, ...overrides } : options
    if (overrides) setOptions(newOpts)
    setOutput(generate(newOpts))
  }, [options])

  const updateOption = <K extends keyof LoremOptions>(key: K, value: LoremOptions[K]) => {
    const newOpts = { ...options, [key]: value }
    setOptions(newOpts)
    setOutput(generate(newOpts))
  }

  return {
    options,
    output,
    regenerate,
    updateOption,
  }
}
