import { useState, useMemo, useEffect, useCallback } from 'react'

/* ── MD5 (needed for HMAC-MD5 — SubtleCrypto does not support MD5) ──────── */

function safeAdd(x: number, y: number): number {
  const lsw = (x & 0xFFFF) + (y & 0xFFFF)
  const msw = (x >> 16) + (y >> 16) + (lsw >> 16)
  return (msw << 16) | (lsw & 0xFFFF)
}

function md5Raw(input: Uint8Array): Uint8Array {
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
    0xd76aa478,0xe8c7b756,0x242070db,0xc1bdceee,0xf57c0faf,0x4787c62a,0xa8304613,0xfd469501,
    0x698098d8,0x8b44f7af,0xffff5bb1,0x895cd7be,0x6b901122,0xfd987193,0xa679438e,0x49b40821,
    0xf61e2562,0xc040b340,0x265e5a51,0xe9b6c7aa,0xd62f105d,0x02441453,0xd8a1e681,0xe7d3fbc8,
    0x21e1cde6,0xc33707d6,0xf4d50d87,0x455a14ed,0xa9e3e905,0xfcefa3f8,0x676f02d9,0x8d2a4c8a,
    0xfffa3942,0x8771f681,0x6d9d6122,0xfde5380c,0xa4beea44,0x4bdecfa9,0xf6bb4b60,0xbebfbc70,
    0x289b7ec6,0xeaa127fa,0xd4ef3085,0x04881d05,0xd9d4d039,0xe6db99e5,0x1fa27cf8,0xc4ac5665,
    0xf4292244,0x432aff97,0xab9423a7,0xfc93a039,0x655b59c3,0x8f0ccc92,0xffeff47d,0x85845dd1,
    0x6fa87e4f,0xfe2ce6e0,0xa3014314,0x4e0811a1,0xf7537e82,0xbd3af235,0x2ad7d2bb,0xeb86d391,
  ]
  const S = [
    7,12,17,22, 7,12,17,22, 7,12,17,22, 7,12,17,22,
    5, 9,14,20, 5, 9,14,20, 5, 9,14,20, 5, 9,14,20,
    4,11,16,23, 4,11,16,23, 4,11,16,23, 4,11,16,23,
    6,10,15,21, 6,10,15,21, 6,10,15,21, 6,10,15,21,
  ]
  for (let i = 0; i < paddedLen; i += 64) {
    const M: number[] = []
    for (let j = 0; j < 16; j++) M[j] = dv.getUint32(i + j * 4, true)
    let aa = a, bb = b, cc = c, dd = d
    for (let j = 0; j < 64; j++) {
      let f: number, g: number
      if      (j < 16) { f = (b & c) | (~b & d); g = j }
      else if (j < 32) { f = (b & d) | (c & ~d); g = (5 * j + 1) % 16 }
      else if (j < 48) { f = b ^ c ^ d;           g = (3 * j + 5) % 16 }
      else             { f = c ^ (b | ~d);        g = (7 * j) % 16 }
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
  return out
}

function hmacMd5(key: Uint8Array, msg: Uint8Array): Uint8Array {
  const BLOCK = 64
  let k: Uint8Array = key.length > BLOCK ? md5Raw(key) : key
  if (k.length < BLOCK) { const p = new Uint8Array(BLOCK); p.set(k); k = p }
  const ipad = k.map(v => v ^ 0x36)
  const opad = k.map(v => v ^ 0x5C)
  const inner = new Uint8Array(BLOCK + msg.length)
  inner.set(ipad); inner.set(msg, BLOCK)
  const outer = new Uint8Array(BLOCK + 16)
  outer.set(opad); outer.set(md5Raw(inner), BLOCK)
  return md5Raw(outer)
}

/* ── SubtleCrypto HMAC ──────────────────────────────────────────────────── */

async function hmacSha(key: Uint8Array, msg: Uint8Array, algo: string): Promise<Uint8Array> {
  const ck = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: algo }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', ck, msg)
  return new Uint8Array(sig)
}

/* ── Output formatting ───────────────────────────────────────────────────── */

function bytesToHex(b: Uint8Array): string {
  return Array.from(b).map(v => v.toString(16).padStart(2, '0')).join('')
}

export type OutputFormat = 'hex' | 'HEX' | 'base64' | 'base64url'

export function fmtOutput(hexStr: string, format: OutputFormat): string {
  if (format === 'hex') return hexStr
  if (format === 'HEX') return hexStr.toUpperCase()
  const bytes = new Uint8Array(hexStr.length / 2)
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hexStr.slice(i * 2, i * 2 + 2), 16)
  const b64 = btoa(String.fromCharCode(...bytes))
  return format === 'base64' ? b64 : b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

/* ── Key parsing ─────────────────────────────────────────────────────────── */

export type KeyEncoding = 'text' | 'hex' | 'base64'

type KeyResult = { ok: true; bytes: Uint8Array } | { ok: false; error: string }

function parseKey(raw: string, enc: KeyEncoding): KeyResult {
  if (!raw) return { ok: false, error: 'empty' }
  try {
    if (enc === 'text') return { ok: true, bytes: new TextEncoder().encode(raw) }
    if (enc === 'hex') {
      const clean = raw.replace(/\s/g, '')
      if (clean.length % 2 !== 0) return { ok: false, error: 'Odd hex length' }
      const bytes = new Uint8Array(clean.length / 2)
      for (let i = 0; i < bytes.length; i++) {
        const v = parseInt(clean.slice(i * 2, i * 2 + 2), 16)
        if (isNaN(v)) return { ok: false, error: 'Invalid hex character' }
        bytes[i] = v
      }
      return { ok: true, bytes }
    }
    // base64
    const bin = atob(raw.replace(/\s/g, ''))
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    return { ok: true, bytes }
  } catch {
    return { ok: false, error: `Invalid ${enc} key` }
  }
}

/* ── Types ──────────────────────────────────────────────────────────────── */

export interface HmacResults {
  md5:    string
  sha1:   string
  sha256: string
  sha384: string
  sha512: string
}

export interface AlgoMeta {
  key: keyof HmacResults
  label: string
  bits: number
  deprecated: boolean
}

export const ALGORITHMS: AlgoMeta[] = [
  { key: 'md5',    label: 'HMAC-MD5',     bits: 128, deprecated: true  },
  { key: 'sha1',   label: 'HMAC-SHA1',    bits: 160, deprecated: true  },
  { key: 'sha256', label: 'HMAC-SHA256',  bits: 256, deprecated: false },
  { key: 'sha384', label: 'HMAC-SHA384',  bits: 384, deprecated: false },
  { key: 'sha512', label: 'HMAC-SHA512',  bits: 512, deprecated: false },
]

const EMPTY: HmacResults = { md5: '', sha1: '', sha256: '', sha384: '', sha512: '' }

async function computeAll(key: Uint8Array, msg: Uint8Array): Promise<HmacResults> {
  const [sha1, sha256, sha384, sha512] = await Promise.all([
    hmacSha(key, msg, 'SHA-1'),
    hmacSha(key, msg, 'SHA-256'),
    hmacSha(key, msg, 'SHA-384'),
    hmacSha(key, msg, 'SHA-512'),
  ])
  return {
    md5:    bytesToHex(hmacMd5(key, msg)),
    sha1:   bytesToHex(sha1),
    sha256: bytesToHex(sha256),
    sha384: bytesToHex(sha384),
    sha512: bytesToHex(sha512),
  }
}

/* ── Sample data ─────────────────────────────────────────────────────────── */

export const SAMPLE_KEY = 'my-webhook-secret-2024'
export const SAMPLE_MSG = `{"event":"user.created","userId":"usr_9f3k2","email":"alice@example.com","timestamp":1716000000}`

/* ── Hook ───────────────────────────────────────────────────────────────── */

export function useHmac() {
  const [msgMode, setMsgMode]         = useState<'text' | 'file'>('text')
  const [text, setText]               = useState('')
  const [fileBytes, setFileBytes]     = useState<Uint8Array | null>(null)
  const [file, setFile]               = useState<File | null>(null)
  const [keyRaw, setKeyRaw]           = useState('')
  const [keyEncoding, setKeyEncoding] = useState<KeyEncoding>('text')
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('hex')
  const [results, setResults]         = useState<HmacResults>(EMPTY)
  const [loading, setLoading]         = useState(false)

  const keyParsed = useMemo(() => parseKey(keyRaw, keyEncoding), [keyRaw, keyEncoding])

  const msgBytes = useMemo<Uint8Array | null>(() => {
    if (msgMode === 'text') return text ? new TextEncoder().encode(text) : null
    return fileBytes
  }, [msgMode, text, fileBytes])

  useEffect(() => {
    if (!msgBytes || !keyParsed.ok) { setResults(EMPTY); return }
    let active = true
    setLoading(true)
    computeAll(keyParsed.bytes, msgBytes)
      .then(r => { if (active) setResults(r) })
      .catch(() => { if (active) setResults(EMPTY) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [msgBytes, keyParsed])

  const loadFile = useCallback(async (f: File) => {
    setFile(f); setMsgMode('file')
    const buf = await f.arrayBuffer()
    setFileBytes(new Uint8Array(buf))
  }, [])

  const clear = useCallback(() => {
    setText(''); setFile(null); setFileBytes(null); setResults(EMPTY)
  }, [])

  const loadSample = useCallback(() => {
    setMsgMode('text')
    setText(SAMPLE_MSG)
    setKeyRaw(SAMPLE_KEY)
    setKeyEncoding('text')
  }, [])

  const keyInfo = useMemo(() => {
    if (!keyRaw) return null
    if (!keyParsed.ok && keyParsed.error !== 'empty') return { error: keyParsed.error }
    if (keyParsed.ok) return { bytes: keyParsed.bytes.length }
    return null
  }, [keyRaw, keyParsed])

  return {
    msgMode, setMsgMode,
    text, setText,
    file, loadFile,
    keyRaw, setKeyRaw,
    keyEncoding, setKeyEncoding,
    outputFormat, setOutputFormat,
    results, loading,
    keyInfo,
    clear, loadSample,
  }
}
