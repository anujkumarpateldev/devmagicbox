import { useState, useMemo } from 'react'

function tokenize(input: string): string[] {
  return input
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[\s\-_\.\/\\]+/)
    .map(w => w.toLowerCase())
    .filter(Boolean)
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const CASE_VARIANTS = [
  { key: 'camel',   label: 'camelCase',            convert: (w: string[]) => w.map((t, i) => i === 0 ? t : cap(t)).join('') },
  { key: 'pascal',  label: 'PascalCase',           convert: (w: string[]) => w.map(cap).join('') },
  { key: 'snake',   label: 'snake_case',           convert: (w: string[]) => w.join('_') },
  { key: 'kebab',   label: 'kebab-case',           convert: (w: string[]) => w.join('-') },
  { key: 'scream',  label: 'SCREAMING_SNAKE_CASE', convert: (w: string[]) => w.join('_').toUpperCase() },
  { key: 'title',   label: 'Title Case',           convert: (w: string[]) => w.map(cap).join(' ') },
  { key: 'upper',   label: 'UPPERCASE',            convert: (w: string[]) => w.join(' ').toUpperCase() },
  { key: 'lower',   label: 'lowercase',            convert: (w: string[]) => w.join(' ') },
  { key: 'dot',     label: 'dot.case',             convert: (w: string[]) => w.join('.') },
  { key: 'path',    label: 'path/case',            convert: (w: string[]) => w.join('/') },
] as const

export type CaseKey = typeof CASE_VARIANTS[number]['key']

const SAMPLE = 'the quick brown fox jumps over the lazy dog'

export function useCaseConverter() {
  const [input, setInput] = useState(SAMPLE)

  const results = useMemo(() => {
    const words = tokenize(input)
    if (words.length === 0) return [] as { key: CaseKey; label: string; value: string }[]
    return CASE_VARIANTS.map(v => ({ key: v.key, label: v.label, value: v.convert(words as string[]) }))
  }, [input])

  return { input, setInput, results }
}
