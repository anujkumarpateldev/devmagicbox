import { useState, useMemo } from 'react'

export interface TextStats {
  chars:       number
  charsNoSpace:number
  words:       number
  uniqueWords: number
  lines:       number
  nonEmptyLines:number
  sentences:   number
  paragraphs:  number
  avgWordLen:  number
}

const SAMPLE = `The quick brown fox jumps over the lazy dog.
Pack my box with five dozen liquor jugs.

How vexingly quick daft zebras jump!
The five boxing wizards jump quickly.`

export function useTextInspector() {
  const [text, setText] = useState(SAMPLE)
  const [history, setHistory] = useState<string[]>([])

  const stats: TextStats = useMemo(() => {
    const chars        = text.length
    const charsNoSpace = text.replace(/\s/g, '').length
    const wordArr      = text.trim() === '' ? [] : text.trim().split(/\s+/)
    const words        = wordArr.length
    const uniqueWords  = new Set(wordArr.map(w => w.toLowerCase().replace(/[^a-z0-9]/g, ''))).size
    const lineArr      = text.split('\n')
    const lines        = lineArr.length
    const nonEmptyLines= lineArr.filter(l => l.trim().length > 0).length
    const sentences    = (text.match(/[.!?]+(\s|$)/g) ?? []).length
    const paraArr      = text.split(/\n\s*\n/)
    const paragraphs   = paraArr.filter(p => p.trim().length > 0).length
    const totalLen     = wordArr.reduce((s, w) => s + w.replace(/[^a-zA-Z0-9]/g, '').length, 0)
    const avgWordLen   = words > 0 ? Math.round((totalLen / words) * 10) / 10 : 0
    return { chars, charsNoSpace, words, uniqueWords, lines, nonEmptyLines, sentences, paragraphs, avgWordLen }
  }, [text])

  const apply = (fn: (t: string) => string) => {
    setHistory(h => [...h.slice(-20), text])
    setText(fn(text))
  }

  const undo = () => {
    if (history.length === 0) return
    setText(history[history.length - 1])
    setHistory(h => h.slice(0, -1))
  }

  const ops = {
    trimLines:         () => apply(t => t.split('\n').map(l => l.trim()).join('\n')),
    removeEmptyLines:  () => apply(t => t.split('\n').filter(l => l.trim()).join('\n')),
    sortAsc:           () => apply(t => t.split('\n').sort((a, b) => a.localeCompare(b)).join('\n')),
    sortDesc:          () => apply(t => t.split('\n').sort((a, b) => b.localeCompare(a)).join('\n')),
    dedupeLines:       () => apply(t => [...new Set(t.split('\n'))].join('\n')),
    reverseLines:      () => apply(t => t.split('\n').reverse().join('\n')),
    normalizeSpaces:   () => apply(t => t.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n')),
    lowercase:         () => apply(t => t.toLowerCase()),
    uppercase:         () => apply(t => t.toUpperCase()),
  }

  return { text, setText, stats, ops, undo, canUndo: history.length > 0 }
}
