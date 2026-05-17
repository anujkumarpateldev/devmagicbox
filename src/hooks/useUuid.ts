export type UuidVersion = 'v4' | 'v7' | 'v1' | 'nil'
export type CaseMode  = 'lower' | 'upper'
export type BraceMode = 'none' | 'curly' | 'parens'
export type ExportFmt = 'plain' | 'csv' | 'json-array' | 'js-array' | 'sql'

export interface UuidOptions {
  version: UuidVersion
  count: number
  caseMode: CaseMode
  hyphens: boolean
  braces: BraceMode
  exportFmt: ExportFmt
}

/* ─── Generators ─────────────────────────────────────────────────────────── */

function randBytes(n: number): Uint8Array {
  const buf = new Uint8Array(n)
  crypto.getRandomValues(buf)
  return buf
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('')
}

/** RFC 9562 v4 — fully random */
function genV4(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  const b = randBytes(16)
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const h = bytesToHex(b)
  return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`
}

/** RFC 9562 v7 — Unix timestamp ms prefix, time-ordered random */
function genV7(): string {
  const ms = Date.now()
  // 48-bit ms timestamp in top 12 hex chars
  const tsHex = ms.toString(16).padStart(12, '0').slice(-12)
  // rand_a: 12 random bits (3 hex chars)
  const ra = randBytes(2)
  const randA = ((ra[0] & 0x0f).toString(16) + ra[1].toString(16).padStart(2, '0'))
  // rand_b: variant + 62 random bits
  const rb = randBytes(8)
  rb[0] = (rb[0] & 0x3f) | 0x80 // variant bits 10xxxxxx
  const randB = bytesToHex(rb)
  return `${tsHex.slice(0,8)}-${tsHex.slice(8,12)}-7${randA}-${randB.slice(0,4)}-${randB.slice(4)}`
}

/** RFC 9562 v1 — time-based with randomised node/clock */
function genV1(): string {
  // 60-bit timestamp: 100ns intervals since 1582-10-15
  const OFFSET = 122192928000000000n
  const ts = BigInt(Date.now()) * 10000n + OFFSET
  const timeLow   = ts & 0xffffffffn
  const timeMid   = (ts >> 32n) & 0xffffn
  const timeHiVer = 0x1000n | ((ts >> 48n) & 0x0fffn)
  // 14-bit clock sequence
  const clk = randBytes(2)
  const clkHi  = (clk[0] & 0x3f) | 0x80
  const clkLow = clk[1]
  // 48-bit node (fake MAC, multicast bit set)
  const node = randBytes(6)
  node[0] |= 0x01
  const h = [
    timeLow.toString(16).padStart(8, '0'),
    timeMid.toString(16).padStart(4, '0'),
    timeHiVer.toString(16).padStart(4, '0'),
    clkHi.toString(16).padStart(2, '0') + clkLow.toString(16).padStart(2, '0'),
    bytesToHex(node),
  ]
  return `${h[0]}-${h[1]}-${h[2]}-${h[3]}-${h[4]}`
}

const NIL = '00000000-0000-0000-0000-000000000000'
const MAX = 'ffffffff-ffff-ffff-ffff-ffffffffffff'

function generateRaw(version: UuidVersion): string {
  switch (version) {
    case 'v4':  return genV4()
    case 'v7':  return genV7()
    case 'v1':  return genV1()
    case 'nil': return NIL
    default:    return genV4()
  }
}

/* ─── Formatting ─────────────────────────────────────────────────────────── */

export function formatUuid(raw: string, opts: Pick<UuidOptions, 'caseMode' | 'hyphens' | 'braces'>): string {
  let s = opts.caseMode === 'upper' ? raw.toUpperCase() : raw.toLowerCase()
  if (!opts.hyphens) s = s.replace(/-/g, '')
  if (opts.braces === 'curly')  s = `{${s}}`
  if (opts.braces === 'parens') s = `(${s})`
  return s
}

/* ─── Bulk generate ──────────────────────────────────────────────────────── */

export function generateBatch(opts: UuidOptions): string[] {
  const count = opts.version === 'nil' ? 1 : Math.max(1, Math.min(500, opts.count))
  const raws: string[] = []
  for (let i = 0; i < count; i++) raws.push(generateRaw(opts.version))
  return raws.map(r => formatUuid(r, opts))
}

/* ─── Export formatters ──────────────────────────────────────────────────── */

export function exportUuids(uuids: string[], fmt: ExportFmt): string {
  switch (fmt) {
    case 'plain':     return uuids.join('\n')
    case 'csv':       return uuids.join(', ')
    case 'json-array':return JSON.stringify(uuids, null, 2)
    case 'js-array':  return `const ids = [\n${uuids.map(u => `  "${u}"`).join(',\n')}\n]`
    case 'sql':       return uuids.map(u => `('${u}')`).join(',\n')
    default:          return uuids.join('\n')
  }
}

/* ─── Special UUIDs ──────────────────────────────────────────────────────── */
export { NIL, MAX }
