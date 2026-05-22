import { useState, useCallback, useEffect } from 'react'

export interface PasswordOptions {
  length: number
  uppercase: boolean
  lowercase: boolean
  digits: boolean
  symbols: boolean
  excludeAmbiguous: boolean
  quantity: number
}

export type Strength = 'weak' | 'fair' | 'strong' | 'very-strong'

const UPPER   = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const LOWER   = 'abcdefghijklmnopqrstuvwxyz'
const DIGITS  = '0123456789'
const SYMBOLS = '!@#$%^&*()-_=+[]{}|;:,.<>?'

const AMBIGUOUS_RE = /[0Ol1I]/g
const UPPER_CLEAN  = UPPER.replace(AMBIGUOUS_RE, '')
const LOWER_CLEAN  = LOWER.replace(AMBIGUOUS_RE, '')
const DIGITS_CLEAN = DIGITS.replace(AMBIGUOUS_RE, '')

export function charsetFor(opts: PasswordOptions): string {
  let cs = ''
  if (opts.uppercase) cs += opts.excludeAmbiguous ? UPPER_CLEAN  : UPPER
  if (opts.lowercase) cs += opts.excludeAmbiguous ? LOWER_CLEAN  : LOWER
  if (opts.digits)    cs += opts.excludeAmbiguous ? DIGITS_CLEAN : DIGITS
  if (opts.symbols)   cs += SYMBOLS
  return cs
}

function genOne(opts: PasswordOptions, cs: string): string {
  const buf = new Uint32Array(opts.length)
  crypto.getRandomValues(buf)
  return Array.from(buf, v => cs[v % cs.length]).join('')
}

export function calcEntropy(opts: PasswordOptions): number {
  const cs = charsetFor(opts)
  if (!cs || opts.length === 0) return 0
  return Math.floor(opts.length * Math.log2(cs.length))
}

export function calcStrength(entropy: number): Strength {
  if (entropy < 40) return 'weak'
  if (entropy < 60) return 'fair'
  if (entropy < 80) return 'strong'
  return 'very-strong'
}

const DEFAULTS: PasswordOptions = {
  length: 16,
  uppercase: true,
  lowercase: true,
  digits: true,
  symbols: true,
  excludeAmbiguous: false,
  quantity: 5,
}

export function usePassword() {
  const [opts, setOpts] = useState<PasswordOptions>(DEFAULTS)
  const [passwords, setPasswords] = useState<string[]>([])

  const build = useCallback((o: PasswordOptions) => {
    const cs = charsetFor(o)
    if (!cs) { setPasswords([]); return }
    setPasswords(Array.from({ length: o.quantity }, () => genOne(o, cs)))
  }, [])

  useEffect(() => { build(opts) }, [opts, build])

  const regenerate = useCallback(() => build(opts), [opts, build])

  const entropy  = calcEntropy(opts)
  const strength = calcStrength(entropy)

  return { opts, setOpts, passwords, regenerate, entropy, strength }
}
