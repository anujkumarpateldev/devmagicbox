import { useState, useMemo } from 'react'

export type NumBase = 'dec' | 'hex' | 'bin' | 'oct'

export interface BaseResult {
  decimal: string
  hex:     string
  binary:  string
  octal:   string
}

function parseNum(value: string, base: NumBase): number | null {
  const v = value.trim().replace(/\s+/g, '')
  if (!v) return null
  let n: number
  switch (base) {
    case 'dec': n = parseInt(v, 10);                                  break
    case 'hex': n = parseInt(v.replace(/^0x/i, ''), 16);             break
    case 'bin': n = parseInt(v.replace(/^0b/i, ''), 2);              break
    case 'oct': n = parseInt(v.replace(/^0o/i, ''), 8);              break
    default: return null
  }
  return isNaN(n) ? null : n
}

export function useBaseConverter() {
  const [numInput,  setNumInput]  = useState('255')
  const [numBase,   setNumBase]   = useState<NumBase>('dec')
  const [strInput,  setStrInput]  = useState('Hello, World!')
  const [hexInput,  setHexInput]  = useState('')

  const conversion: BaseResult | null = useMemo(() => {
    const n = parseNum(numInput, numBase)
    if (n === null || n < 0) return null
    return {
      decimal: n.toString(10),
      hex:     n.toString(16).toUpperCase(),
      binary:  n.toString(2),
      octal:   n.toString(8),
    }
  }, [numInput, numBase])

  const strToHex = useMemo(() => {
    if (!strInput) return ''
    return Array.from(new TextEncoder().encode(strInput))
      .map(b => b.toString(16).padStart(2, '0').toUpperCase())
      .join(' ')
  }, [strInput])

  const hexToStr = useMemo(() => {
    const raw = hexInput.trim()
    if (!raw) return ''
    try {
      const bytes = raw.replace(/[^0-9a-fA-F]/g, ' ').trim().split(/\s+/).map(h => parseInt(h, 16))
      if (bytes.some(isNaN)) return ''
      return new TextDecoder().decode(new Uint8Array(bytes))
    } catch { return '' }
  }, [hexInput])

  return {
    numInput, setNumInput, numBase, setNumBase, conversion,
    strInput, setStrInput, strToHex,
    hexInput, setHexInput, hexToStr,
  }
}
