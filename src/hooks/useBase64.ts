import { useState, useMemo } from 'react'

export type Base64Direction = 'encode' | 'decode'

function encodeText(text: string, urlSafe: boolean): string {
  const bytes = new TextEncoder().encode(text)
  const binStr = Array.from(bytes, b => String.fromCharCode(b)).join('')
  let b64 = btoa(binStr)
  if (urlSafe) b64 = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  return b64
}

function decodeText(b64: string, urlSafe: boolean): string {
  let s = b64
  if (urlSafe) s = s.replace(/-/g, '+').replace(/_/g, '/')
  // re-pad
  while (s.length % 4 !== 0) s += '='
  const binStr = atob(s)
  const bytes = Uint8Array.from(binStr, c => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

const SAMPLE_TEXT   = 'Hello, World! This is a Base64 encoding test. 1234 !@#$'
const SAMPLE_B64    = 'SGVsbG8sIFdvcmxkISBUaGlzIGlzIGEgQmFzZTY0IGVuY29kaW5nIHRlc3QuIDEyMzQgIUAjJA=='

export function useBase64() {
  const [direction, setDirection] = useState<Base64Direction>('encode')
  const [urlSafe,   setUrlSafe]   = useState(false)
  const [input,     setInput]     = useState(SAMPLE_TEXT)

  const { output, error } = useMemo(() => {
    if (!input) return { output: '', error: null }
    try {
      const out = direction === 'encode' ? encodeText(input, urlSafe) : decodeText(input, urlSafe)
      return { output: out, error: null }
    } catch (e: unknown) {
      return { output: '', error: (e as Error).message }
    }
  }, [input, direction, urlSafe])

  const swap = () => {
    const next: Base64Direction = direction === 'encode' ? 'decode' : 'encode'
    setDirection(next)
    if (!error && output) setInput(output)
    else setInput(next === 'encode' ? SAMPLE_TEXT : SAMPLE_B64)
  }

  return { direction, setDirection, urlSafe, setUrlSafe, input, setInput, output, error, swap }
}
