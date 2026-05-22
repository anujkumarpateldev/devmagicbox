import { useState, useMemo } from 'react'

export interface RegexMatch {
  index:  number
  length: number
  value:  string
  groups: (string | undefined)[]
}

export interface RegexSegment {
  text:       string
  isMatch:    boolean
  matchIndex: number
}

const SAMPLE_PATTERN  = '\\b[A-Z][a-z]+'
const SAMPLE_TEST_STR = 'The Quick Brown Fox Jumps Over The Lazy Dog\nHello World from TypeScript'

export function useRegex() {
  const [pattern,  setPattern]  = useState(SAMPLE_PATTERN)
  const [flagG,    setFlagG]    = useState(true)
  const [flagI,    setFlagI]    = useState(false)
  const [flagM,    setFlagM]    = useState(true)
  const [testStr,  setTestStr]  = useState(SAMPLE_TEST_STR)

  const { matches, segments, error, flagStr } = useMemo(() => {
    const flagStr = [flagG && 'g', flagI && 'i', flagM && 'm'].filter(Boolean).join('')

    if (!pattern) {
      return { matches: [], segments: [{ text: testStr, isMatch: false, matchIndex: -1 }], error: null, flagStr }
    }

    try {
      const re  = new RegExp(pattern, flagStr)
      const all: RegexMatch[] = []
      const exec = new RegExp(pattern, flagStr)

      let m: RegExpExecArray | null
      while ((m = exec.exec(testStr)) !== null) {
        all.push({ index: m.index, length: m[0].length, value: m[0], groups: m.slice(1) })
        if (!flagG) break
        if (m[0].length === 0) { exec.lastIndex++; if (exec.lastIndex > testStr.length) break }
      }
      void re

      const segs: RegexSegment[] = []
      let pos = 0
      for (let i = 0; i < all.length; i++) {
        const match = all[i]
        if (match.index > pos) segs.push({ text: testStr.slice(pos, match.index), isMatch: false, matchIndex: -1 })
        segs.push({ text: match.value, isMatch: true, matchIndex: i })
        pos = match.index + match.length
      }
      if (pos < testStr.length) segs.push({ text: testStr.slice(pos), isMatch: false, matchIndex: -1 })
      if (segs.length === 0)    segs.push({ text: testStr, isMatch: false, matchIndex: -1 })

      return { matches: all, segments: segs, error: null, flagStr }
    } catch (e: unknown) {
      return {
        matches: [], error: (e as Error).message, flagStr,
        segments: [{ text: testStr, isMatch: false, matchIndex: -1 }],
      }
    }
  }, [pattern, flagG, flagI, flagM, testStr])

  return { pattern, setPattern, flagG, setFlagG, flagI, setFlagI, flagM, setFlagM, testStr, setTestStr, matches, segments, error, flagStr }
}
