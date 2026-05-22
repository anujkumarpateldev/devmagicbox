import { useState, useMemo } from 'react'

export type UrlEncodeMode      = 'component' | 'full'
export type UrlEncodeDirection = 'encode' | 'decode'

const SAMPLES: Record<UrlEncodeDirection, string> = {
  encode: 'https://example.com/search?q=hello world&lang=en&filter=a+b',
  decode: 'https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dhello%20world%26lang%3Den%26filter%3Da%2Bb',
}

export function useUrlEncoder() {
  const [direction, setDirection] = useState<UrlEncodeDirection>('encode')
  const [mode,      setMode]      = useState<UrlEncodeMode>('component')
  const [input,     setInput]     = useState(SAMPLES.encode)

  const { output, error } = useMemo(() => {
    if (!input) return { output: '', error: null }
    try {
      if (direction === 'encode') {
        const out = mode === 'component' ? encodeURIComponent(input) : encodeURI(input)
        return { output: out, error: null }
      } else {
        const out = mode === 'component' ? decodeURIComponent(input) : decodeURI(input)
        return { output: out, error: null }
      }
    } catch (e: unknown) {
      return { output: '', error: (e as Error).message }
    }
  }, [input, mode, direction])

  const swap = () => {
    const next: UrlEncodeDirection = direction === 'encode' ? 'decode' : 'encode'
    setDirection(next)
    if (!error && output) setInput(output)
    else setInput(SAMPLES[next])
  }

  return { direction, setDirection, mode, setMode, input, setInput, output, error, swap }
}
