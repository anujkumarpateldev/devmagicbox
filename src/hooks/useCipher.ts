import { useState, useCallback } from 'react'

/* ── 3DES pure-JS implementation (SubtleCrypto does not support DES) ─────── */

const _IP  = [58,50,42,34,26,18,10,2,60,52,44,36,28,20,12,4,62,54,46,38,30,22,14,6,64,56,48,40,32,24,16,8,57,49,41,33,25,17,9,1,59,51,43,35,27,19,11,3,61,53,45,37,29,21,13,5,63,55,47,39,31,23,15,7]
const _FP  = [40,8,48,16,56,24,64,32,39,7,47,15,55,23,63,31,38,6,46,14,54,22,62,30,37,5,45,13,53,21,61,29,36,4,44,12,52,20,60,28,35,3,43,11,51,19,59,27,34,2,42,10,50,18,58,26,33,1,41,9,49,17,57,25]
const _E   = [32,1,2,3,4,5,4,5,6,7,8,9,8,9,10,11,12,13,12,13,14,15,16,17,16,17,18,19,20,21,20,21,22,23,24,25,24,25,26,27,28,29,28,29,30,31,32,1]
const _PC1 = [57,49,41,33,25,17,9,1,58,50,42,34,26,18,10,2,59,51,43,35,27,19,11,3,60,52,44,36,63,55,47,39,31,23,15,7,62,54,46,38,30,22,14,6,61,53,45,37,29,21,13,5,28,20,12,4]
const _PC2 = [14,17,11,24,1,5,3,28,15,6,21,10,23,19,12,4,26,8,16,7,27,20,13,2,41,52,31,37,47,55,30,40,51,45,33,48,44,49,39,56,34,53,46,42,50,36,29,32]
const _P   = [16,7,20,21,29,12,28,17,1,15,23,26,5,18,31,10,2,8,24,14,32,27,3,9,19,13,30,6,22,11,4,25]
const _SH  = [1,1,2,2,2,2,2,2,1,2,2,2,2,2,2,1]
const _SB  = [
  [14,4,13,1,2,15,11,8,3,10,6,12,5,9,0,7,0,15,7,4,14,2,13,1,10,6,12,11,9,5,3,8,4,1,14,8,13,6,2,11,15,12,9,7,3,10,5,0,15,12,8,2,4,9,1,7,5,11,3,14,10,0,6,13],
  [15,1,8,14,6,11,3,4,9,7,2,13,12,0,5,10,3,13,4,7,15,2,8,14,12,0,1,10,6,9,11,5,0,14,7,11,10,4,13,1,5,8,12,6,9,3,2,15,13,8,10,1,3,15,4,2,11,6,7,12,0,5,14,9],
  [10,0,9,14,6,3,15,5,1,13,12,7,11,4,2,8,13,7,0,9,3,4,6,10,2,8,5,14,12,11,15,1,13,6,4,9,8,15,3,0,11,1,2,12,5,10,14,7,1,10,13,0,6,9,8,7,4,15,14,3,11,5,2,12],
  [7,13,14,3,0,6,9,10,1,2,8,5,11,12,4,15,13,8,11,5,6,15,0,3,4,7,2,12,1,10,14,9,10,6,9,0,12,11,7,13,15,1,3,14,5,2,8,4,3,15,0,6,10,1,13,8,9,4,5,11,12,7,2,14],
  [2,12,4,1,7,10,11,6,8,5,3,15,13,0,14,9,14,11,2,12,4,7,13,1,5,0,15,10,3,9,8,6,4,2,1,11,10,13,7,8,15,9,12,5,6,3,0,14,11,8,12,7,1,14,2,13,6,15,0,9,10,4,5,3],
  [12,1,10,15,9,2,6,8,0,13,3,4,14,7,5,11,10,15,4,2,7,12,9,5,6,1,13,14,0,11,3,8,9,14,15,5,2,8,12,3,7,0,4,10,1,13,11,6,4,3,2,12,9,5,15,10,11,14,1,7,6,0,8,13],
  [4,11,2,14,15,0,8,13,3,12,9,7,5,10,6,1,13,0,11,7,4,9,1,10,14,3,5,12,2,15,8,6,1,4,11,13,12,3,7,14,10,15,6,8,0,5,9,2,6,11,13,8,1,4,10,7,9,5,0,15,14,2,3,12],
  [13,2,8,4,6,15,11,1,10,9,3,14,5,0,12,7,1,15,13,8,10,3,7,4,12,5,6,11,0,14,9,2,7,11,4,1,9,12,14,2,0,6,10,13,15,3,5,8,2,1,14,7,4,10,8,13,15,12,9,0,3,5,6,11],
]

function _perm(bits: number[], tbl: number[]): number[] { return tbl.map(p => bits[p - 1]) }
function _rotL(b: number[], n: number): number[] { return [...b.slice(n), ...b.slice(0, n)] }
function _b2bits(b: Uint8Array): number[] {
  const r: number[] = []
  for (const v of b) for (let i = 7; i >= 0; i--) r.push((v >> i) & 1)
  return r
}
function _bits2b(bits: number[]): Uint8Array {
  const r = new Uint8Array(bits.length >> 3)
  for (let i = 0; i < r.length; i++) { let v = 0; for (let j = 0; j < 8; j++) v = (v << 1) | bits[i * 8 + j]; r[i] = v }
  return r
}
function _ks(key8: Uint8Array): number[][] {
  const cd = _perm(_b2bits(key8), _PC1)
  let c = cd.slice(0, 28), d = cd.slice(28)
  return _SH.map(sh => { c = _rotL(c, sh); d = _rotL(d, sh); return _perm([...c, ...d], _PC2) })
}
function _f(R: number[], sk: number[]): number[] {
  const x = _perm(R, _E).map((b, i) => b ^ sk[i])
  const out: number[] = []
  for (let i = 0; i < 8; i++) {
    const row = (x[i*6] << 1) | x[i*6+5], col = (x[i*6+1] << 3)|(x[i*6+2] << 2)|(x[i*6+3] << 1)|x[i*6+4]
    const v = _SB[i][row * 16 + col]
    for (let j = 3; j >= 0; j--) out.push((v >> j) & 1)
  }
  return _perm(out, _P)
}
function _desBlk(blk: Uint8Array, sks: number[][], enc: boolean): Uint8Array {
  const bits = _perm(_b2bits(blk), _IP)
  let L = bits.slice(0, 32), R = bits.slice(32)
  const ks = enc ? sks : [...sks].reverse()
  for (const sk of ks) { const t = R; R = L.map((b, i) => b ^ _f(R, sk)[i]); L = t }
  return _bits2b(_perm([...R, ...L], _FP))
}
function _pad(data: Uint8Array, bs: number): Uint8Array {
  const pad = bs - (data.length % bs)
  const out = new Uint8Array(data.length + pad); out.set(data); out.fill(pad, data.length); return out
}
function _unpad(data: Uint8Array): Uint8Array {
  const pad = data[data.length - 1]
  if (pad < 1 || pad > 8 || data.length < pad) throw new Error('Invalid PKCS#7 padding')
  return data.slice(0, data.length - pad)
}

function tdesEncrypt(msg: Uint8Array, key24: Uint8Array, iv8: Uint8Array): Uint8Array {
  const k1 = _ks(key24.slice(0, 8)), k2 = _ks(key24.slice(8, 16)), k3 = _ks(key24.slice(16, 24))
  const padded = _pad(msg, 8); const out = new Uint8Array(padded.length); let prev = Array.from(iv8)
  for (let i = 0; i < padded.length; i += 8) {
    const blk = padded.slice(i, i+8).map((b, j) => b ^ prev[j])
    const ct = _desBlk(_desBlk(_desBlk(new Uint8Array(blk), k1, true), k2, false), k3, true)
    out.set(ct, i); prev = Array.from(ct)
  }
  return out
}
function tdesDecrypt(ct: Uint8Array, key24: Uint8Array, iv8: Uint8Array): Uint8Array {
  const k1 = _ks(key24.slice(0, 8)), k2 = _ks(key24.slice(8, 16)), k3 = _ks(key24.slice(16, 24))
  const out = new Uint8Array(ct.length); let prev = Array.from(iv8)
  for (let i = 0; i < ct.length; i += 8) {
    const blk = ct.slice(i, i+8)
    const pt = _desBlk(_desBlk(_desBlk(blk, k3, false), k2, true), k1, false)
    out.set(pt.map((b, j) => b ^ prev[j]), i); prev = Array.from(blk)
  }
  return _unpad(out)
}

/* ── Shared helpers ──────────────────────────────────────────────────────── */

function bytesToHex(b: Uint8Array): string {
  return Array.from(b).map(v => v.toString(16).padStart(2, '0')).join('')
}
function hexToBytes(hex: string): Uint8Array {
  const clean = hex.replace(/\s/g, '')
  if (clean.length % 2) throw new Error('Odd hex length')
  const b = new Uint8Array(clean.length / 2)
  for (let i = 0; i < b.length; i++) {
    const v = parseInt(clean.slice(i * 2, i * 2 + 2), 16)
    if (isNaN(v)) throw new Error('Invalid hex')
    b[i] = v
  }
  return b
}
function toBase64(b: Uint8Array): string { return btoa(String.fromCharCode(...b)) }
function fromBase64(s: string): Uint8Array {
  const bin = atob(s.replace(/\s/g, ''))
  const b = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i)
  return b
}
function pemToDer(pem: string): ArrayBuffer {
  const bin = atob(pem.replace(/-----[^-]+-----/g, '').replace(/\s/g, ''))
  const b = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i)
  return b.buffer
}
async function exportPem(key: CryptoKey, type: 'public' | 'private'): Promise<string> {
  const fmt  = type === 'public' ? 'spki' : 'pkcs8'
  const label = type === 'public' ? 'PUBLIC KEY' : 'PRIVATE KEY'
  const der = await crypto.subtle.exportKey(fmt, key)
  const b64 = toBase64(new Uint8Array(der))
  return `-----BEGIN ${label}-----\n${b64.match(/.{1,64}/g)!.join('\n')}\n-----END ${label}-----`
}

/* ── Types ──────────────────────────────────────────────────────────────── */

export type Algorithm = 'aes-gcm' | 'aes-cbc' | 'rsa-oaep' | '3des-cbc'
export type Operation = 'encrypt' | 'decrypt'
export type AesKeySize = 128 | 192 | 256
export type RsaKeySize = 2048 | 4096

export interface RsaKeyPair { publicPem: string; privatePem: string }

/* ── AES operations ──────────────────────────────────────────────────────── */

async function aesGcmEncrypt(plain: Uint8Array, keyHex: string): Promise<string> {
  const keyBytes = hexToBytes(keyHex)
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['encrypt'])
  const nonce = crypto.getRandomValues(new Uint8Array(12))
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, plain)
  const combined = new Uint8Array(12 + ct.byteLength)
  combined.set(nonce); combined.set(new Uint8Array(ct), 12)
  return toBase64(combined)
}
async function aesGcmDecrypt(b64: string, keyHex: string): Promise<Uint8Array> {
  const combined = fromBase64(b64)
  const keyBytes = hexToBytes(keyHex)
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-GCM' }, false, ['decrypt'])
  const nonce = combined.slice(0, 12), ct = combined.slice(12)
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: nonce }, key, ct)
  return new Uint8Array(pt)
}
async function aesCbcEncrypt(plain: Uint8Array, keyHex: string): Promise<string> {
  const keyBytes = hexToBytes(keyHex)
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-CBC' }, false, ['encrypt'])
  const iv = crypto.getRandomValues(new Uint8Array(16))
  const ct = await crypto.subtle.encrypt({ name: 'AES-CBC', iv }, key, plain)
  const combined = new Uint8Array(16 + ct.byteLength)
  combined.set(iv); combined.set(new Uint8Array(ct), 16)
  return toBase64(combined)
}
async function aesCbcDecrypt(b64: string, keyHex: string): Promise<Uint8Array> {
  const combined = fromBase64(b64)
  const keyBytes = hexToBytes(keyHex)
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'AES-CBC' }, false, ['decrypt'])
  const iv = combined.slice(0, 16), ct = combined.slice(16)
  const pt = await crypto.subtle.decrypt({ name: 'AES-CBC', iv }, key, ct)
  return new Uint8Array(pt)
}

/* ── RSA operations ──────────────────────────────────────────────────────── */

export async function generateRsaKeyPair(bits: RsaKeySize): Promise<RsaKeyPair> {
  const pair = await crypto.subtle.generateKey(
    { name: 'RSA-OAEP', modulusLength: bits, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true, ['encrypt', 'decrypt']
  )
  return { publicPem: await exportPem(pair.publicKey, 'public'), privatePem: await exportPem(pair.privateKey, 'private') }
}
async function rsaEncrypt(plain: Uint8Array, publicPem: string): Promise<string> {
  const key = await crypto.subtle.importKey('spki', pemToDer(publicPem), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt'])
  const ct = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, key, plain)
  return toBase64(new Uint8Array(ct))
}
async function rsaDecrypt(b64: string, privatePem: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey('pkcs8', pemToDer(privatePem), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['decrypt'])
  const pt = await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, key, fromBase64(b64))
  return new Uint8Array(pt)
}

/* ── 3DES wrapper ────────────────────────────────────────────────────────── */

function tdesEncryptB64(plain: Uint8Array, keyHex: string): string {
  const key24 = hexToBytes(keyHex)
  if (key24.length !== 24) throw new Error('3DES requires a 24-byte (48-hex) key')
  const iv = crypto.getRandomValues(new Uint8Array(8))
  const ct = tdesEncrypt(plain, key24, iv)
  const combined = new Uint8Array(8 + ct.length)
  combined.set(iv); combined.set(ct, 8)
  return toBase64(combined)
}
function tdesDecryptB64(b64: string, keyHex: string): Uint8Array {
  const combined = fromBase64(b64)
  const key24 = hexToBytes(keyHex)
  if (key24.length !== 24) throw new Error('3DES requires a 24-byte (48-hex) key')
  const iv = combined.slice(0, 8), ct = combined.slice(8)
  return tdesDecrypt(ct, key24, iv)
}

/* ── Key generators ─────────────────────────────────────────────────────── */

export function generateAesKey(bits: AesKeySize): string {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(bits / 8)))
}
export function generate3desKey(): string {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(24)))
}

/* ── Hook ───────────────────────────────────────────────────────────────── */

export function useCipher() {
  const [algorithm, setAlgorithm] = useState<Algorithm>('aes-gcm')
  const [operation, setOperation] = useState<Operation>('encrypt')
  const [input, setInput]         = useState('')
  const [output, setOutput]       = useState('')
  const [error, setError]         = useState<string | null>(null)
  const [loading, setLoading]     = useState(false)

  // AES
  const [aesKey, setAesKey]       = useState('')
  const [aesKeySize, setAesKeySize] = useState<AesKeySize>(256)

  // RSA
  const [rsaPublicKey, setRsaPublicKey]   = useState('')
  const [rsaPrivateKey, setRsaPrivateKey] = useState('')
  const [rsaKeySize, setRsaKeySize]       = useState<RsaKeySize>(2048)
  const [rsaGenerating, setRsaGenerating] = useState(false)
  const [generatedKeys, setGeneratedKeys] = useState<RsaKeyPair | null>(null)

  // 3DES
  const [tdesKey, setTdesKey]     = useState('')

  const run = useCallback(async () => {
    setError(null); setOutput(''); setLoading(true)
    try {
      const plain = new TextEncoder().encode(input)
      let result: string

      if (algorithm === 'aes-gcm') {
        if (!aesKey) throw new Error('Enter or generate an AES key')
        result = operation === 'encrypt'
          ? await aesGcmEncrypt(plain, aesKey)
          : new TextDecoder().decode(await aesGcmDecrypt(input.trim(), aesKey))
      } else if (algorithm === 'aes-cbc') {
        if (!aesKey) throw new Error('Enter or generate an AES key')
        result = operation === 'encrypt'
          ? await aesCbcEncrypt(plain, aesKey)
          : new TextDecoder().decode(await aesCbcDecrypt(input.trim(), aesKey))
      } else if (algorithm === 'rsa-oaep') {
        if (operation === 'encrypt') {
          if (!rsaPublicKey) throw new Error('Paste the RSA public key (PEM)')
          result = await rsaEncrypt(plain, rsaPublicKey)
        } else {
          if (!rsaPrivateKey) throw new Error('Paste the RSA private key (PEM)')
          result = new TextDecoder().decode(await rsaDecrypt(input.trim(), rsaPrivateKey))
        }
      } else {
        if (!tdesKey) throw new Error('Enter or generate a 3DES key (48 hex chars)')
        result = operation === 'encrypt'
          ? tdesEncryptB64(plain, tdesKey)
          : new TextDecoder().decode(tdesDecryptB64(input.trim(), tdesKey))
      }

      setOutput(result)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Operation failed')
    } finally {
      setLoading(false)
    }
  }, [algorithm, operation, input, aesKey, rsaPublicKey, rsaPrivateKey, tdesKey])

  const genRsaKeyPair = useCallback(async () => {
    setRsaGenerating(true); setError(null)
    try {
      const pair = await generateRsaKeyPair(rsaKeySize)
      setRsaPublicKey(pair.publicPem)
      setRsaPrivateKey(pair.privatePem)
      setGeneratedKeys(pair)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Key generation failed')
    } finally {
      setRsaGenerating(false)
    }
  }, [rsaKeySize])

  const clear = useCallback(() => {
    setInput(''); setOutput(''); setError(null)
  }, [])

  const swap = useCallback(() => {
    if (output) { setInput(output); setOutput('') }
    setOperation(op => op === 'encrypt' ? 'decrypt' : 'encrypt')
  }, [output])

  return {
    algorithm, setAlgorithm, operation, setOperation,
    input, setInput, output, error, loading,
    aesKey, setAesKey, aesKeySize, setAesKeySize,
    rsaPublicKey, setRsaPublicKey, rsaPrivateKey, setRsaPrivateKey,
    rsaKeySize, setRsaKeySize, rsaGenerating, generatedKeys,
    tdesKey, setTdesKey,
    run, genRsaKeyPair, clear, swap,
  }
}
