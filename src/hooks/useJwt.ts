/* ─── Base64URL helpers ──────────────────────────────────────────────────── */

function b64urlDecode(s: string): string {
  s = s.replace(/-/g, '+').replace(/_/g, '/')
  while (s.length % 4) s += '='
  return atob(s)
}

function b64urlToBytes(s: string): Uint8Array {
  const str = b64urlDecode(s)
  const bytes = new Uint8Array(str.length)
  for (let i = 0; i < str.length; i++) bytes[i] = str.charCodeAt(i)
  return bytes
}

/* ─── Types ──────────────────────────────────────────────────────────────── */

export interface JwtParts { header: string; payload: string; signature: string }

export interface JwtDecoded {
  raw: string
  parts: JwtParts
  header: Record<string, unknown>
  payload: Record<string, unknown>
  headerJson: string
  payloadJson: string
}

export type JwtParseResult = JwtDecoded | { error: string }

export type VerifyStatus = 'idle' | 'verifying' | 'valid' | 'invalid' | 'unsupported' | 'error'

export interface VerifyResult {
  status: VerifyStatus
  message: string
}

export interface TokenStatus {
  state: 'valid' | 'expired' | 'not-yet-valid' | 'no-exp'
  exp?: Date
  iat?: Date
  nbf?: Date
  expiredAgo?: number    // ms
  validIn?: number       // ms
}

/* ─── Standard claim registry ────────────────────────────────────────────── */

export const CLAIM_META: Record<string, { label: string; desc: string }> = {
  iss: { label: 'Issuer',            desc: 'Principal that issued the JWT' },
  sub: { label: 'Subject',           desc: 'Principal that is the subject of the JWT' },
  aud: { label: 'Audience',          desc: 'Recipients the JWT is intended for' },
  exp: { label: 'Expiration Time',   desc: 'Time after which the JWT must not be accepted' },
  nbf: { label: 'Not Before',        desc: 'Time before which the JWT must not be accepted' },
  iat: { label: 'Issued At',         desc: 'Time at which the JWT was issued' },
  jti: { label: 'JWT ID',            desc: 'Unique identifier for this JWT' },
  name: { label: 'Full Name',        desc: 'End-user full name (OIDC)' },
  email: { label: 'Email',           desc: 'End-user email address (OIDC)' },
  email_verified: { label: 'Email Verified', desc: 'Email address was verified (OIDC)' },
  picture: { label: 'Picture',       desc: 'Profile picture URL (OIDC)' },
  given_name: { label: 'Given Name', desc: 'Given name (OIDC)' },
  family_name: { label: 'Family Name', desc: 'Family name (OIDC)' },
  locale: { label: 'Locale',         desc: 'End-user locale (OIDC)' },
  zoneinfo: { label: 'Timezone',     desc: 'End-user timezone (OIDC)' },
  roles: { label: 'Roles',           desc: 'Application roles' },
  scope: { label: 'Scope',           desc: 'OAuth 2.0 scope' },
  azp: { label: 'Authorized Party',  desc: 'Party to which the JWT is issued' },
  at_hash: { label: 'Access Token Hash', desc: 'Access token hash (OIDC)' },
  nonce: { label: 'Nonce',           desc: 'Replay attack mitigation value (OIDC)' },
}

export const TIME_CLAIMS = new Set(['exp', 'iat', 'nbf', 'auth_time', 'updated_at'])

/* ─── Parse ──────────────────────────────────────────────────────────────── */

export function parseJwt(raw: string): JwtParseResult {
  const token = raw.trim()
  if (!token) return { error: 'Paste a JWT token above' }

  const parts = token.split('.')
  if (parts.length !== 3) return { error: `Expected 3 dot-separated parts, got ${parts.length}` }

  try {
    const headerJson  = b64urlDecode(parts[0])
    const payloadJson = b64urlDecode(parts[1])
    const header  = JSON.parse(headerJson)  as Record<string, unknown>
    const payload = JSON.parse(payloadJson) as Record<string, unknown>
    return {
      raw: token,
      parts: { header: parts[0], payload: parts[1], signature: parts[2] },
      header, payload,
      headerJson:  JSON.stringify(header,  null, 2),
      payloadJson: JSON.stringify(payload, null, 2),
    }
  } catch (e) {
    return { error: `Decode failed: ${e instanceof Error ? e.message : String(e)}` }
  }
}

/* ─── Token status (exp / nbf) ───────────────────────────────────────────── */

export function getTokenStatus(payload: Record<string, unknown>): TokenStatus {
  const now = Date.now()
  const exp = typeof payload.exp === 'number' ? new Date(payload.exp * 1000) : undefined
  const iat = typeof payload.iat === 'number' ? new Date(payload.iat * 1000) : undefined
  const nbf = typeof payload.nbf === 'number' ? new Date(payload.nbf * 1000) : undefined

  if (!exp) return { state: 'no-exp', exp, iat, nbf }

  const expMs = exp.getTime()
  const nbfMs = nbf?.getTime() ?? 0

  if (nbfMs > now) return { state: 'not-yet-valid', exp, iat, nbf, validIn: nbfMs - now }
  if (expMs < now) return { state: 'expired', exp, iat, nbf, expiredAgo: now - expMs }
  return { state: 'valid', exp, iat, nbf }
}

/* ─── Duration formatter ─────────────────────────────────────────────────── */

export function fmtDuration(ms: number): string {
  const s = Math.floor(ms / 1000)
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ${s % 60}s`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ${m % 60}m`
  const d = Math.floor(h / 24)
  return `${d}d ${h % 24}h`
}

/* ─── Signature verification ─────────────────────────────────────────────── */

function pemToDer(pem: string): ArrayBuffer {
  const b64 = pem.replace(/-----[^-]+-----/g, '').replace(/\s/g, '')
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes.buffer
}

function sigHash(alg: string): string {
  if (alg.includes('256')) return 'SHA-256'
  if (alg.includes('384')) return 'SHA-384'
  return 'SHA-512'
}

export async function verifySignature(
  decoded: JwtDecoded,
  secret: string,
): Promise<VerifyResult> {
  const alg = String(decoded.header.alg ?? '')
  const signingInput = new TextEncoder().encode(
    `${decoded.parts.header}.${decoded.parts.payload}`
  )
  const sigBytes = b64urlToBytes(decoded.parts.signature)

  try {
    if (alg === 'none') {
      return decoded.parts.signature === ''
        ? { status: 'valid',     message: 'Algorithm "none" — no signature' }
        : { status: 'invalid',   message: 'Algorithm "none" but signature is present' }
    }

    // ── HMAC ──
    if (alg.startsWith('HS')) {
      if (!secret) return { status: 'idle', message: 'Enter the HMAC secret to verify' }
      const key = await crypto.subtle.importKey(
        'raw', new TextEncoder().encode(secret),
        { name: 'HMAC', hash: sigHash(alg) }, false, ['sign']
      )
      const computed = await crypto.subtle.sign('HMAC', key, signingInput)
      const computedB64 = btoa(String.fromCharCode(...new Uint8Array(computed)))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
      return computedB64 === decoded.parts.signature
        ? { status: 'valid',   message: 'Signature verified ✓' }
        : { status: 'invalid', message: 'Signature mismatch — wrong secret?' }
    }

    // ── RSA PKCS1 ──
    if (alg.startsWith('RS')) {
      if (!secret) return { status: 'idle', message: 'Paste the RSA public key (PEM) to verify' }
      const key = await crypto.subtle.importKey(
        'spki', pemToDer(secret),
        { name: 'RSASSA-PKCS1-v1_5', hash: sigHash(alg) }, false, ['verify']
      )
      const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, sigBytes, signingInput)
      return ok
        ? { status: 'valid',   message: 'Signature verified ✓' }
        : { status: 'invalid', message: 'Signature verification failed' }
    }

    // ── RSA-PSS ──
    if (alg.startsWith('PS')) {
      if (!secret) return { status: 'idle', message: 'Paste the RSA-PSS public key (PEM) to verify' }
      const hashBits = alg.includes('256') ? 32 : alg.includes('384') ? 48 : 64
      const key = await crypto.subtle.importKey(
        'spki', pemToDer(secret),
        { name: 'RSA-PSS', hash: sigHash(alg) }, false, ['verify']
      )
      const ok = await crypto.subtle.verify(
        { name: 'RSA-PSS', saltLength: hashBits }, key, sigBytes, signingInput
      )
      return ok
        ? { status: 'valid',   message: 'Signature verified ✓' }
        : { status: 'invalid', message: 'Signature verification failed' }
    }

    // ── ECDSA ──
    if (alg.startsWith('ES')) {
      if (!secret) return { status: 'idle', message: 'Paste the EC public key (PEM) to verify' }
      const curve = alg === 'ES256' ? 'P-256' : alg === 'ES384' ? 'P-384' : 'P-521'
      const key = await crypto.subtle.importKey(
        'spki', pemToDer(secret),
        { name: 'ECDSA', namedCurve: curve }, false, ['verify']
      )
      const ok = await crypto.subtle.verify(
        { name: 'ECDSA', hash: sigHash(alg) }, key, sigBytes, signingInput
      )
      return ok
        ? { status: 'valid',   message: 'Signature verified ✓' }
        : { status: 'invalid', message: 'Signature verification failed' }
    }

    return { status: 'unsupported', message: `Algorithm "${alg}" is not supported for browser verification` }
  } catch (e) {
    return { status: 'error', message: e instanceof Error ? e.message : 'Verification error' }
  }
}

/* ─── Sample token (jwt.io default) ─────────────────────────────────────── */
export const SAMPLE_TOKEN =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9' +
  '.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJyb2xlcyI6WyJhZG1pbiIsInVzZXIiXSwiaXNzIjoiZGV2LW1hZ2ljLWJveCJ9' +
  '.A8JVEqEexm5hWkQqvqFnW0nSt8S0wKvpsPAKBtS0dMg'

export const SAMPLE_SECRET = 'your-256-bit-secret'
