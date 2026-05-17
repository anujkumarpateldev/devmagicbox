import { useState, useEffect, useCallback } from 'react'

/* ── MD5 (pure JS, RFC 1321) ────────────────────────────────────────────── */

function safeAdd(x: number, y: number): number {
  const lsw = (x & 0xFFFF) + (y & 0xFFFF)
  const msw = (x >> 16) + (y >> 16) + (lsw >> 16)
  return (msw << 16) | (lsw & 0xFFFF)
}

function md5Bytes(input: Uint8Array): string {
  const rl = (n: number, c: number) => (n << c) | (n >>> (32 - c))

  const msgLen = input.length
  const paddedLen = Math.ceil((msgLen + 9) / 64) * 64
  const padded = new Uint8Array(paddedLen)
  padded.set(input)
  padded[msgLen] = 0x80
  const dv = new DataView(padded.buffer)
  const bitLen = msgLen * 8
  dv.setUint32(paddedLen - 8, bitLen >>> 0, true)
  dv.setUint32(paddedLen - 4, Math.floor(bitLen / 0x100000000), true)

  let a = 0x67452301, b = 0xEFCDAB89, c = 0x98BADCFE, d = 0x10325476

  const T = [
    0xd76aa478, 0xe8c7b756, 0x242070db, 0xc1bdceee, 0xf57c0faf, 0x4787c62a, 0xa8304613, 0xfd469501,
    0x698098d8, 0x8b44f7af, 0xffff5bb1, 0x895cd7be, 0x6b901122, 0xfd987193, 0xa679438e, 0x49b40821,
    0xf61e2562, 0xc040b340, 0x265e5a51, 0xe9b6c7aa, 0xd62f105d, 0x02441453, 0xd8a1e681, 0xe7d3fbc8,
    0x21e1cde6, 0xc33707d6, 0xf4d50d87, 0x455a14ed, 0xa9e3e905, 0xfcefa3f8, 0x676f02d9, 0x8d2a4c8a,
    0xfffa3942, 0x8771f681, 0x6d9d6122, 0xfde5380c, 0xa4beea44, 0x4bdecfa9, 0xf6bb4b60, 0xbebfbc70,
    0x289b7ec6, 0xeaa127fa, 0xd4ef3085, 0x04881d05, 0xd9d4d039, 0xe6db99e5, 0x1fa27cf8, 0xc4ac5665,
    0xf4292244, 0x432aff97, 0xab9423a7, 0xfc93a039, 0x655b59c3, 0x8f0ccc92, 0xffeff47d, 0x85845dd1,
    0x6fa87e4f, 0xfe2ce6e0, 0xa3014314, 0x4e0811a1, 0xf7537e82, 0xbd3af235, 0x2ad7d2bb, 0xeb86d391,
  ]
  const S = [
    7, 12, 17, 22,  7, 12, 17, 22,  7, 12, 17, 22,  7, 12, 17, 22,
    5,  9, 14, 20,  5,  9, 14, 20,  5,  9, 14, 20,  5,  9, 14, 20,
    4, 11, 16, 23,  4, 11, 16, 23,  4, 11, 16, 23,  4, 11, 16, 23,
    6, 10, 15, 21,  6, 10, 15, 21,  6, 10, 15, 21,  6, 10, 15, 21,
  ]

  for (let i = 0; i < paddedLen; i += 64) {
    const M: number[] = []
    for (let j = 0; j < 16; j++) M[j] = dv.getUint32(i + j * 4, true)
    let aa = a, bb = b, cc = c, dd = d
    for (let j = 0; j < 64; j++) {
      let f: number, g: number
      if      (j < 16) { f = (b & c) | (~b & d);  g = j }
      else if (j < 32) { f = (b & d) | (c & ~d);  g = (5 * j + 1) % 16 }
      else if (j < 48) { f = b ^ c ^ d;            g = (3 * j + 5) % 16 }
      else             { f = c ^ (b | ~d);         g = (7 * j) % 16 }
      const tmp = d; d = c; c = b
      b = safeAdd(b, rl(safeAdd(safeAdd(a, f), safeAdd(T[j], M[g])), S[j]))
      a = tmp
    }
    a = safeAdd(a, aa); b = safeAdd(b, bb); c = safeAdd(c, cc); d = safeAdd(d, dd)
  }

  const out = new Uint8Array(16)
  const ov = new DataView(out.buffer)
  ov.setUint32(0, a, true); ov.setUint32(4, b, true)
  ov.setUint32(8, c, true); ov.setUint32(12, d, true)
  return Array.from(out).map(v => v.toString(16).padStart(2, '0')).join('')
}

/* ── SHA via SubtleCrypto ───────────────────────────────────────────────── */

async function shaHex(data: BufferSource, algo: string): Promise<string> {
  const hash = await crypto.subtle.digest(algo, data)
  return Array.from(new Uint8Array(hash)).map(v => v.toString(16).padStart(2, '0')).join('')
}

/* ── Types ──────────────────────────────────────────────────────────────── */

export interface HashResults {
  md5: string
  sha1: string
  sha256: string
  sha384: string
  sha512: string
}

export interface AlgoMeta {
  key: keyof HashResults
  label: string
  bits: number
  family: 'md5' | 'sha1' | 'sha2'
  deprecated: boolean
  subtleAlgo?: string
}

export const ALGORITHMS: AlgoMeta[] = [
  { key: 'md5',    label: 'MD5',     bits: 128, family: 'md5',  deprecated: true },
  { key: 'sha1',   label: 'SHA-1',   bits: 160, family: 'sha1', deprecated: true,  subtleAlgo: 'SHA-1'   },
  { key: 'sha256', label: 'SHA-256', bits: 256, family: 'sha2', deprecated: false, subtleAlgo: 'SHA-256' },
  { key: 'sha384', label: 'SHA-384', bits: 384, family: 'sha2', deprecated: false, subtleAlgo: 'SHA-384' },
  { key: 'sha512', label: 'SHA-512', bits: 512, family: 'sha2', deprecated: false, subtleAlgo: 'SHA-512' },
]

const EMPTY: HashResults = { md5: '', sha1: '', sha256: '', sha384: '', sha512: '' }

async function computeHashes(data: Uint8Array): Promise<HashResults> {
  const [sha1, sha256, sha384, sha512] = await Promise.all([
    shaHex(data, 'SHA-1'),
    shaHex(data, 'SHA-256'),
    shaHex(data, 'SHA-384'),
    shaHex(data, 'SHA-512'),
  ])
  return { md5: md5Bytes(data), sha1, sha256, sha384, sha512 }
}

/* ── Hook ───────────────────────────────────────────────────────────────── */

export function useHash() {
  const [mode, setMode] = useState<'text' | 'file'>('text')
  const [text, setText] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [results, setResults] = useState<HashResults>(EMPTY)
  const [loading, setLoading] = useState(false)
  const [uppercase, setUppercase] = useState(false)

  const runHash = useCallback(async (data: Uint8Array) => {
    setLoading(true)
    try { setResults(await computeHashes(data)) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    if (mode !== 'text') return
    if (!text) { setResults(EMPTY); return }
    runHash(new TextEncoder().encode(text))
  }, [text, mode, runHash])

  const loadFile = useCallback(async (f: File) => {
    setFile(f)
    setLoading(true)
    try {
      const buf = await f.arrayBuffer()
      setResults(await computeHashes(new Uint8Array(buf)))
    } finally { setLoading(false) }
  }, [])

  const clear = useCallback(() => { setText(''); setFile(null); setResults(EMPTY) }, [])

  const loadSample = useCallback(() => {
    setMode('text')
    setText('The quick brown fox jumps over the lazy dog')
  }, [])

  const fmt = (hex: string) => uppercase ? hex.toUpperCase() : hex

  return { mode, setMode, text, setText, file, loadFile, results, loading, uppercase, setUppercase, clear, loadSample, fmt }
}

/* ── Byte formatter ─────────────────────────────────────────────────────── */

export function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}
